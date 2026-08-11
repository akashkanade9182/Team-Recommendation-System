'use client';

import { AddCircleOutline, DeleteOutline } from '@mui/icons-material';
import {
  Box,
  Button,
  Card,
  CardContent,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import Grid from '@mui/material/GridLegacy';
import { skillCatalog } from '@/lib/constants';
import { ProjectSummary } from '@/types/teamforge';

export type EmployeeFormValues = {
  name: string;
  email: string;
  role: string;
  yearsExperience: number;
  availability: boolean;
  skills: EmployeeSkillRow[];
  projects: EmployeeProjectRow[];
};

type EmployeeSkillRow = {
  skillId: string;
  level: number;
  yearsExperience: number;
};

type EmployeeProjectRow = {
  projectId: string;
  role: string;
};

const defaultCreateValues: EmployeeFormValues = {
  name: '',
  email: '',
  role: '',
  yearsExperience: 3,
  availability: true,
  skills: [],
  projects: []
};

const makeSkillRow = (): EmployeeSkillRow => ({
  skillId: '',
  level: 3,
  yearsExperience: 1
});

const makeProjectRow = (): EmployeeProjectRow => ({
  projectId: '',
  role: 'Contributor'
});

export const EmployeeForm = ({
  mode,
  projects,
  initialValues,
  submitting,
  onSubmit
}: {
  mode: 'create' | 'edit';
  projects: ProjectSummary[];
  initialValues?: Partial<EmployeeFormValues>;
  submitting: boolean;
  onSubmit: (payload: EmployeeFormValues) => Promise<void>;
}) => {
  const defaults = useMemo<EmployeeFormValues>(() => {
    return {
      name: initialValues?.name ?? defaultCreateValues.name,
      email: initialValues?.email ?? defaultCreateValues.email,
      role: initialValues?.role ?? defaultCreateValues.role,
      yearsExperience: initialValues?.yearsExperience ?? defaultCreateValues.yearsExperience,
      availability: initialValues?.availability ?? defaultCreateValues.availability,
      skills: initialValues?.skills ?? defaultCreateValues.skills,
      projects: initialValues?.projects ?? defaultCreateValues.projects
    };
  }, [initialValues]);

  const [name, setName] = useState(defaults.name);
  const [email, setEmail] = useState(defaults.email);
  const [role, setRole] = useState(defaults.role);
  const [yearsExperience, setYearsExperience] = useState<number>(defaults.yearsExperience);
  const [availability, setAvailability] = useState(defaults.availability);
  const [skills, setSkills] = useState<EmployeeSkillRow[]>(defaults.skills);
  const [employeeProjects, setEmployeeProjects] = useState<EmployeeProjectRow[]>(defaults.projects);

  useEffect(() => {
    setName(defaults.name);
    setEmail(defaults.email);
    setRole(defaults.role);
    setYearsExperience(defaults.yearsExperience);
    setAvailability(defaults.availability);
    setSkills(defaults.skills);
    setEmployeeProjects(defaults.projects);
  }, [defaults]);

  const payload: EmployeeFormValues = {
    name,
    email,
    role,
    yearsExperience,
    availability,
    skills,
    projects: employeeProjects
  };

  const updateSkill = (index: number, patch: Partial<EmployeeSkillRow>) => {
    setSkills((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  };

  const updateProject = (index: number, patch: Partial<EmployeeProjectRow>) => {
    setEmployeeProjects((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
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
                Employee details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField fullWidth label="Full name" value={name} onChange={(event) => setName(event.target.value)} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField fullWidth label="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField fullWidth label="Role" value={role} onChange={(event) => setRole(event.target.value)} />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Years experience"
                    type="number"
                    value={yearsExperience}
                    onChange={(event) => setYearsExperience(Number(event.target.value))}
                    inputProps={{ min: 0, max: 50 }}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={availability}
                        onChange={(event) => setAvailability(event.target.checked)}
                        color="secondary"
                      />
                    }
                    label={availability ? 'Available' : 'Busy'}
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
                  Skills
                </Typography>
                <Button type="button" startIcon={<AddCircleOutline />} onClick={() => setSkills((current) => [...current, makeSkillRow()])}>
                  Add skill
                </Button>
              </Stack>
              <Stack spacing={2}>
                {skills.length ? (
                  skills.map((item, index) => (
                    <Grid container spacing={2} alignItems="center" key={`skill-${index}`}>
                      <Grid item xs={12} md={5}>
                        <TextField
                          fullWidth
                          select
                          label="Skill"
                          value={item.skillId}
                          onChange={(event) => updateSkill(index, { skillId: event.target.value })}
                        >
                          <MenuItem value="">
                            <em>Select a skill</em>
                          </MenuItem>
                          {skillCatalog.map((skill) => (
                            <MenuItem key={skill.id} value={skill.id}>
                              {skill.name} - {skill.category}
                            </MenuItem>
                          ))}
                        </TextField>
                      </Grid>
                      <Grid item xs={12} md={2.5}>
                        <TextField
                          fullWidth
                          label="Level"
                          type="number"
                          value={item.level}
                          onChange={(event) => updateSkill(index, { level: Number(event.target.value) })}
                          inputProps={{ min: 1, max: 5 }}
                        />
                      </Grid>
                      <Grid item xs={12} md={3}>
                        <TextField
                          fullWidth
                          label="Years on skill"
                          type="number"
                          value={item.yearsExperience}
                          onChange={(event) => updateSkill(index, { yearsExperience: Number(event.target.value) })}
                          inputProps={{ min: 0, max: 50 }}
                        />
                      </Grid>
                      <Grid item xs={12} md={1.5}>
                        <Button
                          type="button"
                          color="inherit"
                          startIcon={<DeleteOutline />}
                          onClick={() => setSkills((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                        >
                          Remove
                        </Button>
                      </Grid>
                    </Grid>
                  ))
                ) : (
                  <Typography color="text.secondary">Add the employee skills that should be available for recommendations.</Typography>
                )}
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Stack spacing={2.5}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
                <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)' }}>
                  Projects
                </Typography>
                <Button
                  type="button"
                  startIcon={<AddCircleOutline />}
                  onClick={() => setEmployeeProjects((current) => [...current, makeProjectRow()])}
                >
                  Add project
                </Button>
              </Stack>
              <Stack spacing={2}>
                {employeeProjects.length ? (
                  employeeProjects.map((item, index) => (
                    <Grid container spacing={2} alignItems="center" key={`project-${index}`}>
                      <Grid item xs={12} md={5}>
                        {projects.length ? (
                          <TextField
                            fullWidth
                            select
                            label="Project"
                            value={item.projectId}
                            onChange={(event) => updateProject(index, { projectId: event.target.value })}
                          >
                            <MenuItem value="">
                              <em>Select a project</em>
                            </MenuItem>
                            {projects.map((project) => (
                              <MenuItem key={project.id} value={project.id}>
                                {project.name} - {project.status}
                              </MenuItem>
                            ))}
                          </TextField>
                        ) : (
                          <TextField
                            fullWidth
                            label="Project ID"
                            value={item.projectId}
                            onChange={(event) => updateProject(index, { projectId: event.target.value })}
                          />
                        )}
                      </Grid>
                      <Grid item xs={12} md={5}>
                        <TextField
                          fullWidth
                          label="Role on project"
                          value={item.role}
                          onChange={(event) => updateProject(index, { role: event.target.value })}
                        />
                      </Grid>
                      <Grid item xs={12} md={2}>
                        <Button
                          type="button"
                          color="inherit"
                          startIcon={<DeleteOutline />}
                          onClick={() => setEmployeeProjects((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                        >
                          Remove
                        </Button>
                      </Grid>
                    </Grid>
                  ))
                ) : (
                  <Typography color="text.secondary">Add past or current project experience for this employee.</Typography>
                )}
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="submit" variant="contained" size="large" disabled={submitting} sx={{ px: 4, borderRadius: 999 }}>
            {submitting ? (mode === 'edit' ? 'Saving changes...' : 'Creating employee...') : mode === 'edit' ? 'Save changes' : 'Create employee'}
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};
