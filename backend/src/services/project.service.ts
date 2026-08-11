import { ProjectRepository } from '../repositories/project.repository';
import { NotFoundError, ValidationError } from '../utils/errors';
import { RecommendationService } from './recommendation.service';
import { randomUUID } from 'crypto';
import { RecommendationResponse } from '../types/domain';
import { RecommendationRepository } from '../repositories/recommendation.repository';
import { EmployeeRepository } from '../repositories/employee.repository';

export class ProjectService {
  constructor(
    private readonly projectRepository = new ProjectRepository(),
    private readonly recommendationService = new RecommendationService(),
    private readonly recommendationRepository = new RecommendationRepository(),
    private readonly employeeRepository = new EmployeeRepository()
  ) {}

  async listProjects() {
    return this.projectRepository.findAll();
  }

  async getProject(id: string) {
    const project = await this.projectRepository.findById(id);

    if (!project) {
      throw new NotFoundError('Project not found');
    }

    return project;
  }

  async createProject(input: {
    name?: string;
    description?: string;
    status?: string;
    startDate?: string;
  }) {
    if (!input.name || !input.description) {
      throw new ValidationError('Project name and description are required');
    }

    return this.projectRepository.create({
      name: input.name,
      description: input.description,
      status: input.status,
      startDate: input.startDate
    });
  }

  async updateProject(
    id: string,
    input: {
      name?: string;
      description?: string;
      status?: string;
      startDate?: string;
    }
  ) {
    await this.getProject(id);
    const updatedProject = await this.projectRepository.update(id, input);

    if (!updatedProject) {
      throw new NotFoundError('Project not found');
    }

    return updatedProject;
  }

  async deleteProject(id: string) {
    await this.getProject(id);
    return this.projectRepository.delete(id);
  }

  async assignEmployeeToProject(
    projectId: string,
    input: {
      employeeId?: string;
      role?: string;
    }
  ) {
    if (!input.employeeId) {
      throw new ValidationError('Employee ID is required');
    }

    await this.getProject(projectId);

    const employee = await this.employeeRepository.findById(input.employeeId);
    if (!employee) {
      throw new NotFoundError('Employee not found');
    }

    return this.projectRepository.assignEmployeeToProject(projectId, input.employeeId, input.role);
  }

  async updateRequirements(
    id: string,
    input: {
      requirements?: Array<{ skillId?: string; priority?: 'High' | 'Medium' | 'Low' }>;
      features?: Array<{ id?: string; name?: string; description?: string; requiredSkillIds?: string[] }>;
    }
  ) {
    await this.getProject(id);

    const requirements =
      input.requirements?.filter((item): item is { skillId: string; priority: 'High' | 'Medium' | 'Low' } => {
        return Boolean(item.skillId && item.priority);
      }) ?? [];

    const features =
      input.features?.filter((item): item is { id?: string; name: string; description: string; requiredSkillIds?: string[] } => {
        return Boolean(item.name && item.description);
      }).map((item) => ({
        ...item,
        id: item.id ?? randomUUID()
      })) ?? [];

    return this.projectRepository.updateRequirements(id, requirements, features);
  }

  async previewMatch(input: {
    name?: string;
    description?: string;
    requirements?: Array<{ skillId?: string; priority?: 'High' | 'Medium' | 'Low' }>;
    features?: Array<{ name?: string; description?: string; requiredSkillIds?: string[] }>;
  }): Promise<RecommendationResponse> {
    if (!input.name || !input.description) {
      throw new ValidationError('Project name and description are required');
    }

    const requirements =
      input.requirements?.filter((item): item is { skillId: string; priority: 'High' | 'Medium' | 'Low' } => {
        return Boolean(item.skillId && item.priority);
      }) ?? [];

    const features =
      input.features?.filter((item): item is { name: string; description: string; requiredSkillIds?: string[] } => {
        return Boolean(item.name && item.description);
      }) ?? [];

    const requiredSkillIds = new Set<string>(requirements.map((item) => item.skillId));
    for (const feature of features) {
      for (const skillId of feature.requiredSkillIds ?? []) {
        requiredSkillIds.add(skillId);
      }
    }

    if (requiredSkillIds.size === 0) {
      throw new ValidationError('Add at least one required skill or feature skill before previewing match');
    }

    const project = {
      id: 'preview-project',
      name: input.name,
      description: input.description
    };

    const requiredSkills = await this.projectRepository.findSkillsByIds([...requiredSkillIds]);
    const candidatesContext = await this.recommendationRepository.getCandidatesForRequiredSkills({
      project,
      requiredSkills,
      requiredSkillIds: [...requiredSkillIds]
    });

    const previewProject = await this.recommendationService.buildRecommendationResponse({
      project,
      requiredSkills,
      candidates: candidatesContext.candidates
    });

    return previewProject;
  }

  async getSkillCoverage(id: string) {
    return this.recommendationService.getProjectSkillCoverage(id);
  }

  async getRecommendations(id: string) {
    return this.recommendationService.getProjectRecommendations(id);
  }

  async getCollaborationAnalysis(id: string) {
    return this.recommendationService.getCollaborationAnalysis(id);
  }
}
