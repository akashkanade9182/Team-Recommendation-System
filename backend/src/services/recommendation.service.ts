import { RecommendationRepository } from '../repositories/recommendation.repository';
import { NotFoundError } from '../utils/errors';
import {
  CollaborationPair,
  EmployeeSummary,
  RecommendedTeamMember,
  RecommendationCandidate,
  RecommendationResponse,
  Skill
} from '../types/domain';
import { ProjectRepository } from '../repositories/project.repository';

type RecommendationCandidateWithScore = RecommendationCandidate & {
  baseScore: number;
  coverageScore: number;
  finalScore: number;
};

export class RecommendationService {
  constructor(
    private readonly recommendationRepository = new RecommendationRepository(),
    private readonly projectRepository = new ProjectRepository()
  ) {}

  async getProjectRecommendations(projectId: string): Promise<RecommendationResponse> {
    const project = await this.projectRepository.findById(projectId);

    if (!project) {
      throw new NotFoundError('Project not found');
    }

    const context = await this.recommendationRepository.getCandidates(projectId);
    const requiredSkills = project.requiredSkills.map((entry) => entry.skill);
    return this.buildRecommendationResponse({
      project: {
        id: project.id,
        name: project.name,
        description: project.description
      },
      requiredSkills,
      candidates: context.candidates
    });
  }

  async buildRecommendationResponse(input: {
    project: RecommendationResponse['project'];
    requiredSkills: Skill[];
    candidates: RecommendationCandidate[];
  }): Promise<RecommendationResponse> {
    const requiredSkillIds = new Set(input.requiredSkills.map((skill) => skill.id));

    const scoredCandidates = input.candidates.map((candidate) => this.scoreCandidate(candidate, input.requiredSkills.length));
    const selectedTeam = this.selectTeam(scoredCandidates, requiredSkillIds, 5);
    const selectedIds = selectedTeam.map((member) => member.employee.id);
    const collaboration = await this.recommendationRepository.getCollaborationPairs(input.project.id, selectedIds);

    const coveredSkillIds = new Set<string>();
    for (const member of selectedTeam) {
      for (const match of member.matchingSkills) {
        coveredSkillIds.add(match.skill.id);
      }
    }

    const coveredSkills = input.requiredSkills.filter((skill) => coveredSkillIds.has(skill.id));
    const missingSkills = input.requiredSkills.filter((skill) => !coveredSkillIds.has(skill.id));
    const totalRequiredSkills = input.requiredSkills.length || 1;
    const skillCoverage = Math.round((coveredSkills.length / totalRequiredSkills) * 100);

    return {
      project: input.project,
      skillCoverage,
      coveredSkills,
      missingSkills,
      recommendedTeam: selectedTeam.map((member) => this.toTeamMember(member)),
      collaboration
    };
  }

  async getProjectSkillCoverage(projectId: string) {
    const recommendations = await this.getProjectRecommendations(projectId);

    return {
      project: recommendations.project,
      skillCoverage: recommendations.skillCoverage,
      coveredSkills: recommendations.coveredSkills,
      missingSkills: recommendations.missingSkills
    };
  }

  async getCollaborationAnalysis(projectId: string): Promise<{ project: RecommendationResponse['project']; collaboration: CollaborationPair[] }> {
    const recommendations = await this.getProjectRecommendations(projectId);

    return {
      project: recommendations.project,
      collaboration: recommendations.collaboration
    };
  }

  private scoreCandidate(candidate: RecommendationCandidate, requiredSkillCount: number): RecommendationCandidateWithScore {
    const skillScore = requiredSkillCount === 0 ? 0 : (candidate.matchedSkillCount / requiredSkillCount) * 100;

    const experienceScore =
      candidate.matchingSkills.length === 0
        ? 0
        : candidate.matchingSkills.reduce((total, entry) => {
            const levelScore = Math.min(entry.level / 5, 1) * 70;
            const experienceScore = Math.min(entry.yearsExperience / 10, 1) * 30;
            return total + levelScore + experienceScore;
          }, 0) / candidate.matchingSkills.length;

    const taskScore = Math.min(candidate.taskMatchCount / 3, 1) * 100;
    const collaborationScore = Math.min(candidate.collaborationCount / 5, 1) * 100;
    const availabilityScore = candidate.employee.availability ? 100 : 45;

    const baseScore =
      skillScore * 0.5 +
      experienceScore * 0.25 +
      taskScore * 0.15 +
      collaborationScore * 0.1;

    const finalScore = Math.round(baseScore * (availabilityScore / 100));

    return {
      ...candidate,
      baseScore: Math.round(baseScore),
      coverageScore: Math.round(skillScore),
      finalScore
    };
  }

  private selectTeam(
    candidates: RecommendationCandidateWithScore[],
    requiredSkillIds: Set<string>,
    maxTeamSize: number
  ): RecommendationCandidateWithScore[] {
    const selected: RecommendationCandidateWithScore[] = [];
    const remaining = [...candidates].sort((left, right) => {
      if (right.finalScore !== left.finalScore) {
        return right.finalScore - left.finalScore;
      }

      return right.coverageScore - left.coverageScore;
    });

    while (remaining.length > 0 && selected.length < maxTeamSize) {
      let bestIndex = 0;
      let bestGain = -1;
      const coveredSkillIds = new Set<string>();

      for (const member of selected) {
        for (const entry of member.matchingSkills) {
          coveredSkillIds.add(entry.skill.id);
        }
      }

      for (let index = 0; index < remaining.length; index += 1) {
        const candidate = remaining[index];
        const uncoveredRequiredSkills = candidate.matchingSkills.filter((entry) => {
          return requiredSkillIds.has(entry.skill.id) && !coveredSkillIds.has(entry.skill.id);
        });
        const gainScore = candidate.finalScore + uncoveredRequiredSkills.length * 18 + candidate.coverageScore * 0.1;

        if (gainScore > bestGain) {
          bestGain = gainScore;
          bestIndex = index;
        }
      }

      const [chosen] = remaining.splice(bestIndex, 1);
      if (!chosen) {
        break;
      }

      selected.push(chosen);

      const coveredSkills = new Set<string>();
      for (const member of selected) {
        for (const match of member.matchingSkills) {
          coveredSkills.add(match.skill.id);
        }
      }

      const coverageComplete = [...requiredSkillIds].every((skillId) => coveredSkills.has(skillId));
      if (coverageComplete && selected.length >= 3) {
        break;
      }
    }

    return selected;
  }

  private toTeamMember(candidate: RecommendationCandidateWithScore): RecommendedTeamMember {
    const reason: string[] = [];

    if (candidate.matchedSkillCount > 0) {
      reason.push(`Strong skill coverage across ${candidate.matchedSkillCount} required skill${candidate.matchedSkillCount === 1 ? '' : 's'}`);
    }

    if (candidate.taskMatchCount > 0) {
      reason.push(`Relevant task history in ${candidate.taskMatchCount} related task${candidate.taskMatchCount === 1 ? '' : 's'}`);
    }

    if (candidate.previousProjectMatchCount > 0) {
      reason.push(`Prior project experience on ${candidate.previousProjectMatchCount} similar project${candidate.previousProjectMatchCount === 1 ? '' : 's'}`);
    }

    if (candidate.collaborationCount > 0) {
      reason.push(`Established collaboration history with ${candidate.collaborationCount} teammate${candidate.collaborationCount === 1 ? '' : 's'}`);
    }

    if (!candidate.employee.availability) {
      reason.push('Availability is currently limited');
    }

    return {
      employee: candidate.employee,
      score: candidate.finalScore,
      matchingSkills: candidate.matchingSkills,
      relevantTasks: candidate.relevantTasks,
      relevantProjects: candidate.relevantProjects,
      reason
    };
  }
}
