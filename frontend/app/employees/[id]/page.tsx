'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avatar, Box, Button, Chip, Stack, Typography } from '@mui/material';
import { api } from '@/lib/api';
import { EmployeeDetails } from '@/types/teamforge';
import { EmptyPane, ErrorPane, LoadingPane } from '@/components/StatePanes';
import { SectionCard } from '@/components/SectionCard';
import { SkillTagList } from '@/components/TagList';
import Grid from '@mui/material/GridLegacy';

export default function EmployeeDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [employee, setEmployee] = useState<EmployeeDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const data = await api.getEmployee(id);
        if (active) {
          setEmployee(data);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Failed to load employee');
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
  }, [id]);

  if (loading) {
    return <LoadingPane label="Loading employee profile..." />;
  }

  if (error) {
    return <ErrorPane message={error} onRetry={() => window.location.reload()} />;
  }

  if (!employee) {
    return <EmptyPane title="Employee not found" subtitle="The selected employee does not exist in the graph." />;
  }

  const currentProjects = employee.projects.filter((project) => project.status === 'In Progress' || project.status === 'Planned');
  const pastProjects = employee.projects.filter((project) => !['In Progress', 'Planned'].includes(project.status));

  return (
    <Stack spacing={3}>
      <SectionCard>
        <Stack spacing={2}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ width: 72, height: 72, bgcolor: 'secondary.main', color: '#08111e', fontSize: 28, fontWeight: 800 }}>
              {employee.name
                .split(' ')
                .map((part) => part[0])
                .slice(0, 2)
                .join('')}
            </Avatar>
            <Box>
              <Typography variant="overline" color="secondary.main" letterSpacing={3}>
                Employee profile
              </Typography>
              <Typography variant="h3">{employee.name}</Typography>
              <Typography color="text.secondary">
                {employee.role} | {employee.team?.name ?? 'Unassigned'} | {employee.yearsExperience} years experience
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Chip label={employee.email} />
            <Chip label={employee.availability ? 'Available now' : 'Limited availability'} color="secondary" />
          </Stack>
          <Button component={Link} href={`/employees/${employee.id}/edit`} variant="contained" sx={{ alignSelf: 'flex-start', borderRadius: 999 }}>
            Edit employee
          </Button>
        </Stack>
      </SectionCard>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={6}>
          <SectionCard>
            <Stack spacing={2}>
              <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                Skills
              </Typography>
              <SkillTagList items={employee.skills ?? []} />
            </Stack>
          </SectionCard>
        </Grid>
        <Grid item xs={12} lg={6}>
          <SectionCard>
            <Stack spacing={2}>
              <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                Current assigned projects
              </Typography>
              <Stack spacing={1.25}>
                {currentProjects.length ? currentProjects.map((project) => (
                  <Box
                    key={project.id}
                    sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(148, 169, 194, 0.12)' }}
                  >
                    <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          {project.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {project.role}
                        </Typography>
                      </Box>
                      <Chip label={project.status} color="secondary" size="small" />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {project.description}
                    </Typography>
                  </Box>
                )) : <Typography color="text.secondary">No current assignments.</Typography>}
              </Stack>
            </Stack>
          </SectionCard>
        </Grid>
        <Grid item xs={12} lg={6}>
          <SectionCard>
            <Stack spacing={2}>
              <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                Project history
              </Typography>
              <Stack spacing={1.25}>
                {pastProjects.length ? pastProjects.map((project) => (
                  <Box
                    key={project.id}
                    sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(148, 169, 194, 0.12)' }}
                  >
                    <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          {project.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {project.role}
                        </Typography>
                      </Box>
                      <Chip label={project.status} size="small" />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {project.description}
                    </Typography>
                  </Box>
                )) : <Typography color="text.secondary">No past projects available.</Typography>}
              </Stack>
            </Stack>
          </SectionCard>
        </Grid>
        <Grid item xs={12} lg={6}>
          <SectionCard>
            <Stack spacing={2}>
              <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                Completed tasks
              </Typography>
              <Stack spacing={1.25}>
                {employee.tasks.map((task) => (
                  <Box
                    key={task.id}
                    sx={{ p: 2, borderRadius: 3, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(148, 169, 194, 0.12)' }}
                  >
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      {task.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {task.description}
                    </Typography>
                    <Typography variant="caption" color="secondary.main">
                      Performance score {task.performanceScore}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Stack>
          </SectionCard>
        </Grid>
        <Grid item xs={12} lg={6}>
          <SectionCard>
            <Stack spacing={2}>
              <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                Collaboration network
              </Typography>
              <Stack spacing={1.25}>
                {employee.connections.length > 0 ? (
                  employee.connections.map((connection) => (
                    <Box
                      key={connection.employee.id}
                      sx={{
                        p: 2,
                        borderRadius: 3,
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(148, 169, 194, 0.12)'
                      }}
                    >
                      <Stack spacing={0.75}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          {connection.employee.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Shared project count: {connection.projectCount}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {connection.commonProjects.map((project) => project.name).join(', ')}
                        </Typography>
                      </Stack>
                    </Box>
                  ))
                ) : (
                  <EmptyPane title="No collaboration edges" subtitle="This employee has not been linked to direct coworkers yet." />
                )}
              </Stack>
            </Stack>
          </SectionCard>
        </Grid>
      </Grid>

      <Button component={Link} href="/employees" variant="text" sx={{ alignSelf: 'flex-start' }}>
        Back to employees
      </Button>
    </Stack>
  );
}
