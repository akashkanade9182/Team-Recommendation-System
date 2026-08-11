import {
  ApiEnvelope,
  CollaborationPair,
  EmployeeDetails,
  EmployeeSummary,
  GraphTraversal,
  ProjectRecommendationMember,
  ProjectAssignmentResult,
  ProjectSummary,
  RecommendationResponse
} from '@/types/teamforge';

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000/api';

const parseResponse = async <T>(response: Response): Promise<T> => {
  const payload = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || !payload.success) {
    throw new Error(payload.message ?? 'Request failed');
  }

  return payload.data as T;
};

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {})
    },
    ...init
  });

  return parseResponse<T>(response);
};

export const api = {
  health: async () => request<{ status: string }>('/health'),
  listEmployees: async () => request<EmployeeSummary[]>('/employees'),
  getEmployee: async (id: string) => request<EmployeeDetails>(`/employees/${id}`),
  getEmployeeConnections: async (id: string) => request<EmployeeDetails['connections']>(`/employees/${id}/connections`),
  createEmployee: async (payload: {
    name: string;
    email: string;
    role: string;
    yearsExperience: number;
    availability: boolean;
    skills: Array<{ skillId: string; level: number; yearsExperience: number }>;
    projects: Array<{ projectId: string; role: string }>;
  }) =>
    request<EmployeeDetails>('/employees', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateEmployee: async (
    id: string,
    payload: {
      name?: string;
      email?: string;
      role?: string;
      yearsExperience?: number;
      availability?: boolean;
      skills: Array<{ skillId: string; level: number; yearsExperience: number }>;
      projects: Array<{ projectId: string; role: string }>;
    }
  ) =>
    request<EmployeeDetails>(`/employees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  listProjects: async () => request<ProjectSummary[]>('/projects'),
  getProject: async (id: string) => request<ProjectSummary>(`/projects/${id}`),
  createProject: async (payload: {
    name: string;
    description: string;
    status?: string;
    startDate?: string;
  }) =>
    request<ProjectSummary>('/projects', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateProject: async (
    id: string,
    payload: {
      name?: string;
      description?: string;
      status?: string;
      startDate?: string;
    }
  ) =>
    request<ProjectSummary>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  deleteProject: async (id: string) =>
    request<{ deleted: boolean }>(`/projects/${id}`, {
      method: 'DELETE'
    }),
  assignEmployeeToProject: async (projectId: string, employeeId: string, role?: string) =>
    request<ProjectAssignmentResult>(`/projects/${projectId}/assign`, {
      method: 'POST',
      body: JSON.stringify({ employeeId, role })
    }),
  updateProjectRequirements: async (
    id: string,
    payload: {
      requirements: Array<{ skillId: string; priority: 'High' | 'Medium' | 'Low' }>;
      features: Array<{ id?: string; name: string; description: string; requiredSkillIds?: string[] }>;
    }
  ) =>
    request<ProjectSummary>(`/projects/${id}/requirements`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  previewProjectMatch: async (payload: {
    name: string;
    description: string;
    requirements: Array<{ skillId: string; priority: 'High' | 'Medium' | 'Low' }>;
    features: Array<{ id?: string; name: string; description: string; requiredSkillIds?: string[] }>;
  }) =>
    request<RecommendationResponse>('/projects/preview-match', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getRecommendations: async (id: string) => request<RecommendationResponse>(`/projects/${id}/recommendations`),
  getSkillCoverage: async (id: string) =>
    request<{ project: RecommendationResponse['project']; skillCoverage: number; coveredSkills: RecommendationResponse['coveredSkills']; missingSkills: RecommendationResponse['missingSkills'] }>(
      `/projects/${id}/skill-coverage`
    ),
  getCollaborationAnalysis: async (id: string) =>
    request<{ project: RecommendationResponse['project']; collaboration: CollaborationPair[] }>(
      `/projects/${id}/collaboration-analysis`
    ),
  getGraphTraversal: async (id: string) =>
    request<GraphTraversal[]>(`/graph/projects/${id}/multi-hop`)
};
