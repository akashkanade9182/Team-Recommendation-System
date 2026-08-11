'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Alert, Stack, Typography } from '@mui/material';
import { api } from '@/lib/api';
import { ProjectForm, ProjectFormValues } from '@/components/ProjectForm';
import { SectionCard } from '@/components/SectionCard';
import { RecommendationResponse, ProjectSummary } from '@/types/teamforge';
import { EmptyPane, ErrorPane, LoadingPane } from '@/components/StatePanes';

const toFormValues = (project: ProjectSummary): ProjectFormValues => ({
  name: project.name,
  description: project.description,
  status: project.status,
  startDate: project.startDate ?? '',
  requirements: project.requiredSkills.map((entry) => ({
    skillId: entry.skill.id,
    priority: entry.priority
  })),
  features: project.features.map((feature) => ({
    id: feature.id,
    name: feature.name,
    description: feature.description,
    requiredSkillIds: feature.requiredSkills.map((skill) => skill.id)
  }))
});

export default function EditProjectPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;
  const [project, setProject] = useState<ProjectSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState<RecommendationResponse | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const data = await api.getProject(id);
        if (active) {
          setProject(data);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Failed to load project');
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
    return <LoadingPane label="Loading project..." />;
  }

  if (error) {
    return <ErrorPane message={error} onRetry={() => window.location.reload()} />;
  }

  if (!project) {
    return <EmptyPane title="Project not found" subtitle="The project may have been deleted or the URL is invalid." />;
  }

  return (
    <Stack spacing={3}>
      <SectionCard>
        <Stack spacing={1}>
          <Typography variant="overline" color="secondary.main" letterSpacing={3}>
            Edit project
          </Typography>
          <Typography variant="h3">{project.name}</Typography>
          <Typography color="text.secondary">
            Add new skills or features, preview the updated team match, and save the changes back to the graph.
          </Typography>
        </Stack>
      </SectionCard>

      <ProjectForm
        mode="edit"
        initialValues={toFormValues(project)}
        submitting={submitting}
        preview={preview}
        previewLoading={previewLoading}
        previewError={previewError}
        onPreview={async (payload: ProjectFormValues) => {
          try {
            setPreviewLoading(true);
            setPreviewError(null);
            const response = await api.previewProjectMatch({
              name: payload.name,
              description: payload.description,
              requirements: payload.requirements,
              features: payload.features
            });
            setPreview(response);
          } catch (previewErr) {
            setPreviewError(previewErr instanceof Error ? previewErr.message : 'Failed to preview match');
          } finally {
            setPreviewLoading(false);
          }
        }}
        onSubmit={async (payload) => {
          try {
            setSubmitting(true);
            setError(null);
            await api.updateProject(id, {
              name: payload.name,
              description: payload.description,
              status: payload.status,
              startDate: payload.startDate
            });

            await api.updateProjectRequirements(id, {
              requirements: payload.requirements,
              features: payload.features
            });

            router.push(`/recommendations/${id}`);
          } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : 'Failed to update project');
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </Stack>
  );
}

