'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { api } from '@/lib/api';
import { ProjectSummary } from '@/types/teamforge';
import { ErrorPane, LoadingPane, EmptyPane } from '@/components/StatePanes';
import { SectionCard } from '@/components/SectionCard';
import Grid from '@mui/material/GridLegacy';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const data = await api.listProjects();
        if (active) {
          setProjects(data);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Failed to load projects');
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
    return <LoadingPane label="Loading projects..." />;
  }

  if (error) {
    return <ErrorPane message={error} onRetry={() => window.location.reload()} />;
  }

  return (
    <Stack spacing={3}>
      <SectionCard>
        <Stack spacing={1}>
          <Typography variant="overline" color="secondary.main" letterSpacing={3}>
            Projects
          </Typography>
          <Typography variant="h3">Manage work and launch recommendations</Typography>
          <Typography color="text.secondary">
            Review project requirements and jump directly to the recommendation view.
          </Typography>
        </Stack>
      </SectionCard>

      {projects.length === 0 ? (
        <EmptyPane title="No projects yet" subtitle="Create the first project to begin generating teams." />
      ) : (
        <Grid container spacing={2.5}>
          {projects.map((project) => (
            <Grid item xs={12} md={6} xl={4} key={project.id}>
              <SectionCard>
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="h6">{project.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {project.description}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Chip label={project.status} color="secondary" size="small" />
                    <Chip label={`${project.requiredSkills.length} skills`} size="small" />
                    <Chip label={`${project.features.length} features`} size="small" variant="outlined" />
                  </Stack>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {project.requiredSkills.slice(0, 4).map((requirement) => (
                      <Chip key={requirement.skill.id} label={`${requirement.skill.name} | ${requirement.priority}`} size="small" />
                    ))}
                  </Stack>
                  <Stack spacing={1}>
                    {project.features.slice(0, 3).map((feature) => (
                      <Box key={feature.id} sx={{ p: 1.5, borderRadius: 2.5, background: 'rgba(255,255,255,0.03)' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {feature.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {feature.description}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Button component={Link} href={`/projects/${project.id}/edit`} variant="outlined" sx={{ borderRadius: 999 }}>
                      Edit
                    </Button>
                    <Button
                      component={Link}
                      href={`/recommendations/${project.id}`}
                      variant="contained"
                      sx={{ borderRadius: 999 }}
                    >
                      View recommendations
                    </Button>
                    <Button
                      variant="text"
                      color="error"
                      sx={{ borderRadius: 999 }}
                      disabled={deletingId === project.id}
                      onClick={async () => {
                        const confirmed = window.confirm(`Delete ${project.name}? This cannot be undone.`);
                        if (!confirmed) {
                          return;
                        }

                        try {
                          setDeletingId(project.id);
                          await api.deleteProject(project.id);
                          setProjects((current) => current.filter((item) => item.id !== project.id));
                        } catch (deleteError) {
                          setError(deleteError instanceof Error ? deleteError.message : 'Failed to delete project');
                        } finally {
                          setDeletingId(null);
                        }
                      }}
                    >
                      {deletingId === project.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </Stack>
                </Stack>
              </SectionCard>
            </Grid>
          ))}
        </Grid>
      )}
    </Stack>
  );
}
