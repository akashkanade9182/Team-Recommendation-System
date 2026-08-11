import { randomUUID } from 'crypto';
import { runRead, runWrite } from '../config/database';
import { ProjectSummary } from '../types/domain';
import { toPlainRecord } from '../utils/neo4j';

export class ProjectRepository {
  private readonly projectProjection = `
    p {
      .*,
      requiredSkills: [item IN requiredSkills WHERE item IS NOT NULL],
      features: [item IN features WHERE item IS NOT NULL]
    } AS project
  `;

  async findAll(): Promise<ProjectSummary[]> {
    const result = await runRead((session) =>
      session.run(
        `
        MATCH (p:Project)
        CALL {
          WITH p
          OPTIONAL MATCH (p)-[req:REQUIRES_SKILL]->(skill:Skill)
          RETURN collect(DISTINCT CASE
            WHEN skill IS NULL THEN null
            ELSE {
              skill: skill { .* },
              priority: req.priority
            }
          END) AS requiredSkills
        }
        CALL {
          WITH p
          OPTIONAL MATCH (p)-[:HAS_FEATURE]->(feature:Feature)
          OPTIONAL MATCH (feature)-[:REQUIRES_SKILL]->(featureSkill:Skill)
          WITH p, feature, collect(DISTINCT CASE
            WHEN featureSkill IS NULL THEN null
            ELSE featureSkill { .* }
          END) AS featureSkills
          RETURN collect(DISTINCT CASE
            WHEN feature IS NULL THEN null
            ELSE {
              id: feature.id,
              name: feature.name,
              description: feature.description,
              requiredSkills: [item IN featureSkills WHERE item IS NOT NULL]
            }
          END) AS features
        }
        RETURN ${this.projectProjection}
        ORDER BY p.name ASC
        `
      )
    );

    return result.records.map((record) => toPlainRecord(record.get('project')) as ProjectSummary);
  }

  async findById(id: string): Promise<ProjectSummary | null> {
    const result = await runRead((session) =>
      session.run(
        `
        MATCH (p:Project {id: $id})
        CALL {
          WITH p
          OPTIONAL MATCH (p)-[req:REQUIRES_SKILL]->(skill:Skill)
          RETURN collect(DISTINCT CASE
            WHEN skill IS NULL THEN null
            ELSE {
              skill: skill { .* },
              priority: req.priority
            }
          END) AS requiredSkills
        }
        CALL {
          WITH p
          OPTIONAL MATCH (p)-[:HAS_FEATURE]->(feature:Feature)
          OPTIONAL MATCH (feature)-[:REQUIRES_SKILL]->(featureSkill:Skill)
          WITH p, feature, collect(DISTINCT CASE
            WHEN featureSkill IS NULL THEN null
            ELSE featureSkill { .* }
          END) AS featureSkills
          RETURN collect(DISTINCT CASE
            WHEN feature IS NULL THEN null
            ELSE {
              id: feature.id,
              name: feature.name,
              description: feature.description,
              requiredSkills: [item IN featureSkills WHERE item IS NOT NULL]
            }
          END) AS features
        }
        RETURN ${this.projectProjection}
        `,
        { id }
      )
    );

    if (result.records.length === 0) {
      return null;
    }

    return toPlainRecord(result.records[0].get('project')) as ProjectSummary;
  }

  async create(input: {
    name: string;
    description: string;
    status?: string;
    startDate?: string;
  }): Promise<ProjectSummary> {
    const projectId = randomUUID();
    const result = await runWrite((session) =>
      session.run(
        `
        CREATE (p:Project {
          id: $id,
          name: $name,
          description: $description,
          status: $status,
          startDate: $startDate
        })
        RETURN p { .* , requiredSkills: [], features: [] } AS project
        `,
        {
          id: projectId,
          name: input.name,
          description: input.description,
          status: input.status ?? 'Draft',
          startDate: input.startDate ?? new Date().toISOString()
        }
      )
    );

    return toPlainRecord(result.records[0].get('project')) as ProjectSummary;
  }

  async update(
    id: string,
    input: {
      name?: string;
      description?: string;
      status?: string;
      startDate?: string;
    }
  ): Promise<ProjectSummary | null> {
    const result = await runWrite((session) =>
      session.run(
        `
        MATCH (p:Project {id: $id})
        SET p.name = coalesce($name, p.name),
            p.description = coalesce($description, p.description),
            p.status = coalesce($status, p.status),
            p.startDate = coalesce($startDate, p.startDate)
        CALL {
          WITH p
          OPTIONAL MATCH (p)-[req:REQUIRES_SKILL]->(skill:Skill)
          RETURN collect(DISTINCT CASE
            WHEN skill IS NULL THEN null
            ELSE {
              skill: skill { .* },
              priority: req.priority
            }
          END) AS requiredSkills
        }
        CALL {
          WITH p
          OPTIONAL MATCH (p)-[:HAS_FEATURE]->(feature:Feature)
          OPTIONAL MATCH (feature)-[:REQUIRES_SKILL]->(featureSkill:Skill)
          WITH p, feature, collect(DISTINCT CASE
            WHEN featureSkill IS NULL THEN null
            ELSE featureSkill { .* }
          END) AS featureSkills
          RETURN collect(DISTINCT CASE
            WHEN feature IS NULL THEN null
            ELSE {
              id: feature.id,
              name: feature.name,
              description: feature.description,
              requiredSkills: [item IN featureSkills WHERE item IS NOT NULL]
            }
          END) AS features
        }
        RETURN ${this.projectProjection}
        `,
        { id, ...input }
      )
    );

    if (result.records.length === 0) {
      return null;
    }

    return toPlainRecord(result.records[0].get('project')) as ProjectSummary;
  }

  async delete(id: string): Promise<boolean> {
    const result = await runWrite((session) =>
      session.run(
        `
        MATCH (p:Project {id: $id})
        OPTIONAL MATCH (p)<-[:PART_OF]-(task:Task)
        OPTIONAL MATCH (p)-[:HAS_FEATURE]->(feature:Feature)
        WITH p, collect(DISTINCT task) AS tasks, collect(DISTINCT feature) AS features
        FOREACH (task IN tasks | DETACH DELETE task)
        FOREACH (feature IN features | DETACH DELETE feature)
        DETACH DELETE p
        RETURN 1 AS deletedCount
        `,
        { id }
      )
    );

    const deletedCount = result.records.length > 0 ? Number(result.records[0].get('deletedCount')) : 0;
    return deletedCount > 0;
  }

  async updateRequirements(
    id: string,
    requirements: Array<{
      skillId: string;
      priority: 'High' | 'Medium' | 'Low';
    }>,
    features: Array<{
      id: string;
      name: string;
      description: string;
      requiredSkillIds?: string[];
    }> = []
  ): Promise<ProjectSummary | null> {
    const result = await runWrite((session) =>
      session.run(
        `
        MATCH (p:Project {id: $id})
        CALL {
          WITH p
          UNWIND coalesce($requirements, []) AS requirement
          MATCH (skill:Skill {id: requirement.skillId})
          MERGE (p)-[rel:REQUIRES_SKILL]->(skill)
          SET rel.priority = requirement.priority
          RETURN count(*) AS requirementWrites
        }
        CALL {
          WITH p
          UNWIND coalesce($features, []) AS featureInput
          MERGE (feature:Feature {id: featureInput.id})
          SET feature.name = featureInput.name,
              feature.description = featureInput.description
          MERGE (p)-[:HAS_FEATURE]->(feature)
          WITH feature, featureInput
          UNWIND coalesce(featureInput.requiredSkillIds, []) AS requiredSkillId
          MATCH (skill:Skill {id: requiredSkillId})
          MERGE (feature)-[:REQUIRES_SKILL]->(skill)
          RETURN count(*) AS featureWrites
        }
        CALL {
          WITH p
          OPTIONAL MATCH (p)-[req:REQUIRES_SKILL]->(skill:Skill)
          RETURN collect(DISTINCT CASE
            WHEN skill IS NULL THEN null
            ELSE {
              skill: skill { .* },
              priority: req.priority
            }
          END) AS requiredSkills
        }
        CALL {
          WITH p
          OPTIONAL MATCH (p)-[:HAS_FEATURE]->(feature:Feature)
          OPTIONAL MATCH (feature)-[:REQUIRES_SKILL]->(featureSkill:Skill)
          WITH p, feature, collect(DISTINCT CASE
            WHEN featureSkill IS NULL THEN null
            ELSE featureSkill { .* }
          END) AS featureSkills
          RETURN collect(DISTINCT CASE
            WHEN feature IS NULL THEN null
            ELSE {
              id: feature.id,
              name: feature.name,
              description: feature.description,
              requiredSkills: [item IN featureSkills WHERE item IS NOT NULL]
            }
          END) AS features
        }
        RETURN ${this.projectProjection}
        `,
        { id, requirements, features }
      )
    );

    if (result.records.length === 0) {
      return null;
    }

    return toPlainRecord(result.records[0].get('project')) as ProjectSummary;
  }

  async assignEmployeeToProject(
    projectId: string,
    employeeId: string,
    role?: string
  ): Promise<{
    assigned: boolean;
    projectId: string;
    employeeId: string;
    projectStatus: string;
    employeeAvailability: boolean;
  }> {
    const result = await runWrite((session) =>
      session.run(
        `
        MATCH (p:Project {id: $projectId})
        MATCH (e:Employee {id: $employeeId})
        MERGE (e)-[workedOn:WORKED_ON]->(p)
        SET workedOn.role = coalesce($role, workedOn.role, e.role),
            p.status = CASE WHEN p.status = 'Draft' THEN 'Planned' ELSE p.status END,
            e.availability = false
        RETURN {
          assigned: true,
          projectId: p.id,
          employeeId: e.id,
          projectStatus: p.status,
          employeeAvailability: e.availability
        } AS assignment
        `,
        { projectId, employeeId, role }
      )
    );

    if (result.records.length === 0) {
      throw new Error('Assignment could not be completed');
    }

    return toPlainRecord(result.records[0].get('assignment')) as {
      assigned: boolean;
      projectId: string;
      employeeId: string;
      projectStatus: string;
      employeeAvailability: boolean;
    };
  }

  async findRequirementsByProjectId(projectId: string): Promise<Array<{ skill: { id: string; name: string; category: string }; priority: string }>> {
    const result = await runRead((session) =>
      session.run(
        `
        MATCH (p:Project {id: $projectId})-[req:REQUIRES_SKILL]->(skill:Skill)
        RETURN collect(DISTINCT {
          skill: skill { .* },
          priority: req.priority
        }) AS requirements
        `,
        { projectId }
      )
    );

    if (result.records.length === 0) {
      return [];
    }

    return toPlainRecord(result.records[0].get('requirements')) as Array<{ skill: { id: string; name: string; category: string }; priority: string }>;
  }

  async findSkillsByIds(skillIds: string[]): Promise<Array<{ id: string; name: string; category: string }>> {
    if (skillIds.length === 0) {
      return [];
    }

    const result = await runRead((session) =>
      session.run(
        `
        UNWIND $skillIds AS skillId
        MATCH (skill:Skill {id: skillId})
        RETURN collect(DISTINCT skill { .* }) AS skills
        `,
        { skillIds }
      )
    );

    if (result.records.length === 0) {
      return [];
    }

    return toPlainRecord(result.records[0].get('skills')) as Array<{ id: string; name: string; category: string }>;
  }

  async findProjectIdsByIds(projectIds: string[]): Promise<string[]> {
    if (projectIds.length === 0) {
      return [];
    }

    const result = await runRead((session) =>
      session.run(
        `
        UNWIND $projectIds AS projectId
        MATCH (project:Project {id: projectId})
        RETURN collect(DISTINCT project.id) AS ids
        `,
        { projectIds }
      )
    );

    if (result.records.length === 0) {
      return [];
    }

    return toPlainRecord(result.records[0].get('ids')) as string[];
  }
}
