'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alert, Stack, Typography } from '@mui/material';
import { api } from '@/lib/api';
import { ProjectForm, ProjectFormValues } from '@/components/ProjectForm';
import { SectionCard } from '@/components/SectionCard';
import { RecommendationResponse } from '@/types/teamforge';

export default function NewProjectPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState<RecommendationResponse | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  return (
    <Stack spacing={3}>
      <SectionCard>
        <Stack spacing={1}>
          <Typography variant="overline" color="secondary.main" letterSpacing={3}>
            Create project
          </Typography>
          <Typography variant="h3">Define a project and generate a team</Typography>
          <Typography color="text.secondary">
            Enter project requirements and features, then send them through the recommendation engine.
          </Typography>
        </Stack>
      </SectionCard>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <ProjectForm
        mode="create"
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
          } catch (submitError) {
            setPreviewError(submitError instanceof Error ? submitError.message : 'Failed to preview match');
          } finally {
            setPreviewLoading(false);
          }
        }}
        onSubmit={async (payload) => {
          try {
            setSubmitting(true);
            setError(null);
            const project = await api.createProject({
              name: payload.name,
              description: payload.description,
              status: payload.status,
              startDate: payload.startDate
            });

            await api.updateProjectRequirements(project.id, {
              requirements: payload.requirements,
              features: payload.features
            });

            router.push(`/recommendations/${project.id}`);
          } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : 'Failed to create project');
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </Stack>
  );
}
