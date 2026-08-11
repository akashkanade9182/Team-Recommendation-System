# TeamForge

TeamForge is a graph-based employee and project recommendation system.

It helps a company:

- store employee skills, project history, team membership, and task history in a graph database
- create new projects with required skills and features
- recommend the best employees for a project
- explain why each employee was selected
- inspect employee profiles, prior work, and collaboration connections

## Project Purpose

The main goal of TeamForge is to turn company knowledge into better staffing decisions.

Instead of manually searching through resumes or spreadsheets, the app uses graph relationships to answer questions like:

- Which employees match the skills needed for this project?
- Who has worked on similar projects before?
- Which employees have relevant task history?
- Which people collaborate well together?

This makes it easier to build a delivery team that has the right mix of skills and experience.

## How It Works

The system has two parts:

- `frontend/` provides the user interface in Next.js, React, TypeScript, and Material UI
- `backend/` provides the API in Node.js, Express, TypeScript, and CognoDB/Neo4j-compatible graph queries

The frontend talks to the backend API, and the backend reads and writes the graph database.

## Key Features

- browse all employees and projects
- view a full employee profile
- add and edit employees
- add skills and project history to employees
- create and edit projects
- define project requirements and features
- generate project team recommendations
- analyze skill coverage and collaboration links

## Why a Graph Database

This project works well as a graph because the most important data is relational:

- employees have skills
- employees worked on projects
- tasks belong to projects and map to skills
- projects require skills
- employees collaborate with each other

Graph queries make these relationships easier to model and explore than many traditional joins.

## Data Model

### Nodes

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

## Main API Areas

- employee list, details, create, and update
- project list, details, create, and update
- project recommendation endpoints
- collaboration analysis
- multi-hop graph traversal

## Seed Data

The backend includes a deterministic seed script that creates sample:

- employees
- skills
- teams
- projects
- tasks
- features

This gives the app realistic data for demos and local development.

## Local Setup

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

### Backend

```env
PORT=5000
COGNODB_URI=bolt://localhost:7687
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=change-me
FRONTEND_ORIGIN=http://localhost:3000
```

### Frontend

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
```

## Repository Layout

```text
frontend/  Next.js app, UI components, API client, shared types
backend/   Express API, services, repositories, database access
README.md  Project overview and setup
```

## Future Ideas

- graph visualization for employee and project relationships
- richer filters for employee search
- better team size and role balancing
- import/export tools for seed data
- timeline views for project history
