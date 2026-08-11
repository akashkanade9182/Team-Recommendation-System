'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Box, Button, Stack, Typography } from '@mui/material';
import { BusinessCenterOutlined, GroupsOutlined, PsychologyOutlined, VerifiedOutlined } from '@mui/icons-material';
import { api } from '@/lib/api';
import { EmployeeSummary, ProjectSummary, Skill } from '@/types/teamforge';
import { MetricCard } from '@/components/MetricCard';
import { SectionCard } from '@/components/SectionCard';
import { EmptyPane, ErrorPane, LoadingPane } from '@/components/StatePanes';
import { SkillTagList } from '@/components/TagList';
import Grid from '@mui/material/GridLegacy';

export default function DashboardPage() {
  const [employees, setEmployees] = useState<EmployeeSummary[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const [employeeData, projectData] = await Promise.all([api.listEmployees(), api.listProjects()]);
        if (!active) {
          return;
        }
        setEmployees(employeeData);
        setProjects(projectData);
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Failed to load dashboard');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingPane label="Loading dashboard..." />;
  }

  if (error) {
    return <ErrorPane message={error} onRetry={() => window.location.reload()} />;
  }

  const topSkills = employees
    .flatMap((employee) => employee.skills ?? [])
    .reduce<Record<string, Skill & { count: number }>>((accumulator, skill) => {
      accumulator[skill.id] = accumulator[skill.id]
        ? { ...accumulator[skill.id], count: accumulator[skill.id].count + 1 }
        : { ...skill, count: 1 };
      return accumulator;
    }, {});

  const topSkillEntries = Object.values(topSkills)
    .sort((left, right) => right.count - left.count)
    .slice(0, 6);

  return (
    <Stack spacing={4}>
      <SectionCard>
        <Stack spacing={3}>
          <Stack spacing={1.5}>
            <Typography variant="overline" color="secondary.main" letterSpacing={3}>
              TeamForge
            </Typography>
            <Typography variant="h2">
              Find the right team for every project using the shape of your company graph.
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 840 }}>
              TeamForge connects employee skills, prior projects, task history, and collaboration networks to recommend
              a balanced team for new work.
            </Typography>
          </Stack>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <Button component={Link} href="/projects/new" variant="contained" size="large" sx={{ borderRadius: 999 }}>
              Start a project
            </Button>
            <Button component={Link} href="/projects" variant="outlined" size="large" sx={{ borderRadius: 999 }}>
              Explore projects
            </Button>
          </Stack>
        </Stack>
      </SectionCard>

      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            label="Employees"
            value={`${employees.length}`}
            detail="Internal talent ready for staffing"
            icon={<GroupsOutlined fontSize="small" />}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            label="Projects"
            value={`${projects.length}`}
            detail="Historical and in-flight initiatives"
            icon={<BusinessCenterOutlined fontSize="small" />}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            label="Skills surfaced"
            value={`${Object.keys(topSkills).length}`}
            detail="Derived from employee graph data"
            icon={<PsychologyOutlined fontSize="small" />}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            label="Recommendation engine"
            value="Live"
            detail="Deterministic graph scoring"
            icon={<VerifiedOutlined fontSize="small" />}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={7}>
          <SectionCard>
            <Stack spacing={2.5}>
              <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                Top skills
              </Typography>
              {topSkillEntries.length > 0 ? (
                <SkillTagList items={topSkillEntries.map(({ count, ...skill }) => skill)} />
              ) : (
                <EmptyPane title="No skill data yet" subtitle="Seed the backend to load employee skills." />
              )}
            </Stack>
          </SectionCard>
        </Grid>
        <Grid item xs={12} lg={5}>
          <SectionCard>
            <Stack spacing={2.5}>
              <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                Recent projects
              </Typography>
              <Stack spacing={1.5}>
                {projects.slice(0, 4).map((project) => (
                  <Box
                    key={project.id}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      border: '1px solid rgba(148, 169, 194, 0.14)',
                      background: 'rgba(255,255,255,0.02)'
                    }}
                  >
                    <Stack spacing={1}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {project.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {project.description}
                      </Typography>
                      <Typography variant="caption" color="secondary.main">
                        {project.status}
                      </Typography>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Stack>
          </SectionCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
