export interface Skill {
  id: string;
  name: string;
  category: string;
}

export interface Team {
  id: string;
  name: string;
}

export interface EmployeeSkill extends Skill {
  level: number;
  yearsExperience: number;
}

export interface ProjectRequirement {
  skill: Skill;
  priority: 'High' | 'Medium' | 'Low';
}

export interface ProjectFeature {
  id: string;
  name: string;
  description: string;
  requiredSkills: Skill[];
}

export interface EmployeeSummary {
  id: string;
  name: string;
  email: string;
  role: string;
  yearsExperience: number;
  availability: boolean;
  team?: Team | null;
  skills?: EmployeeSkill[];
}

export interface EmployeeDetails extends EmployeeSummary {
  projects: Array<{
    id: string;
    name: string;
    description: string;
    role: string;
    status: string;
  }>;
  tasks: Array<{
    id: string;
    name: string;
    description: string;
    performanceScore: number;
  }>;
  connections: Array<{
    employee: EmployeeSummary;
    projectCount: number;
    commonProjects: Array<{ id: string; name: string }>;
  }>;
}

export interface ProjectSummary {
  id: string;
  name: string;
  description: string;
  status: string;
  startDate?: string;
  requiredSkills: ProjectRequirement[];
  features: ProjectFeature[];
}

export interface RecommendationCandidate {
  employee: EmployeeSummary;
  matchingSkills: Array<{
    skill: Skill;
    level: number;
    yearsExperience: number;
  }>;
  relevantTasks: Array<{
    id: string;
    name: string;
    description: string;
    project: {
      id: string;
      name: string;
    };
    skill: Skill;
  }>;
  relevantProjects: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  collaborationCount: number;
  previousProjectMatchCount: number;
  requiredSkillCount: number;
  matchedSkillCount: number;
  taskMatchCount: number;
}

export interface RecommendedTeamMember {
  employee: EmployeeSummary;
  score: number;
  matchingSkills: Array<{
    skill: Skill;
    level: number;
    yearsExperience: number;
  }>;
  relevantTasks: RecommendationCandidate['relevantTasks'];
  relevantProjects: RecommendationCandidate['relevantProjects'];
  reason: string[];
}

export interface CollaborationPair {
  source: EmployeeSummary;
  target: EmployeeSummary;
  projectCount: number;
  sharedProjects: Array<{ id: string; name: string }>;
}

export interface RecommendationResponse {
  project: {
    id: string;
    name: string;
    description: string;
  };
  skillCoverage: number;
  coveredSkills: Skill[];
  missingSkills: Skill[];
  recommendedTeam: RecommendedTeamMember[];
  collaboration: CollaborationPair[];
}
