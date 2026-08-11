'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, Divider, Stack, Typography } from '@mui/material';
import { api } from '@/lib/api';
import { CollaborationPair, GraphTraversal, RecommendationResponse } from '@/types/teamforge';
import { ErrorPane, LoadingPane, EmptyPane } from '@/components/StatePanes';
import { SectionCard } from '@/components/SectionCard';
import { SkillTagList } from '@/components/TagList';
import Grid from '@mui/material/GridLegacy';

export default function RecommendationPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [recommendations, setRecommendations] = useState<RecommendationResponse | null>(null);
  const [traversal, setTraversal] = useState<GraphTraversal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [traversalWarning, setTraversalWarning] = useState<string | null>(null);
  const [assigningEmployeeId, setAssigningEmployeeId] = useState<string | null>(null);
  const [assignedEmployeeIds, setAssignedEmployeeIds] = useState<string[]>([]);
  const [assignmentNotice, setAssignmentNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        setTraversalWarning(null);

        const [recommendationResult, traversalResult] = await Promise.allSettled([
          api.getRecommendations(id),
          api.getGraphTraversal(id)
        ]);

        if (!active) {
          return;
        }

        if (recommendationResult.status === 'rejected') {
          throw recommendationResult.reason instanceof Error
            ? recommendationResult.reason
            : new Error('Failed to load recommendations');
        }

        setRecommendations(recommendationResult.value);

        if (traversalResult.status === 'fulfilled') {
          setTraversal(traversalResult.value);
        } else {
          setTraversal([]);
          setTraversalWarning(
            traversalResult.reason instanceof Error
              ? `Traversal evidence could not be loaded: ${traversalResult.reason.message}`
              : 'Traversal evidence could not be loaded.'
          );
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Failed to load recommendations');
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

  const assignEmployee = async (employeeId: string, role?: string) => {
    try {
      setAssigningEmployeeId(employeeId);
      setAssignmentNotice(null);
      const result = await api.assignEmployeeToProject(id, employeeId, role);
      setAssignedEmployeeIds((current) => (current.includes(employeeId) ? current : [...current, employeeId]));
      setRecommendations((current) =>
        current
          ? {
              ...current,
              recommendedTeam: current.recommendedTeam.map((member) =>
                member.employee.id === employeeId
                  ? {
                      ...member,
                      employee: {
                        ...member.employee,
                        availability: result.employeeAvailability
                      }
                    }
                  : member
              )
            }
          : current
      );
      setAssignmentNotice(`Assigned ${result.employeeId} to ${recommendations?.project.name ?? 'the project'}.`);
    } catch (assignError) {
      setError(assignError instanceof Error ? assignError.message : 'Failed to assign employee');
    } finally {
      setAssigningEmployeeId(null);
    }
  };

  if (loading) {
    return <LoadingPane label="Loading recommendation engine..." />;
  }

  if (error) {
    return <ErrorPane message={error} onRetry={() => window.location.reload()} />;
  }

  if (!recommendations) {
    return <EmptyPane title="No recommendation data" subtitle="Create or seed a project to see recommended teams." />;
  }

  return (
    <Stack spacing={3}>
      {assignmentNotice ? (
        <Alert severity="success" onClose={() => setAssignmentNotice(null)}>
          {assignmentNotice}
        </Alert>
      ) : null}

      <SectionCard>
        <Stack spacing={3}>
          <Stack spacing={1}>
            <Typography variant="overline" color="secondary.main" letterSpacing={3}>
              Recommendation hero
            </Typography>
            <Typography variant="h3">{recommendations.project.name}</Typography>
            <Typography color="text.secondary">{recommendations.project.description}</Typography>
          </Stack>
          <Grid container spacing={2.5}>
            <Grid item xs={12} md={4}>
              <Box sx={{ p: 2.5, borderRadius: 3, background: 'rgba(141, 220, 255, 0.08)', height: '100%' }}>
                <Typography variant="overline" color="secondary.main">
                  Skill coverage
                </Typography>
                <Typography variant="h2">{recommendations.skillCoverage}%</Typography>
                <Typography color="text.secondary">
                  {recommendations.coveredSkills.length} covered, {recommendations.missingSkills.length} missing
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={8}>
              <Stack spacing={1.5}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Covered skills
                </Typography>
                <SkillTagList items={recommendations.coveredSkills} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 1 }}>
                  Missing skills
                </Typography>
                {recommendations.missingSkills.length > 0 ? (
                  <Stack direction="row" flexWrap="wrap" gap={1}>
                    {recommendations.missingSkills.map((skill) => (
                      <Chip key={skill.id} label={skill.name} color="warning" variant="outlined" />
                    ))}
                  </Stack>
                ) : (
                  <Alert severity="success" sx={{ mt: 0.5 }}>
                    All required skills are covered by the selected team.
                  </Alert>
                )}
                {traversalWarning ? (
                  <Alert severity="warning" sx={{ mt: 0.5 }}>
                    {traversalWarning}
                  </Alert>
                ) : null}
              </Stack>
            </Grid>
          </Grid>
        </Stack>
      </SectionCard>

      <SectionCard>
        <Stack spacing={2.5}>
          <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
            Recommended team
          </Typography>
          <Stack spacing={2}>
            {recommendations.recommendedTeam.map((member) => (
              <Box
                key={member.employee.id}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: '1px solid rgba(148, 169, 194, 0.14)',
                  background: 'rgba(255,255,255,0.03)'
                }}
              >
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" gap={2} flexWrap="wrap">
                    <Box>
                      <Typography variant="h6">{member.employee.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {member.employee.role} | {member.employee.team?.name ?? 'Unassigned'}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip label={`${member.score}% match`} color="secondary" />
                      <Button
                        type="button"
                        variant="contained"
                        size="small"
                        onClick={() => void assignEmployee(member.employee.id, member.employee.role)}
                        disabled={assigningEmployeeId === member.employee.id || assignedEmployeeIds.includes(member.employee.id)}
                        sx={{ borderRadius: 999, minWidth: 132 }}
                      >
                        {assigningEmployeeId === member.employee.id ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : assignedEmployeeIds.includes(member.employee.id) ? (
                          'Assigned'
                        ) : (
                          'Assign to project'
                        )}
                      </Button>
                    </Stack>
                  </Stack>
                  <SkillTagList items={member.matchingSkills.map((entry) => entry.skill)} compact />
                  <Stack spacing={1}>
                    {member.reason.map((reason) => (
                      <Typography key={reason} variant="body2" color="text.secondary">
                        {reason}
                      </Typography>
                    ))}
                  </Stack>
                </Stack>
              </Box>
            ))}
          </Stack>
        </Stack>
      </SectionCard>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={7}>
          <SectionCard>
            <Stack spacing={2.5}>
              <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                Collaboration analysis
              </Typography>
              {recommendations.collaboration.length > 0 ? (
                <Stack spacing={1.5}>
                  {recommendations.collaboration.map((pair) => (
                    <Box
                      key={`${pair.source.id}-${pair.target.id}`}
                      sx={{
                        p: 2,
                        borderRadius: 3,
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(148, 169, 194, 0.12)'
                      }}
                    >
                      <Stack spacing={0.75}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          {pair.source.name} {' <-> '} {pair.target.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Shared projects: {pair.projectCount}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {pair.sharedProjects.map((project) => project.name).join(', ')}
                        </Typography>
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <EmptyPane
                  title="No collaboration overlap"
                  subtitle="The selected team has no direct shared-project links yet."
                />
              )}
            </Stack>
          </SectionCard>
        </Grid>
        <Grid item xs={12} lg={5}>
          <SectionCard>
            <Stack spacing={2.5}>
              <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                Multi-hop traversal
              </Typography>
              {traversal.length > 0 ? (
                <Stack spacing={1.5}>
                  {traversal.slice(0, 5).map((item) => (
                    <Box
                      key={`${item.employee.id}-${item.task.id}`}
                      sx={{
                        p: 2,
                        borderRadius: 3,
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(148, 169, 194, 0.12)'
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {item.employee.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        completed {item.task.name} related to {item.skill.name} on {item.project.name}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <EmptyPane title="No traversal data" subtitle="Seed the graph to show multi-hop evidence." />
              )}
            </Stack>
          </SectionCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
