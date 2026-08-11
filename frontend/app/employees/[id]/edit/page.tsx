'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Alert, Stack, Typography } from '@mui/material';
import { api } from '@/lib/api';
import { SectionCard } from '@/components/SectionCard';
import { EmployeeForm, EmployeeFormValues } from '@/components/EmployeeForm';
import { EmployeeDetails, ProjectSummary } from '@/types/teamforge';
import { ErrorPane, LoadingPane } from '@/components/StatePanes';

export default function EditEmployeePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const [employee, setEmployee] = useState<EmployeeDetails | null>(null);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const [employeeData, projectData] = await Promise.all([api.getEmployee(id), api.listProjects()]);
        if (active) {
          setEmployee(employeeData);
          setProjects(projectData);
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
    return <LoadingPane label="Loading employee editor..." />;
  }

  if (error) {
    return <ErrorPane message={error} onRetry={() => window.location.reload()} />;
  }

  if (!employee) {
    return <Alert severity="warning">Employee not found.</Alert>;
  }

  return (
    <Stack spacing={3}>
      <SectionCard>
        <Stack spacing={1}>
          <Typography variant="overline" color="secondary.main" letterSpacing={3}>
            Edit employee
          </Typography>
          <Typography variant="h3">{employee.name}</Typography>
          <Typography color="text.secondary">
            Update the profile, skills, and project history for this employee.
          </Typography>
        </Stack>
      </SectionCard>

      <EmployeeForm
        mode="edit"
        projects={projects}
        initialValues={{
          name: employee.name,
          email: employee.email,
          role: employee.role,
          yearsExperience: employee.yearsExperience,
          availability: employee.availability,
          skills: employee.skills?.map((skill) => ({
            skillId: skill.id,
            level: skill.level,
            yearsExperience: skill.yearsExperience
          })) ?? [],
          projects: employee.projects.map((project) => ({
            projectId: project.id,
            role: project.role
          }))
        }}
        submitting={submitting}
        onSubmit={async (payload: EmployeeFormValues) => {
          try {
            setSubmitting(true);
            setError(null);
            const updated = await api.updateEmployee(id, {
              name: payload.name,
              email: payload.email,
              role: payload.role,
              yearsExperience: payload.yearsExperience,
              availability: payload.availability,
              skills: payload.skills,
              projects: payload.projects
            });
            router.push(`/employees/${updated.id}`);
          } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : 'Failed to save employee');
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </Stack>
  );
}
