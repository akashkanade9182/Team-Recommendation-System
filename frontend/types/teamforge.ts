export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  message?: string;
  code?: string;
}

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

export interface ProjectSummary {
  id: string;
  name: string;
  description: string;
  status: string;
  startDate?: string;
  requiredSkills: ProjectRequirement[];
  features: ProjectFeature[];
}

export interface ProjectRecommendationMember {
  employee: EmployeeSummary;
  score: number;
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
  recommendedTeam: ProjectRecommendationMember[];
  collaboration: CollaborationPair[];
}

export interface ProjectAssignmentResult {
  assigned: boolean;
  projectId: string;
  employeeId: string;
  projectStatus: string;
  employeeAvailability: boolean;
}

export interface GraphTraversal {
  project: ProjectSummary;
  skill: Skill;
  task: {
    id: string;
    name: string;
    description: string;
    category: string;
  };
  employee: EmployeeSummary;
}
