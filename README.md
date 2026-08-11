# TeamForge

TeamForge is a graph-based project team recommendation system built as a single GitHub repository with two isolated applications:

- `frontend/` - Next.js, React, TypeScript, Material UI
- `backend/` - Node.js, Express, TypeScript, official `neo4j-driver`, CognoDB

The root stays intentionally minimal and only contains shared repository files such as this `README.md` and `.gitignore`.

## 1. Project Overview

TeamForge helps a company create a new project, describe the required skills and features, and recommend the best internal employees to form a delivery team.

The recommendation engine considers:

- employee skill matches
- prior projects
- completed tasks and feature experience
- collaboration history
- coverage of the full project skill set

## 2. Problem Statement

Given a new project, the system should identify the best team members from an internal talent graph and explain why each person was recommended.

## 3. Why a Graph Database?

CognoDB is the primary data layer because this problem is relationship-heavy:

- employee-to-skill relationships
- project-to-skill requirements
- task and feature history
- direct and indirect collaboration networks
- multi-hop traversal for expertise discovery

Those patterns are awkward and expensive to model as many joins in a relational database, but natural in a graph.

## 4. Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Material UI

### Backend

- Node.js
- Express
- TypeScript
- official `neo4j-driver`
- CognoDB over Bolt/openCypher

## 5. Architecture

```text
frontend/   -> UI, forms, recommendation views, API integration
backend/    -> controllers -> services -> repositories -> CognoDB
root        -> repo-level files only
```

## 6. Graph Data Model

### Node labels

- `Employee`
- `Skill`
- `Project`
- `Task`
- `Feature`
- `Team`

### Relationships

- `(Employee)-[:HAS_SKILL { level, yearsExperience }]->(Skill)`
- `(Employee)-[:WORKED_ON { role }]->(Project)`
- `(Employee)-[:COMPLETED { performanceScore }]->(Task)`
- `(Task)-[:PART_OF]->(Project)`
- `(Task)-[:RELATED_TO]->(Skill)`
- `(Project)-[:REQUIRES_SKILL { priority }]->(Skill)`
- `(Project)-[:HAS_FEATURE]->(Feature)`
- `(Feature)-[:REQUIRES_SKILL]->(Skill)`
- `(Employee)-[:WORKED_WITH { projectCount }]->(Employee)`
- `(Employee)-[:MEMBER_OF]->(Team)`

### Mermaid diagram

```mermaid
graph LR
  E[Employee] -->|HAS_SKILL| S[Skill]
  E -->|WORKED_ON| P[Project]
  E -->|COMPLETED| T[Task]
  T -->|PART_OF| P
  T -->|RELATED_TO| S
  P -->|REQUIRES_SKILL| S
  P -->|HAS_FEATURE| F[Feature]
  F -->|REQUIRES_SKILL| S
  E -->|WORKED_WITH| E2[Employee]
  E -->|MEMBER_OF| TM[Team]
```

## 7. Main Graph Queries

The backend implements parameterized Cypher for:

- employee lookup and connections
- project lookup and creation
- project requirement updates
- recommendation candidate scoring
- collaboration analysis
- multi-hop traversal from project requirements to employee task history

## 8. Multi-hop Traversal

TeamForge exposes a traversal that walks at least two hops:

- `Project -> REQUIRES_SKILL -> Skill -> RELATED_TO -> Task -> COMPLETED -> Employee`

This is used to surface evidence that a person has worked on tasks tied to the same skills a new project needs.

## 9. Project Structure

```text
.
├── README.md
├── .gitignore
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── theme/
│   ├── types/
│   ├── package.json
│   └── tsconfig.json
└── backend/
    ├── src/
    │   ├── config/
    │   ├── controllers/
    │   ├── middleware/
    │   ├── repositories/
    │   ├── routes/
    │   ├── services/
    │   ├── types/
    │   └── utils/
    ├── scripts/
    ├── package.json
    └── tsconfig.json
```

## 10. Setup

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm run dev
```

## 11. CognoDB Setup

Create a CognoDB instance and set the Bolt connection details in `backend/.env`.

Example:

```env
COGNODB_URI=bolt://localhost:7687
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=change-me
```

## 12. Environment Variables

### Backend

`backend/.env.example`

```env
PORT=5000
COGNODB_URI=bolt://localhost:7687
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=change-me
FRONTEND_ORIGIN=http://localhost:3000
```

### Frontend

`frontend/.env.example`

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
```

## 13. Seed Data

The deterministic seed script creates:

- 25 employees
- 20 skills
- 8 previous projects
- 35+ tasks
- 15 features
- 4 teams

Run it from the backend package:

```bash
cd backend
npm run seed
```

The script clears the demo graph first, then recreates the full sample company graph in a repeatable way.

## 14. Running Backend

```bash
cd backend
npm run dev
```

The API is available at:

- `GET /api/health`
- `GET /api/employees`
- `GET /api/projects`
- `GET /api/projects/:id/recommendations`

## 15. Running Frontend

```bash
cd frontend
npm run dev
```

The frontend expects the backend to be available at the URL in `NEXT_PUBLIC_API_BASE_URL`.

## 16. Screenshots

Add screenshots here after running the app locally.

## 17. Demo Link

Add the deployed demo URL here when available.

## 18. Future Improvements

- add a small graph visualization page
- support more nuanced team sizing rules
- add import/export for seed graphs
- add richer filtering on employees and projects
- surface timeline views for project history

