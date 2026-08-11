import { ProjectRepository } from '../repositories/project.repository';
import { EmployeeRepository } from '../repositories/employee.repository';
import { NotFoundError, ValidationError } from '../utils/errors';

export class EmployeeService {
  constructor(
    private readonly employeeRepository = new EmployeeRepository(),
    private readonly projectRepository = new ProjectRepository()
  ) {}

  async listEmployees() {
    return this.employeeRepository.findAll();
  }

  async getEmployee(id: string) {
    const employee = await this.employeeRepository.findById(id);

    if (!employee) {
      throw new NotFoundError('Employee not found');
    }

    return employee;
  }

  async getConnections(id: string) {
    await this.getEmployee(id);
    return this.employeeRepository.findConnections(id);
  }

  async createEmployee(input: {
    name?: string;
    email?: string;
    role?: string;
    yearsExperience?: number;
    availability?: boolean;
    skills?: Array<{ skillId?: string; level?: number; yearsExperience?: number }>;
    projects?: Array<{ projectId?: string; role?: string }>;
  }) {
    if (!input.name || !input.email || !input.role || input.yearsExperience === undefined) {
      throw new ValidationError('Employee name, email, role, and years of experience are required');
    }

    const skills = (input.skills ?? []).filter(
      (item): item is { skillId: string; level: number; yearsExperience: number } =>
        Boolean(item.skillId && item.level !== undefined && item.yearsExperience !== undefined)
    );
    const projects = (input.projects ?? []).filter(
      (item): item is { projectId: string; role: string } => Boolean(item.projectId && item.role)
    );

    await this.validateReferences(skills.map((item) => item.skillId), projects.map((item) => item.projectId));

    return this.employeeRepository.create({
      name: input.name,
      email: input.email,
      role: input.role,
      yearsExperience: input.yearsExperience,
      availability: input.availability ?? true,
      skills,
      projects
    });
  }

  async updateEmployee(
    id: string,
    input: {
      name?: string;
      email?: string;
      role?: string;
      yearsExperience?: number;
      availability?: boolean;
      skills?: Array<{ skillId?: string; level?: number; yearsExperience?: number }>;
      projects?: Array<{ projectId?: string; role?: string }>;
    }
  ) {
    const employee = await this.getEmployee(id);

    const skills =
      input.skills === undefined
        ? employee.skills?.map((item) => ({
            skillId: item.id,
            level: item.level,
            yearsExperience: item.yearsExperience
          })) ?? []
        : input.skills.filter(
            (item): item is { skillId: string; level: number; yearsExperience: number } =>
              Boolean(item.skillId && item.level !== undefined && item.yearsExperience !== undefined)
          );

    const projects =
      input.projects === undefined
        ? employee.projects.map((item) => ({
            projectId: item.id,
            role: item.role
          }))
        : input.projects.filter((item): item is { projectId: string; role: string } => Boolean(item.projectId && item.role));

    await this.validateReferences(skills.map((item) => item.skillId), projects.map((item) => item.projectId));

    const updatedEmployee = await this.employeeRepository.update(id, {
      name: input.name,
      email: input.email,
      role: input.role,
      yearsExperience: input.yearsExperience,
      availability: input.availability,
      skills,
      projects
    });

    if (!updatedEmployee) {
      throw new NotFoundError('Employee not found');
    }

    return updatedEmployee;
  }

  private async validateReferences(skillIds: string[], projectIds: string[]) {
    const uniqueSkillIds = [...new Set(skillIds)];
    const uniqueProjectIds = [...new Set(projectIds)];

    const [skills, projects] = await Promise.all([
      this.projectRepository.findSkillsByIds(uniqueSkillIds),
      this.projectRepository.findProjectIdsByIds(uniqueProjectIds)
    ]);

    if (skills.length !== uniqueSkillIds.length) {
      const foundIds = new Set(skills.map((item) => item.id));
      const missingIds = uniqueSkillIds.filter((id) => !foundIds.has(id));
      throw new ValidationError(`Unknown skill ids: ${missingIds.join(', ')}`);
    }

    if (projects.length !== uniqueProjectIds.length) {
      const foundIds = new Set(projects);
      const missingIds = uniqueProjectIds.filter((id) => !foundIds.has(id));
      throw new ValidationError(`Unknown project ids: ${missingIds.join(', ')}`);
    }
  }
}
