import { randomUUID } from 'crypto';
import { runRead, runWrite } from '../config/database';
import { EmployeeDetails, EmployeeSummary } from '../types/domain';
import { toPlainRecord } from '../utils/neo4j';

export class EmployeeRepository {
  async findAll(): Promise<EmployeeSummary[]> {
    const result = await runRead((session) =>
      session.run(
        `
        MATCH (e:Employee)
        OPTIONAL MATCH (e)-[:MEMBER_OF]->(team:Team)
        OPTIONAL MATCH (e)-[hs:HAS_SKILL]->(skill:Skill)
        WITH e, team, collect(DISTINCT CASE
          WHEN skill IS NULL THEN null
          ELSE {
            id: skill.id,
            name: skill.name,
            category: skill.category,
            level: hs.level,
            yearsExperience: hs.yearsExperience
          }
        END) AS skills
        RETURN e {
          .*,
          team: CASE WHEN team IS NULL THEN null ELSE team { .* } END,
          skills: [item IN skills WHERE item IS NOT NULL]
        } AS employee
        ORDER BY e.name ASC
        `
      )
    );

    return result.records.map((record) => toPlainRecord(record.get('employee')) as EmployeeSummary);
  }

  async findById(id: string): Promise<EmployeeDetails | null> {
    const result = await runRead((session) =>
      session.run(
        `
        MATCH (e:Employee {id: $id})
        OPTIONAL MATCH (e)-[:MEMBER_OF]->(team:Team)
        CALL {
          WITH e
          OPTIONAL MATCH (e)-[hs:HAS_SKILL]->(skill:Skill)
          RETURN collect(DISTINCT CASE
            WHEN skill IS NULL THEN null
            ELSE {
              id: skill.id,
              name: skill.name,
              category: skill.category,
              level: hs.level,
              yearsExperience: hs.yearsExperience
            }
          END) AS skills
        }
        CALL {
          WITH e
          OPTIONAL MATCH (e)-[workedOn:WORKED_ON]->(project:Project)
          RETURN collect(DISTINCT CASE
            WHEN project IS NULL THEN null
            ELSE {
              id: project.id,
              name: project.name,
              description: project.description,
              role: workedOn.role,
              status: project.status
            }
          END) AS projects
        }
        CALL {
          WITH e
          OPTIONAL MATCH (e)-[:COMPLETED]->(task:Task)
          RETURN collect(DISTINCT CASE
            WHEN task IS NULL THEN null
            ELSE {
              id: task.id,
              name: task.name,
              description: task.description,
              performanceScore: task.performanceScore
            }
          END) AS tasks
        }
        CALL {
          WITH e
          OPTIONAL MATCH (e)-[rel:WORKED_WITH]->(other:Employee)
          OPTIONAL MATCH (e)-[:WORKED_ON]->(sharedProject:Project)<-[:WORKED_ON]-(other)
          WITH other, rel, collect(DISTINCT CASE
            WHEN sharedProject IS NULL THEN null
            ELSE { id: sharedProject.id, name: sharedProject.name }
          END) AS commonProjects
          RETURN collect(DISTINCT CASE
            WHEN other IS NULL THEN null
            ELSE {
              employee: other { .* },
              projectCount: coalesce(rel.projectCount, 0),
              commonProjects: [item IN commonProjects WHERE item IS NOT NULL]
            }
          END) AS connections
        }
        RETURN e {
          .*,
          team: CASE WHEN team IS NULL THEN null ELSE team { .* } END,
          skills: [item IN skills WHERE item IS NOT NULL],
          projects: [item IN projects WHERE item IS NOT NULL],
          tasks: [item IN tasks WHERE item IS NOT NULL],
          connections: [item IN connections WHERE item IS NOT NULL]
        } AS employee
        `
        ,
        { id }
      )
    );

    if (result.records.length === 0) {
      return null;
    }

    return toPlainRecord(result.records[0].get('employee')) as EmployeeDetails;
  }

  async findConnections(id: string): Promise<EmployeeDetails['connections']> {
    const employee = await this.findById(id);
    return employee?.connections ?? [];
  }

  async create(input: {
    name: string;
    email: string;
    role: string;
    yearsExperience: number;
    availability: boolean;
    skills: Array<{ skillId: string; level: number; yearsExperience: number }>;
    projects: Array<{ projectId: string; role: string }>;
  }): Promise<EmployeeDetails | null> {
    const id = randomUUID();

    const result = await runWrite((session) =>
      session.run(
        `
        CREATE (e:Employee {
          id: $id,
          name: $name,
          email: $email,
          role: $role,
          yearsExperience: $yearsExperience,
          availability: $availability
        })
        CALL {
          WITH e
          UNWIND coalesce($skills, []) AS skillInput
          MATCH (skill:Skill {id: skillInput.skillId})
          MERGE (e)-[rel:HAS_SKILL]->(skill)
          SET rel.level = skillInput.level,
              rel.yearsExperience = skillInput.yearsExperience
          RETURN count(*) AS skillWrites
        }
        CALL {
          WITH e
          UNWIND coalesce($projects, []) AS projectInput
          MATCH (project:Project {id: projectInput.projectId})
          MERGE (e)-[rel:WORKED_ON]->(project)
          SET rel.role = projectInput.role
          RETURN count(*) AS projectWrites
        }
        RETURN e.id AS id
        `,
        {
          id,
          ...input
        }
      )
    );

    if (result.records.length === 0) {
      return null;
    }

    return this.findById(id);
  }

  async update(
    id: string,
    input: {
      name?: string;
      email?: string;
      role?: string;
      yearsExperience?: number;
      availability?: boolean;
      skills: Array<{ skillId: string; level: number; yearsExperience: number }>;
      projects: Array<{ projectId: string; role: string }>;
    }
  ): Promise<EmployeeDetails | null> {
    const result = await runWrite((session) =>
      session.run(
        `
        MATCH (e:Employee {id: $id})
        SET e.name = coalesce($name, e.name),
            e.email = coalesce($email, e.email),
            e.role = coalesce($role, e.role),
            e.yearsExperience = coalesce($yearsExperience, e.yearsExperience),
            e.availability = coalesce($availability, e.availability)
        WITH e
        OPTIONAL MATCH (e)-[oldSkill:HAS_SKILL]->(:Skill)
        WITH e, [rel IN collect(oldSkill) WHERE rel IS NOT NULL] AS oldSkills
        FOREACH (rel IN oldSkills | DELETE rel)
        CALL {
          WITH e
          UNWIND coalesce($skills, []) AS skillInput
          MATCH (skill:Skill {id: skillInput.skillId})
          MERGE (e)-[rel:HAS_SKILL]->(skill)
          SET rel.level = skillInput.level,
              rel.yearsExperience = skillInput.yearsExperience
          RETURN count(*) AS skillWrites
        }
        WITH e
        OPTIONAL MATCH (e)-[oldProject:WORKED_ON]->(:Project)
        WITH e, [rel IN collect(oldProject) WHERE rel IS NOT NULL] AS oldProjects
        FOREACH (rel IN oldProjects | DELETE rel)
        CALL {
          WITH e
          UNWIND coalesce($projects, []) AS projectInput
          MATCH (project:Project {id: projectInput.projectId})
          MERGE (e)-[rel:WORKED_ON]->(project)
          SET rel.role = projectInput.role
          RETURN count(*) AS projectWrites
        }
        RETURN e.id AS id
        `,
        {
          id,
          ...input
        }
      )
    );

    if (result.records.length === 0) {
      return null;
    }

    return this.findById(id);
  }
}
