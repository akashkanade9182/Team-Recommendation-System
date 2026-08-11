'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Alert, Stack, Typography } from '@mui/material';
import { api } from '@/lib/api';
import { SectionCard } from '@/components/SectionCard';
import { EmployeeForm, EmployeeFormValues } from '@/components/EmployeeForm';
import { LoadingPane } from '@/components/StatePanes';
import { ProjectSummary } from '@/types/teamforge';

export default function NewEmployeePage() {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
          setError(loadError instanceof Error ? loadError.message : 'Failed to load project options');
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
    return <LoadingPane label="Loading employee editor..." />;
  }

  return (
    <Stack spacing={3}>
      <SectionCard>
        <Stack spacing={1}>
          <Typography variant="overline" color="secondary.main" letterSpacing={3}>
            Create employee
          </Typography>
          <Typography variant="h3">Add a new employee profile</Typography>
          <Typography color="text.secondary">
            Capture the person’s role, experience, skills, and project history so the recommendation graph can use it immediately.
          </Typography>
        </Stack>
      </SectionCard>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <EmployeeForm
        mode="create"
        projects={projects}
        submitting={submitting}
        onSubmit={async (payload: EmployeeFormValues) => {
          try {
            setSubmitting(true);
            setError(null);
            const employee = await api.createEmployee({
              name: payload.name,
              email: payload.email,
              role: payload.role,
              yearsExperience: payload.yearsExperience,
              availability: payload.availability,
              skills: payload.skills,
              projects: payload.projects
            });
            router.push(`/employees/${employee.id}`);
          } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : 'Failed to create employee');
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </Stack>
  );
}
