import { runRead } from '../config/database';
import { CollaborationPair, RecommendationCandidate, Skill } from '../types/domain';
import { toPlainRecord } from '../utils/neo4j';

export class RecommendationRepository {
  async getCandidates(projectId: string): Promise<{ project: { id: string; name: string; description: string }; requiredSkills: Skill[]; candidates: RecommendationCandidate[] }> {
    const result = await runRead((session) =>
      session.run(
        `
        MATCH (project:Project {id: $projectId})
        OPTIONAL MATCH (project)-[:REQUIRES_SKILL]->(requiredSkill:Skill)
        WITH project, collect(DISTINCT requiredSkill) AS requiredSkills
        MATCH (employee:Employee)
        OPTIONAL MATCH (employee)-[:MEMBER_OF]->(team:Team)
        CALL {
          WITH project, employee
          MATCH (employee)-[hasSkill:HAS_SKILL]->(skill:Skill)<-[requiredRel:REQUIRES_SKILL]-(project)
          RETURN collect(DISTINCT {
            skill: skill { .* },
            level: hasSkill.level,
            yearsExperience: hasSkill.yearsExperience
          }) AS matchingSkills,
          count(DISTINCT skill) AS matchedSkillCount
        }
        CALL {
          WITH project, employee
          MATCH (employee)-[:COMPLETED]->(task:Task)-[:PART_OF]->(taskProject:Project)
          MATCH (task)-[:RELATED_TO]->(skill:Skill)
          MATCH (project)-[:REQUIRES_SKILL]->(skill)
          RETURN collect(DISTINCT {
            id: task.id,
            name: task.name,
            description: task.description,
            project: { id: taskProject.id, name: taskProject.name },
            skill: skill { .* }
          }) AS relevantTasks,
          count(DISTINCT task) AS taskMatchCount
        }
        CALL {
          WITH project, employee
          MATCH (employee)-[:WORKED_ON]->(previousProject:Project)-[:REQUIRES_SKILL]->(skill:Skill)<-[:REQUIRES_SKILL]-(project)
          RETURN collect(DISTINCT previousProject { .* }) AS relevantProjects,
                 count(DISTINCT previousProject) AS previousProjectMatchCount
        }
        CALL {
          WITH employee
          OPTIONAL MATCH (employee)-[workedWith:WORKED_WITH]->(:Employee)
          RETURN count(DISTINCT workedWith) AS collaborationCount
        }
        RETURN
          project { .id, .name, .description } AS project,
          [skill IN requiredSkills WHERE skill IS NOT NULL] AS requiredSkills,
          employee {
            .*,
            team: CASE WHEN team IS NULL THEN null ELSE team { .* } END
          } AS employee,
          [item IN matchingSkills WHERE item IS NOT NULL] AS matchingSkills,
          [item IN relevantTasks WHERE item IS NOT NULL] AS relevantTasks,
          [item IN relevantProjects WHERE item IS NOT NULL] AS relevantProjects,
          collaborationCount,
          previousProjectMatchCount,
          matchedSkillCount,
          size(requiredSkills) AS requiredSkillCount,
          taskMatchCount
        ORDER BY employee.name ASC
        `
        ,
        { projectId }
      )
    );

    if (result.records.length === 0) {
      throw new Error('Project not found');
    }

    const project = toPlainRecord(result.records[0].get('project')) as { id: string; name: string; description: string };
    const requiredSkills = toPlainRecord(result.records[0].get('requiredSkills')) as Skill[];

    const candidates = result.records.map((record) =>
      toPlainRecord({
        employee: record.get('employee'),
        matchingSkills: record.get('matchingSkills'),
        relevantTasks: record.get('relevantTasks'),
        relevantProjects: record.get('relevantProjects'),
        collaborationCount: record.get('collaborationCount'),
        previousProjectMatchCount: record.get('previousProjectMatchCount'),
        matchedSkillCount: record.get('matchedSkillCount'),
        requiredSkillCount: record.get('requiredSkillCount'),
        taskMatchCount: record.get('taskMatchCount')
      }) as RecommendationCandidate
    );

    return { project, requiredSkills, candidates };
  }

  async getCandidatesForRequiredSkills(input: {
    project: { id: string; name: string; description: string };
    requiredSkills: Skill[];
    requiredSkillIds: string[];
  }): Promise<{ project: { id: string; name: string; description: string }; requiredSkills: Skill[]; candidates: RecommendationCandidate[] }> {
    if (input.requiredSkillIds.length === 0) {
      return {
        project: input.project,
        requiredSkills: input.requiredSkills,
        candidates: []
      };
    }

    const result = await runRead((session) =>
      session.run(
        `
        WITH $project AS project, $requiredSkillIds AS requiredSkillIds
        MATCH (employee:Employee)
        OPTIONAL MATCH (employee)-[:MEMBER_OF]->(team:Team)
        CALL {
          WITH employee, requiredSkillIds
          MATCH (employee)-[hasSkill:HAS_SKILL]->(skill:Skill)
          WHERE skill.id IN requiredSkillIds
          RETURN collect(DISTINCT {
            skill: skill { .* },
            level: hasSkill.level,
            yearsExperience: hasSkill.yearsExperience
          }) AS matchingSkills,
          count(DISTINCT skill) AS matchedSkillCount
        }
        CALL {
          WITH employee, requiredSkillIds
          MATCH (employee)-[:COMPLETED]->(task:Task)-[:PART_OF]->(taskProject:Project)
          MATCH (task)-[:RELATED_TO]->(skill:Skill)
          WHERE skill.id IN requiredSkillIds
          RETURN collect(DISTINCT {
            id: task.id,
            name: task.name,
            description: task.description,
            project: { id: taskProject.id, name: taskProject.name },
            skill: skill { .* }
          }) AS relevantTasks,
          count(DISTINCT task) AS taskMatchCount
        }
        CALL {
          WITH employee, requiredSkillIds
          MATCH (employee)-[:WORKED_ON]->(previousProject:Project)-[:REQUIRES_SKILL]->(skill:Skill)
          WHERE skill.id IN requiredSkillIds
          RETURN collect(DISTINCT previousProject { .* }) AS relevantProjects,
                 count(DISTINCT previousProject) AS previousProjectMatchCount
        }
        CALL {
          WITH employee
          OPTIONAL MATCH (employee)-[workedWith:WORKED_WITH]->(:Employee)
          RETURN count(DISTINCT workedWith) AS collaborationCount
        }
        RETURN
          project AS project,
          [skillId IN requiredSkillIds | null] AS requiredSkills,
          employee {
            .*,
            team: CASE WHEN team IS NULL THEN null ELSE team { .* } END
          } AS employee,
          [item IN matchingSkills WHERE item IS NOT NULL] AS matchingSkills,
          [item IN relevantTasks WHERE item IS NOT NULL] AS relevantTasks,
          [item IN relevantProjects WHERE item IS NOT NULL] AS relevantProjects,
          collaborationCount,
          previousProjectMatchCount,
          matchedSkillCount,
          size(requiredSkillIds) AS requiredSkillCount,
          taskMatchCount
        ORDER BY employee.name ASC
        `,
        input
      )
    );

    const candidates = result.records.map((record) =>
      toPlainRecord({
        employee: record.get('employee'),
        matchingSkills: record.get('matchingSkills'),
        relevantTasks: record.get('relevantTasks'),
        relevantProjects: record.get('relevantProjects'),
        collaborationCount: record.get('collaborationCount'),
        previousProjectMatchCount: record.get('previousProjectMatchCount'),
        matchedSkillCount: record.get('matchedSkillCount'),
        requiredSkillCount: record.get('requiredSkillCount'),
        taskMatchCount: record.get('taskMatchCount')
      }) as RecommendationCandidate
    );

    return {
      project: input.project,
      requiredSkills: input.requiredSkills,
      candidates
    };
  }

  async getCollaborationPairs(projectId: string, employeeIds: string[]): Promise<CollaborationPair[]> {
    if (employeeIds.length < 2) {
      return [];
    }

    const result = await runRead((session) =>
      session.run(
        `
        MATCH (project:Project {id: $projectId})
        MATCH (first:Employee)-[:WORKED_ON]->(project)<-[:WORKED_ON]-(second:Employee)
        WHERE first.id IN $employeeIds AND second.id IN $employeeIds AND first.id < second.id
        OPTIONAL MATCH (first)-[workedWith:WORKED_WITH]->(second)
        OPTIONAL MATCH (first)-[:WORKED_ON]->(shared:Project)<-[:WORKED_ON]-(second)
        RETURN
          first { .* } AS source,
          second { .* } AS target,
          coalesce(workedWith.projectCount, 0) + count(DISTINCT shared) AS projectCount,
          collect(DISTINCT CASE
            WHEN shared IS NULL THEN null
            ELSE shared { .* }
          END) AS sharedProjects
        ORDER BY projectCount DESC, source.name ASC, target.name ASC
        `,
        { projectId, employeeIds }
      )
    );

    return result.records.map((record) =>
      toPlainRecord({
        source: record.get('source'),
        target: record.get('target'),
        projectCount: record.get('projectCount'),
        sharedProjects: record.get('sharedProjects')
      }) as CollaborationPair
    );
  }
}
