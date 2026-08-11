'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar, Box, Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import { api } from '@/lib/api';
import { EmployeeSummary } from '@/types/teamforge';
import { ErrorPane, LoadingPane, EmptyPane } from '@/components/StatePanes';
import { SectionCard } from '@/components/SectionCard';
import { SkillTagList } from '@/components/TagList';
import Grid from '@mui/material/GridLegacy';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const data = await api.listEmployees();
        if (active) {
          setEmployees(data);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Failed to load employees');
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
    return <LoadingPane label="Loading employees..." />;
  }

  if (error) {
    return <ErrorPane message={error} onRetry={() => window.location.reload()} />;
  }

  return (
    <Stack spacing={3}>
      <SectionCard>
        <Stack spacing={2}>
          <Stack spacing={1}>
            <Typography variant="overline" color="secondary.main" letterSpacing={3}>
              Employees
            </Typography>
            <Typography variant="h3">Browse the talent graph</Typography>
            <Typography color="text.secondary">
              Inspect individual skill profiles, past projects, and collaboration history.
            </Typography>
          </Stack>
          <Button component={Link} href="/employees/new" variant="contained" sx={{ alignSelf: 'flex-start', borderRadius: 999 }}>
            Add employee
          </Button>
        </Stack>
      </SectionCard>

      {employees.length === 0 ? (
        <EmptyPane title="No employees yet" subtitle="Seed the graph to populate the employee roster." />
      ) : (
        <Grid container spacing={2.5}>
          {employees.map((employee) => (
            <Grid item xs={12} md={6} xl={4} key={employee.id}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Stack spacing={2}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Avatar sx={{ bgcolor: 'secondary.main', color: '#08111e', fontWeight: 800 }}>
                        {employee.name
                          .split(' ')
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join('')}
                      </Avatar>
                      <Box>
                        <Typography variant="h6">{employee.name}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {employee.role}
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      <Chip label={employee.team?.name ?? 'Unassigned'} size="small" />
                      <Chip label={`${employee.yearsExperience} years`} size="small" color="secondary" />
                      <Chip label={employee.availability ? 'Available' : 'Busy'} size="small" variant="outlined" />
                    </Stack>

                    <Typography variant="body2" color="text.secondary">
                      {employee.email}
                    </Typography>

                    <SkillTagList items={employee.skills ?? []} compact />

                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      <Button component={Link} href={`/employees/${employee.id}`} variant="outlined" sx={{ borderRadius: 999 }}>
                        View details
                      </Button>
                      <Button component={Link} href={`/employees/${employee.id}/edit`} variant="contained" sx={{ borderRadius: 999 }}>
                        Edit
                      </Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Stack>
  );
}
