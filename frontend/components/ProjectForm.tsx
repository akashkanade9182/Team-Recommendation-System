'use client';

import { AddCircleOutline, DeleteOutline, VisibilityOutlined } from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { skillCatalog } from '@/lib/constants';
import Grid from '@mui/material/GridLegacy';
import { api } from '@/lib/api';
import { EmployeeDetails, RecommendationResponse } from '@/types/teamforge';
import { SkillTagList } from '@/components/TagList';

export type ProjectFormValues = {
  name: string;
  description: string;
  status: string;
  startDate?: string;
  requirements: RequirementRow[];
  features: FeatureRow[];
};

type RequirementRow = {
  skillId: string;
  priority: 'High' | 'Medium' | 'Low';
};

type FeatureRow = {
  id: string;
  name: string;
  description: string;
  requiredSkillIds: string[];
};

const makeDefaultFeature = (): FeatureRow => ({
  id: `feature-auth-${Date.now()}`,
  name: 'Authentication',
  description: 'Customer sign-in and secure sessions.',
  requiredSkillIds: ['skill-node', 'skill-rest', 'skill-typescript']
});

const defaultCreateValues: ProjectFormValues = {
  name: 'E-Commerce Platform',
  description: 'New commerce platform with customer, payment, and admin workflows.',
  status: 'Draft',
  startDate: '',
  requirements: [
    { skillId: 'skill-react', priority: 'High' },
    { skillId: 'skill-typescript', priority: 'High' },
    { skillId: 'skill-node', priority: 'High' }
  ],
  features: [makeDefaultFeature()]
};

export const ProjectForm = ({
  mode,
  initialValues,
  onSubmit,
  onPreview,
  submitting,
  preview,
  previewLoading,
  previewError
}: {
  mode: 'create' | 'edit';
  initialValues?: Partial<ProjectFormValues>;
  onSubmit: (payload: ProjectFormValues) => Promise<void>;
  onPreview?: (payload: ProjectFormValues) => Promise<void>;
  submitting: boolean;
  preview?: RecommendationResponse | null;
  previewLoading?: boolean;
  previewError?: string | null;
}) => {
  const defaults = useMemo<ProjectFormValues>(() => {
    return {
      name: initialValues?.name ?? defaultCreateValues.name,
      description: initialValues?.description ?? defaultCreateValues.description,
      status: initialValues?.status ?? defaultCreateValues.status,
      startDate: initialValues?.startDate ?? defaultCreateValues.startDate,
      requirements: initialValues?.requirements?.length
        ? initialValues.requirements
        : defaultCreateValues.requirements,
      features: initialValues?.features?.length ? initialValues.features : defaultCreateValues.features
    };
  }, [initialValues]);

  const [name, setName] = useState(defaults.name);
  const [description, setDescription] = useState(defaults.description);
  const [status, setStatus] = useState(defaults.status);
  const [startDate, setStartDate] = useState(defaults.startDate ?? '');
  const [requirements, setRequirements] = useState<RequirementRow[]>(defaults.requirements);
  const [features, setFeatures] = useState<FeatureRow[]>(defaults.features);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeDetails | null>(null);
  const [employeeDialogOpen, setEmployeeDialogOpen] = useState(false);
  const [employeeLoading, setEmployeeLoading] = useState(false);
  const [employeeError, setEmployeeError] = useState<string | null>(null);
  const currentProjects =
    selectedEmployee?.projects.filter((project) => project.status === 'In Progress' || project.status === 'Planned') ?? [];
  const pastProjects =
    selectedEmployee?.projects.filter((project) => !['In Progress', 'Planned'].includes(project.status)) ?? [];

  useEffect(() => {
    setName(defaults.name);
    setDescription(defaults.description);
    setStatus(defaults.status);
    setStartDate(defaults.startDate ?? '');
    setRequirements(defaults.requirements);
    setFeatures(defaults.features);
  }, [defaults]);

  const payload: ProjectFormValues = {
    name,
    description,
    status,
    startDate: startDate || undefined,
    requirements,
    features
  };

  const updateRequirement = (index: number, patch: Partial<RequirementRow>) => {
    setRequirements((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  };

  const updateFeature = (index: number, patch: Partial<FeatureRow>) => {
    setFeatures((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  };

  const toggleFeatureSkill = (featureIndex: number, skillId: string) => {
    setFeatures((current) =>
      current.map((feature, index) => {
        if (index !== featureIndex) {
          return feature;
        }

        const requiredSkillIds = feature.requiredSkillIds.includes(skillId)
          ? feature.requiredSkillIds.filter((entry) => entry !== skillId)
          : [...feature.requiredSkillIds, skillId];

        return { ...feature, requiredSkillIds };
      })
    );
  };

  const openEmployeeDialog = async (employeeId: string) => {
    setSelectedEmployeeId(employeeId);
    setEmployeeDialogOpen(true);
    setEmployeeLoading(true);
    setEmployeeError(null);

    try {
      const details = await api.getEmployee(employeeId);
      setSelectedEmployee(details);
    } catch (error) {
      setSelectedEmployee(null);
      setEmployeeError(error instanceof Error ? error.message : 'Failed to load employee details');
    } finally {
      setEmployeeLoading(false);
    }
  };

  const closeEmployeeDialog = () => {
    setEmployeeDialogOpen(false);
    setSelectedEmployeeId(null);
    setSelectedEmployee(null);
    setEmployeeError(null);
    setEmployeeLoading(false);
  };

  return (
    <Box
      component="form"
      onSubmit={async (event) => {
        event.preventDefault();
        await onSubmit(payload);
      }}
    >
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <Stack spacing={3}>
              <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                Project details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField fullWidth label="Project name" value={name} onChange={(event) => setName(event.target.value)} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select label="Status" value={status} onChange={(event) => setStatus(event.target.value as string)}>
                      {['Draft', 'Planned', 'In Progress'].map((item) => (
                        <MenuItem key={item} value={item}>
                          {item}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={4}
                    label="Description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Start date"
                    type="date"
                    value={startDate}
                    onChange={(event) => setStartDate(event.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Stack spacing={2.5}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
                <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                  Required skills
                </Typography>
                <Button
                  type="button"
                  startIcon={<AddCircleOutline />}
                  onClick={() => setRequirements((current) => [...current, { skillId: 'skill-react', priority: 'Medium' }])}
                >
                  Add skill
                </Button>
              </Stack>
              <Stack spacing={2}>
                {requirements.map((item, index) => (
                  <Grid container spacing={2} alignItems="center" key={`requirement-${index}`}>
                    <Grid item xs={12} md={7}>
                      <FormControl fullWidth>
                        <InputLabel>Skill</InputLabel>
                        <Select
                          label="Skill"
                          value={item.skillId}
                          onChange={(event) => updateRequirement(index, { skillId: event.target.value as string })}
                        >
                          {skillCatalog.map((skill) => (
                            <MenuItem key={skill.id} value={skill.id}>
                              {skill.name} - {skill.category}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth>
                        <InputLabel>Priority</InputLabel>
                        <Select
                          label="Priority"
                          value={item.priority}
                          onChange={(event) =>
                            updateRequirement(index, { priority: event.target.value as RequirementRow['priority'] })
                          }
                        >
                          {['High', 'Medium', 'Low'].map((priority) => (
                            <MenuItem key={priority} value={priority}>
                              {priority}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={2}>
                      <IconButton
                        type="button"
                        color="inherit"
                        onClick={() => setRequirements((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                        aria-label="Remove requirement"
                      >
                        <DeleteOutline />
                      </IconButton>
                    </Grid>
                  </Grid>
                ))}
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Stack spacing={2.5}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
                <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                  Required features
                </Typography>
                <Button
                  type="button"
                  startIcon={<AddCircleOutline />}
                  onClick={() =>
                    setFeatures((current) => [
                      ...current,
                      {
                        id: `feature-${current.length + 1}-${Date.now()}`,
                        name: 'New feature',
                        description: '',
                        requiredSkillIds: []
                      }
                    ])
                  }
                >
                  Add feature
                </Button>
              </Stack>
              <Stack spacing={2}>
                {features.map((feature, index) => (
                  <Box key={feature.id}>
                    <Stack spacing={2}>
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={4}>
                          <TextField
                            fullWidth
                            label="Feature name"
                            value={feature.name}
                            onChange={(event) => updateFeature(index, { name: event.target.value })}
                          />
                        </Grid>
                        <Grid item xs={12} md={7}>
                          <TextField
                            fullWidth
                            label="Feature description"
                            value={feature.description}
                            onChange={(event) => updateFeature(index, { description: event.target.value })}
                          />
                        </Grid>
                        <Grid item xs={12} md={1}>
                          <IconButton
                            type="button"
                            color="inherit"
                            onClick={() => setFeatures((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                            aria-label="Remove feature"
                          >
                            <DeleteOutline />
                          </IconButton>
                        </Grid>
                      </Grid>
                      <Stack direction="row" flexWrap="wrap" gap={1}>
                        {skillCatalog.map((skill) => {
                          const selected = feature.requiredSkillIds.includes(skill.id);
                          return (
                            <Button
                              type="button"
                              key={skill.id}
                              size="small"
                              variant={selected ? 'contained' : 'outlined'}
                              color={selected ? 'secondary' : 'inherit'}
                              onClick={() => toggleFeatureSkill(index, skill.id)}
                              sx={{ borderRadius: 999, textTransform: 'none' }}
                            >
                              {skill.name}
                            </Button>
                          );
                        })}
                      </Stack>
                      {index < features.length - 1 ? <Divider sx={{ opacity: 0.16 }} /> : null}
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {onPreview ? (
          <Card>
            <CardContent>
              <Stack spacing={2.5}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
                  <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                    Match preview
                  </Typography>
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={async () => onPreview(payload)}
                    disabled={previewLoading}
                    sx={{ borderRadius: 999 }}
                  >
                    {previewLoading ? 'Previewing...' : 'Preview team match'}
                  </Button>
                </Stack>

                {previewError ? <Alert severity="error">{previewError}</Alert> : null}

                {preview ? (
                  <Stack spacing={2}>
                    <Alert severity={preview.skillCoverage >= 80 ? 'success' : 'warning'}>
                      Skill coverage: {preview.skillCoverage}% for {preview.project.name}
                    </Alert>
                    <SkillTagList items={preview.coveredSkills} />
                    <Stack spacing={1.5}>
                      {preview.recommendedTeam.slice(0, 3).map((member) => (
                        <Box
                          key={member.employee.id}
                          sx={{
                            p: 2,
                            borderRadius: 3,
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(148, 169, 194, 0.12)'
                          }}
                        >
                          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
                            <Box>
                              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                {member.employee.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {member.employee.role} | {member.score}% match
                              </Typography>
                            </Box>
                            <Tooltip title="View details">
                              <IconButton
                                type="button"
                                size="small"
                                aria-label={`View details for ${member.employee.name}`}
                                onClick={() => openEmployeeDialog(member.employee.id)}
                                sx={{ mt: -0.5, color: 'text.secondary' }}
                              >
                                <VisibilityOutlined fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </Box>
                      ))}
                    </Stack>
                  </Stack>
                ) : (
                  <Typography color="text.secondary">
                    Preview the team match before saving to see how the selected skills and features affect the score.
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        ) : null}

        <Dialog open={employeeDialogOpen} onClose={closeEmployeeDialog} fullWidth maxWidth="md">
          <DialogTitle>
            <Stack spacing={0.5}>
              <Typography variant="h6" sx={{ fontFamily: 'var(--font-display)' }}>
                Employee details
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedEmployeeId ? `Employee ID: ${selectedEmployeeId}` : 'View full profile and work history'}
              </Typography>
            </Stack>
          </DialogTitle>
          <DialogContent dividers>
            {employeeLoading ? (
              <Typography color="text.secondary">Loading employee details...</Typography>
            ) : employeeError ? (
              <Alert severity="error">{employeeError}</Alert>
            ) : selectedEmployee ? (
              <Stack spacing={3}>
                <Stack spacing={1}>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {selectedEmployee.name}
                  </Typography>
                  <Typography color="text.secondary">
                    {selectedEmployee.role}
                    {selectedEmployee.team ? ` • ${selectedEmployee.team.name}` : ''}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedEmployee.email}
                  </Typography>
                </Stack>

                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent>
                        <Typography variant="overline" color="text.secondary">
                          Availability
                        </Typography>
                        <Typography variant="h6">{selectedEmployee.availability ? 'Available' : 'Assigned'}</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent>
                        <Typography variant="overline" color="text.secondary">
                          Experience
                        </Typography>
                        <Typography variant="h6">{selectedEmployee.yearsExperience} years</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent>
                        <Typography variant="overline" color="text.secondary">
                          Team
                        </Typography>
                        <Typography variant="h6">{selectedEmployee.team?.name ?? 'Unassigned'}</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>

                <Stack spacing={1.5}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Skills
                  </Typography>
                  {selectedEmployee.skills?.length ? (
                    <SkillTagList items={selectedEmployee.skills} />
                  ) : (
                    <Typography color="text.secondary">No skills recorded.</Typography>
                  )}
                </Stack>

                <Divider />

                <Stack spacing={1.5}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Current assigned projects
                  </Typography>
                  {currentProjects.length ? (
                    <Stack spacing={1.25}>
                      {currentProjects.map((project) => (
                        <Box
                          key={project.id}
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(148, 169, 194, 0.12)'
                          }}
                        >
                          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                {project.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {project.role}
                              </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ px: 1, py: 0.5, borderRadius: 999, bgcolor: 'rgba(108, 92, 231, 0.18)' }}>
                              {project.status}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            {project.description}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Typography color="text.secondary">No current assignments.</Typography>
                  )}
                </Stack>

                <Stack spacing={1.5}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Project history
                  </Typography>
                  {pastProjects.length ? (
                    <Stack spacing={1.25}>
                      {pastProjects.map((project) => (
                        <Box
                          key={project.id}
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(148, 169, 194, 0.12)'
                          }}
                        >
                          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                {project.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {project.role}
                              </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ px: 1, py: 0.5, borderRadius: 999, bgcolor: 'rgba(148, 169, 194, 0.12)' }}>
                              {project.status}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            {project.description}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Typography color="text.secondary">No past projects available.</Typography>
                  )}
                </Stack>

                <Stack spacing={1.5}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Recent tasks
                  </Typography>
                  {selectedEmployee.tasks.length ? (
                    <Stack spacing={1.25}>
                      {selectedEmployee.tasks.map((task) => (
                        <Box
                          key={task.id}
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(148, 169, 194, 0.12)'
                          }}
                        >
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {task.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Performance score: {task.performanceScore}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {task.description}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Typography color="text.secondary">No task history available.</Typography>
                  )}
                </Stack>

                <Stack spacing={1.5}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Connections
                  </Typography>
                  {selectedEmployee.connections.length ? (
                    <Stack spacing={1.25}>
                      {selectedEmployee.connections.map((connection) => (
                        <Box
                          key={connection.employee.id}
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(148, 169, 194, 0.12)'
                          }}
                        >
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {connection.employee.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {connection.employee.role} • {connection.projectCount} shared projects
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Common projects: {connection.commonProjects.map((project) => project.name).join(', ')}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Typography color="text.secondary">No collaboration history available.</Typography>
                  )}
                </Stack>
              </Stack>
            ) : (
              <Typography color="text.secondary">No employee selected.</Typography>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={closeEmployeeDialog}>Close</Button>
          </DialogActions>
        </Dialog>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="submit" variant="contained" size="large" disabled={submitting} sx={{ px: 4, borderRadius: 999 }}>
            {submitting ? (mode === 'edit' ? 'Saving changes...' : 'Creating project...') : mode === 'edit' ? 'Save changes' : 'Create project'}
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};
