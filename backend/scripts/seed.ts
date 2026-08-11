import neo4j from 'neo4j-driver';
import { env } from '../src/config/env';

type SkillSeed = { id: string; name: string; category: string };
type TeamSeed = { id: string; name: string };
type EmployeeSeed = {
  id: string;
  name: string;
  email: string;
  role: string;
  yearsExperience: number;
  availability: boolean;
  teamId: string;
  skills: Array<{ skillId: string; level: number; yearsExperience: number }>;
  projects: Array<{ projectId: string; role: string }>;
};

const skills: SkillSeed[] = [
  { id: 'skill-react', name: 'React', category: 'Frontend' },
  { id: 'skill-next', name: 'Next.js', category: 'Frontend' },
  { id: 'skill-typescript', name: 'TypeScript', category: 'Language' },
  { id: 'skill-javascript', name: 'JavaScript', category: 'Language' },
  { id: 'skill-node', name: 'Node.js', category: 'Backend' },
  { id: 'skill-express', name: 'Express.js', category: 'Backend' },
  { id: 'skill-python', name: 'Python', category: 'Language' },
  { id: 'skill-java', name: 'Java', category: 'Language' },
  { id: 'skill-postgres', name: 'PostgreSQL', category: 'Database' },
  { id: 'skill-mongo', name: 'MongoDB', category: 'Database' },
  { id: 'skill-redis', name: 'Redis', category: 'Database' },
  { id: 'skill-graphql', name: 'GraphQL', category: 'API' },
  { id: 'skill-aws', name: 'AWS', category: 'Cloud' },
  { id: 'skill-azure', name: 'Azure', category: 'Cloud' },
  { id: 'skill-docker', name: 'Docker', category: 'DevOps' },
  { id: 'skill-k8s', name: 'Kubernetes', category: 'DevOps' },
  { id: 'skill-gha', name: 'GitHub Actions', category: 'DevOps' },
  { id: 'skill-mui', name: 'Material UI', category: 'Frontend' },
  { id: 'skill-rest', name: 'REST API', category: 'API' },
  { id: 'skill-microservices', name: 'Microservices', category: 'Architecture' }
];

const teams: TeamSeed[] = [
  { id: 'team-frontend', name: 'Frontend' },
  { id: 'team-backend', name: 'Backend' },
  { id: 'team-platform', name: 'Platform' },
  { id: 'team-devops', name: 'DevOps' }
];

const projects = [
  {
    id: 'project-retail-platform',
    name: 'Retail Platform',
    description: 'Core retail operations platform with customer and catalog workflows.',
    status: 'Completed',
    startDate: '2024-01-15'
  },
  {
    id: 'project-payment-gateway',
    name: 'Payment Gateway',
    description: 'Secure payment processing and reconciliation system.',
    status: 'Completed',
    startDate: '2024-02-10'
  },
  {
    id: 'project-employee-portal',
    name: 'Employee Portal',
    description: 'Internal HR and productivity portal with team collaboration features.',
    status: 'Completed',
    startDate: '2024-03-12'
  },
  {
    id: 'project-analytics-suite',
    name: 'Analytics Suite',
    description: 'Operational dashboards and reporting for leadership.',
    status: 'Completed',
    startDate: '2024-04-18'
  },
  {
    id: 'project-mobile-app',
    name: 'Mobile Commerce App',
    description: 'Mobile storefront with customer self-service flows.',
    status: 'Completed',
    startDate: '2024-05-22'
  },
  {
    id: 'project-cloud-migration',
    name: 'Cloud Migration',
    description: 'Infrastructure modernization and deployment standardization.',
    status: 'Completed',
    startDate: '2024-06-30'
  },
  {
    id: 'project-support-center',
    name: 'Support Center',
    description: 'Ticketing and customer support workflows.',
    status: 'Completed',
    startDate: '2024-08-05'
  },
  {
    id: 'project-ecommerce-platform',
    name: 'E-Commerce Platform',
    description: 'New flagship commerce platform requiring full-stack delivery.',
    status: 'Draft',
    startDate: '2026-08-01'
  }
];

const featureDefs = [
  { name: 'Authentication', description: 'Sign-in, sign-up and secure session handling.', skills: ['skill-node', 'skill-rest', 'skill-typescript'] },
  { name: 'Product Management', description: 'Catalog CRUD and merchandising controls.', skills: ['skill-react', 'skill-typescript', 'skill-mui'] },
  { name: 'Shopping Cart', description: 'Cart persistence and checkout preparation.', skills: ['skill-react', 'skill-node', 'skill-postgres'] },
  { name: 'Payment Integration', description: 'Card processing and payment lifecycle.', skills: ['skill-node', 'skill-postgres', 'skill-rest'] },
  { name: 'Admin Dashboard', description: 'Operations dashboard for managers.', skills: ['skill-react', 'skill-mui', 'skill-graphql'] },
  { name: 'Cloud Deployment', description: 'Infrastructure, CI/CD and rollout automation.', skills: ['skill-docker', 'skill-k8s', 'skill-gha'] },
  { name: 'Analytics Dashboard', description: 'KPI charts and reporting views.', skills: ['skill-react', 'skill-graphql', 'skill-typescript'] },
  { name: 'Support Ticketing', description: 'Customer issue intake and routing.', skills: ['skill-node', 'skill-express', 'skill-rest'] },
  { name: 'Role Based Views', description: 'Different views for employee and admin users.', skills: ['skill-react', 'skill-typescript', 'skill-mui'] },
  { name: 'Notification Center', description: 'In-app alerts and digest messages.', skills: ['skill-node', 'skill-graphql', 'skill-rest'] },
  { name: 'Reporting Export', description: 'CSV and PDF export for reports.', skills: ['skill-python', 'skill-node', 'skill-rest'] },
  { name: 'Search and Filters', description: 'Fast catalog and support search.', skills: ['skill-react', 'skill-graphql', 'skill-redis'] },
  { name: 'Mobile Sync', description: 'Optimized sync for mobile workflows.', skills: ['skill-react', 'skill-node', 'skill-microservices'] },
  { name: 'Audit Trail', description: 'History of key operations for compliance.', skills: ['skill-node', 'skill-postgres', 'skill-java'] },
  { name: 'Deployment Pipelines', description: 'Automated build and deployment flows.', skills: ['skill-docker', 'skill-gha', 'skill-aws'] }
];

const employeeNames = [
  'Aarav Mehta',
  'Aisha Khan',
  'Rahul Sharma',
  'Priya Patil',
  'Karan Verma',
  'Neha Iyer',
  'Vikram Rao',
  'Ananya Das',
  'Rohit Malhotra',
  'Sneha Kapoor',
  'Arjun Nair',
  'Meera Joshi',
  'Dev Patel',
  'Isha Singh',
  'Siddharth Jain',
  'Pooja Menon',
  'Aditya Kulkarni',
  'Nidhi Bansal',
  'Manish Gupta',
  'Riya Chawla',
  'Tarun Shah',
  'Kavya Reddy',
  'Sohail Ahmed',
  'Tanvi Mehta',
  'Harshita Sood'
];

const projectFeatureMap: Record<string, string[]> = {
  'project-retail-platform': ['Authentication', 'Product Management', 'Shopping Cart', 'Admin Dashboard', 'Cloud Deployment'],
  'project-payment-gateway': ['Authentication', 'Payment Integration', 'Audit Trail'],
  'project-employee-portal': ['Authentication', 'Role Based Views', 'Notification Center'],
  'project-analytics-suite': ['Analytics Dashboard', 'Reporting Export', 'Search and Filters'],
  'project-mobile-app': ['Product Management', 'Mobile Sync', 'Notification Center'],
  'project-cloud-migration': ['Cloud Deployment', 'Deployment Pipelines', 'Audit Trail'],
  'project-support-center': ['Support Ticketing', 'Search and Filters', 'Notification Center'],
  'project-ecommerce-platform': ['Authentication', 'Product Management', 'Shopping Cart', 'Payment Integration', 'Admin Dashboard', 'Cloud Deployment']
};

const projectRequirements: Record<string, Array<{ skillId: string; priority: 'High' | 'Medium' | 'Low' }>> = {
  'project-retail-platform': [
    { skillId: 'skill-react', priority: 'High' },
    { skillId: 'skill-node', priority: 'High' },
    { skillId: 'skill-postgres', priority: 'High' },
    { skillId: 'skill-docker', priority: 'Medium' },
    { skillId: 'skill-aws', priority: 'Medium' }
  ],
  'project-payment-gateway': [
    { skillId: 'skill-node', priority: 'High' },
    { skillId: 'skill-postgres', priority: 'High' },
    { skillId: 'skill-rest', priority: 'High' },
    { skillId: 'skill-java', priority: 'Low' }
  ],
  'project-employee-portal': [
    { skillId: 'skill-react', priority: 'High' },
    { skillId: 'skill-typescript', priority: 'High' },
    { skillId: 'skill-mui', priority: 'Medium' },
    { skillId: 'skill-rest', priority: 'Medium' }
  ],
  'project-analytics-suite': [
    { skillId: 'skill-react', priority: 'Medium' },
    { skillId: 'skill-graphql', priority: 'High' },
    { skillId: 'skill-python', priority: 'Medium' },
    { skillId: 'skill-postgres', priority: 'High' }
  ],
  'project-mobile-app': [
    { skillId: 'skill-react', priority: 'High' },
    { skillId: 'skill-node', priority: 'High' },
    { skillId: 'skill-microservices', priority: 'Medium' }
  ],
  'project-cloud-migration': [
    { skillId: 'skill-docker', priority: 'High' },
    { skillId: 'skill-k8s', priority: 'High' },
    { skillId: 'skill-gha', priority: 'High' },
    { skillId: 'skill-aws', priority: 'High' }
  ],
  'project-support-center': [
    { skillId: 'skill-node', priority: 'High' },
    { skillId: 'skill-rest', priority: 'High' },
    { skillId: 'skill-redis', priority: 'Medium' }
  ],
  'project-ecommerce-platform': [
    { skillId: 'skill-react', priority: 'High' },
    { skillId: 'skill-typescript', priority: 'High' },
    { skillId: 'skill-node', priority: 'High' },
    { skillId: 'skill-postgres', priority: 'High' },
    { skillId: 'skill-docker', priority: 'Medium' },
    { skillId: 'skill-aws', priority: 'Medium' }
  ]
};

const projectTasks: Record<string, Array<{ name: string; description: string; category: string; skillId: string }>> = {
  'project-retail-platform': [
    { name: 'Customer onboarding', description: 'Build sign-up and onboarding flow.', category: 'Frontend', skillId: 'skill-react' },
    { name: 'Catalog API', description: 'Serve retail catalog data.', category: 'Backend', skillId: 'skill-node' },
    { name: 'Inventory sync', description: 'Synchronize inventory records.', category: 'Data', skillId: 'skill-postgres' },
    { name: 'Containerization', description: 'Prepare retail services for containers.', category: 'DevOps', skillId: 'skill-docker' },
    { name: 'Cloud rollout', description: 'Deploy retail services to AWS.', category: 'DevOps', skillId: 'skill-aws' }
  ],
  'project-payment-gateway': [
    { name: 'Payment authorization', description: 'Authorize card payments securely.', category: 'Backend', skillId: 'skill-node' },
    { name: 'Ledger sync', description: 'Persist payment ledgers.', category: 'Database', skillId: 'skill-postgres' },
    { name: 'Webhook handling', description: 'Process asynchronous payment notifications.', category: 'API', skillId: 'skill-rest' },
    { name: 'Fraud controls', description: 'Improve payment safety monitoring.', category: 'Backend', skillId: 'skill-java' },
    { name: 'Retry pipeline', description: 'Resilient payment retry orchestration.', category: 'Backend', skillId: 'skill-microservices' }
  ],
  'project-employee-portal': [
    { name: 'Profile dashboard', description: 'Employee profile and productivity dashboard.', category: 'Frontend', skillId: 'skill-react' },
    { name: 'Role management', description: 'Manage portal roles and access.', category: 'Frontend', skillId: 'skill-mui' },
    { name: 'Notifications', description: 'Real-time portal notifications.', category: 'API', skillId: 'skill-rest' },
    { name: 'Type-safe forms', description: 'Implement type-safe forms and validation.', category: 'Frontend', skillId: 'skill-typescript' }
  ],
  'project-analytics-suite': [
    { name: 'Reporting charts', description: 'Create analytics dashboards.', category: 'Frontend', skillId: 'skill-react' },
    { name: 'Metrics API', description: 'Expose report metrics graph endpoints.', category: 'API', skillId: 'skill-graphql' },
    { name: 'Data extraction', description: 'Prepare export pipelines.', category: 'Data', skillId: 'skill-python' },
    { name: 'Warehouse sync', description: 'Sync report data to PostgreSQL.', category: 'Database', skillId: 'skill-postgres' }
  ],
  'project-mobile-app': [
    { name: 'Mobile product listing', description: 'Render product listings on mobile.', category: 'Frontend', skillId: 'skill-react' },
    { name: 'Sync service', description: 'Sync mobile state and cart data.', category: 'Backend', skillId: 'skill-node' },
    { name: 'Push notifications', description: 'Inform users about product changes.', category: 'Backend', skillId: 'skill-microservices' },
    { name: 'Feed caching', description: 'Cache frequent mobile queries.', category: 'Backend', skillId: 'skill-redis' }
  ],
  'project-cloud-migration': [
    { name: 'Docker packaging', description: 'Containerize all services.', category: 'DevOps', skillId: 'skill-docker' },
    { name: 'Kubernetes rollout', description: 'Deploy workloads to Kubernetes.', category: 'DevOps', skillId: 'skill-k8s' },
    { name: 'CI pipeline', description: 'Implement GitHub Actions pipeline.', category: 'DevOps', skillId: 'skill-gha' },
    { name: 'Cloud migration', description: 'Lift and shift to AWS.', category: 'Cloud', skillId: 'skill-aws' }
  ],
  'project-support-center': [
    { name: 'Ticket intake', description: 'Collect support requests.', category: 'Backend', skillId: 'skill-node' },
    { name: 'Search index', description: 'Search through support tickets.', category: 'Backend', skillId: 'skill-redis' },
    { name: 'API contracts', description: 'Design support REST contracts.', category: 'API', skillId: 'skill-rest' },
    { name: 'Escalation rules', description: 'Automate issue escalation.', category: 'Backend', skillId: 'skill-express' }
  ],
  'project-ecommerce-platform': [
    { name: 'Product catalog UI', description: 'Develop the storefront catalog experience.', category: 'Frontend', skillId: 'skill-react' },
    { name: 'Checkout flows', description: 'Build checkout and payment logic.', category: 'Backend', skillId: 'skill-node' },
    { name: 'Database schema', description: 'Model commerce entities in PostgreSQL.', category: 'Database', skillId: 'skill-postgres' },
    { name: 'Container build', description: 'Package commerce services with Docker.', category: 'DevOps', skillId: 'skill-docker' },
    { name: 'Cloud deploy', description: 'Deploy commerce stack to AWS.', category: 'Cloud', skillId: 'skill-aws' },
    { name: 'Admin tooling', description: 'Create admin controls and dashboards.', category: 'Frontend', skillId: 'skill-mui' }
  ]
};

const employeeTemplate = (index: number): EmployeeSeed => {
  const name = employeeNames[index];
  const baseRole =
    index % 4 === 0 ? 'Frontend Developer' : index % 4 === 1 ? 'Backend Developer' : index % 4 === 2 ? 'Full Stack Engineer' : 'Platform Engineer';
  const teamId = index % 4 === 0 ? 'team-frontend' : index % 4 === 1 ? 'team-backend' : index % 4 === 2 ? 'team-platform' : 'team-devops';
  const availability = index % 6 !== 5;
  const yearsExperience = 2 + (index % 9);
  const skillsForEmployee = [
    skills[index % skills.length].id,
    skills[(index + 2) % skills.length].id,
    skills[(index + 5) % skills.length].id
  ];
  const skillDetails = skillsForEmployee.map((skillId, skillIndex) => ({
    skillId,
    level: 3 + ((index + skillIndex) % 3),
    yearsExperience: Math.max(1, yearsExperience - skillIndex)
  }));
  const projectIds = projects
    .filter((_, projectIndex) => (projectIndex + index) % 3 === 0 || (projectIndex + index) % 5 === 0)
    .slice(0, 3)
    .map((project) => project.id);

  return {
    id: `employee-${index + 1}`,
    name,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@teamforge.local`,
    role: baseRole,
    yearsExperience,
    availability,
    teamId,
    skills: skillDetails,
    projects: projectIds.map((projectId) => ({
      projectId,
      role: projectId === 'project-cloud-migration' ? 'DevOps Lead' : baseRole
    }))
  };
};

const employees: EmployeeSeed[] = employeeNames.map((_, index) => employeeTemplate(index));

const makeTaskId = (projectId: string, taskName: string, index: number): string => {
  return `${projectId}-${taskName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${index}`;
};

const createDriver = () =>
  neo4j.driver(
    env.COGNODB_URI,
    neo4j.auth.basic(env.COGNODB_USERNAME, env.COGNODB_PASSWORD),
    {
      disableLosslessIntegers: true
    }
  );

const main = async (): Promise<void> => {
  const driver = createDriver();
  const session = driver.session();

  try {
    await session.executeWrite((tx) => tx.run('MATCH (n) DETACH DELETE n'));

    for (const skill of skills) {
      await session.executeWrite((tx) =>
        tx.run('MERGE (s:Skill {id: $id}) SET s.name = $name, s.category = $category', skill)
      );
    }

    for (const team of teams) {
      await session.executeWrite((tx) =>
        tx.run('MERGE (t:Team {id: $id}) SET t.name = $name', team)
      );
    }

    for (const project of projects) {
      await session.executeWrite((tx) =>
        tx.run(
          `
          MERGE (p:Project {id: $id})
          SET p.name = $name,
              p.description = $description,
              p.status = $status,
              p.startDate = $startDate
          `,
          project
        )
      );

      const requirements = projectRequirements[project.id] ?? [];
      for (const requirement of requirements) {
        await session.executeWrite((tx) =>
          tx.run(
            `
            MATCH (p:Project {id: $projectId})
            MATCH (s:Skill {id: $skillId})
            MERGE (p)-[r:REQUIRES_SKILL]->(s)
            SET r.priority = $priority
            `,
            { projectId: project.id, ...requirement }
          )
        );
      }

      const featureNames = projectFeatureMap[project.id] ?? [];
      for (const featureName of featureNames) {
        const featureDefinition = featureDefs.find((item) => item.name === featureName);
        if (!featureDefinition) {
          continue;
        }

        const featureId = `${project.id}-${featureName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        await session.executeWrite((tx) =>
          tx.run(
            `
            MATCH (p:Project {id: $projectId})
            MERGE (f:Feature {id: $id})
            SET f.name = $name,
                f.description = $description
            MERGE (p)-[:HAS_FEATURE]->(f)
            `,
            {
              projectId: project.id,
              id: featureId,
              name: featureDefinition.name,
              description: featureDefinition.description
            }
          )
        );

        for (const skillId of featureDefinition.skills) {
          await session.executeWrite((tx) =>
            tx.run(
              `
              MATCH (f:Feature {id: $featureId})
              MATCH (s:Skill {id: $skillId})
              MERGE (f)-[:REQUIRES_SKILL]->(s)
              `,
              { featureId, skillId }
            )
          );
        }
      }
    }

    for (const employee of employees) {
      await session.executeWrite((tx) =>
        tx.run(
          `
          MATCH (team:Team {id: $teamId})
          MERGE (e:Employee {id: $id})
          SET e.name = $name,
              e.email = $email,
              e.role = $role,
              e.yearsExperience = $yearsExperience,
              e.availability = $availability
          MERGE (e)-[:MEMBER_OF]->(team)
          `,
          employee
        )
      );

      for (const entry of employee.skills) {
        await session.executeWrite((tx) =>
          tx.run(
            `
            MATCH (e:Employee {id: $employeeId})
            MATCH (s:Skill {id: $skillId})
            MERGE (e)-[r:HAS_SKILL]->(s)
            SET r.level = $level,
                r.yearsExperience = $yearsExperience
            `,
            { employeeId: employee.id, ...entry }
          )
        );
      }

      for (const entry of employee.projects) {
        await session.executeWrite((tx) =>
          tx.run(
            `
            MATCH (e:Employee {id: $employeeId})
            MATCH (p:Project {id: $projectId})
            MERGE (e)-[r:WORKED_ON]->(p)
            SET r.role = $role
            `,
            { employeeId: employee.id, ...entry }
          )
        );
      }
    }

    for (let index = 0; index < employees.length; index += 1) {
      const current = employees[index];
      const next = employees[(index + 1) % employees.length];
      const previous = employees[(index + employees.length - 1) % employees.length];
      const sharedCount = 1 + (index % 4);

      await session.executeWrite((tx) =>
        tx.run(
          `
          MATCH (a:Employee {id: $firstId})
          MATCH (b:Employee {id: $secondId})
          MERGE (a)-[r:WORKED_WITH]->(b)
          SET r.projectCount = $projectCount
          `,
          { firstId: current.id, secondId: next.id, projectCount: sharedCount }
        )
      );

      await session.executeWrite((tx) =>
        tx.run(
          `
          MATCH (a:Employee {id: $firstId})
          MATCH (b:Employee {id: $secondId})
          MERGE (a)-[r:WORKED_WITH]->(b)
          SET r.projectCount = $projectCount
          `,
          { firstId: current.id, secondId: previous.id, projectCount: sharedCount + 1 }
        )
      );
    }

    // Additional deterministic task graph linking tasks to projects and skills.
    for (const project of projects) {
      const generatedTasks = projectTasks[project.id] ?? [];
      for (let index = 0; index < generatedTasks.length; index += 1) {
        const taskDef = generatedTasks[index];
        const taskId = makeTaskId(project.id, taskDef.name, index);

        await session.executeWrite((tx) =>
          tx.run(
            `
            MATCH (p:Project {id: $projectId})
            MATCH (s:Skill {id: $skillId})
            MERGE (t:Task {id: $id})
            SET t.name = $name,
                t.description = $description,
                t.category = $category,
                t.performanceScore = $performanceScore
            MERGE (t)-[:PART_OF]->(p)
            MERGE (t)-[:RELATED_TO]->(s)
            `,
            {
              projectId: project.id,
              id: taskId,
              name: taskDef.name,
              description: taskDef.description,
              category: taskDef.category,
              skillId: taskDef.skillId,
              performanceScore: 70 + ((index + project.id.length) % 25)
            }
          )
        );
      }
    }

    // Link employees to the generated tasks using a deterministic project-to-task mapping.
    for (const employee of employees) {
      for (const projectMembership of employee.projects) {
        const taskDefinitions = projectTasks[projectMembership.projectId] ?? [];
        const selectedTasks = taskDefinitions.slice(0, 2);

        for (let taskIndex = 0; taskIndex < selectedTasks.length; taskIndex += 1) {
          const taskDefinition = selectedTasks[taskIndex];
          const taskId = makeTaskId(projectMembership.projectId, taskDefinition.name, taskIndex);
          const performanceScore = 72 + ((employee.id.length + taskIndex) % 20);

          // Keep the employee completion relationships aligned with the generated task nodes above.
          await session.executeWrite((tx) =>
            tx.run(
              `
              MATCH (e:Employee {id: $employeeId})
              MATCH (t:Task {id: $taskId})
              MERGE (e)-[r:COMPLETED]->(t)
              SET r.performanceScore = $performanceScore
              `,
              { employeeId: employee.id, taskId, performanceScore }
            )
          );
        }
      }
    }

    // Seed one draft project with requirements/features already attached.
    await session.executeWrite((tx) =>
      tx.run(
        `
        MATCH (p:Project {id: $id})
        SET p.name = $name,
            p.description = $description,
            p.status = $status,
            p.startDate = $startDate
        `,
        projects[7]
      )
    );
  } finally {
    await session.close();
    await driver.close();
  }

  // eslint-disable-next-line no-console
  console.log('Seed completed successfully.');
};

void main().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
