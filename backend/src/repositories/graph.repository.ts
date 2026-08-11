import { runRead } from '../config/database';
import { toPlainRecord } from '../utils/neo4j';

export class GraphRepository {
  async getEmployeeNetwork(employeeId: string): Promise<{
    employee: Record<string, unknown>;
    directConnections: Array<Record<string, unknown>>;
    multiHopConnections: Array<Record<string, unknown>>;
  } | null> {
    const result = await runRead((session) =>
      session.run(
        `
        MATCH (employee:Employee {id: $employeeId})
        OPTIONAL MATCH (employee)-[directRel:WORKED_WITH]->(direct:Employee)
        OPTIONAL MATCH (employee)-[:WORKED_ON]->(project:Project)<-[:WORKED_ON]-(colleague:Employee)
        OPTIONAL MATCH (colleague)-[:HAS_SKILL]->(skill:Skill)
        WITH employee,
          collect(DISTINCT CASE
            WHEN direct IS NULL THEN null
            ELSE {
              employee: direct { .* },
              projectCount: coalesce(directRel.projectCount, 0)
            }
          END) AS directConnections,
          collect(DISTINCT CASE
            WHEN colleague IS NULL OR project IS NULL THEN null
            ELSE {
              employee: colleague { .* },
              project: project { .* },
              skill: skill { .* }
            }
          END) AS multiHopConnections
        RETURN
          employee { .* } AS employee,
          [item IN directConnections WHERE item IS NOT NULL] AS directConnections,
          [item IN multiHopConnections WHERE item IS NOT NULL] AS multiHopConnections
        `
        ,
        { employeeId }
      )
    );

    if (result.records.length === 0) {
      return null;
    }

    return toPlainRecord({
      employee: result.records[0].get('employee'),
      directConnections: result.records[0].get('directConnections'),
      multiHopConnections: result.records[0].get('multiHopConnections')
    }) as {
      employee: Record<string, unknown>;
      directConnections: Record<string, unknown>[];
      multiHopConnections: Record<string, unknown>[];
    };
  }

  async getProjectMultiHopTraversal(projectId: string): Promise<Array<Record<string, unknown>>> {
    const result = await runRead((session) =>
      session.run(
        `
        MATCH (project:Project {id: $projectId})
        // Hop 1: project -> required skill
        MATCH (project)-[:REQUIRES_SKILL]->(skill:Skill)
        // Hop 2: task related to the same skill
        MATCH (task:Task)-[:RELATED_TO]->(skill)
        // Hop 3: employee completed that task
        MATCH (employee:Employee)-[:COMPLETED]->(task)
        RETURN DISTINCT {
          project: project { .* },
          skill: skill { .* },
          task: task { .* },
          employee: employee { .* }
        } AS traversal
        ORDER BY employee.name ASC, task.name ASC
        `,
        { projectId }
      )
    );

    return result.records.map((record) => toPlainRecord(record.get('traversal')) as Record<string, unknown>);
  }
}
