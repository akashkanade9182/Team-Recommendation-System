import { Request, Response } from 'express';
import { ProjectService } from '../services/project.service';
import { getRouteParam } from '../utils/request';

export class ProjectController {
  constructor(private readonly projectService = new ProjectService()) {}

  listProjects = async (_req: Request, res: Response): Promise<void> => {
    const projects = await this.projectService.listProjects();
    res.json({ success: true, data: projects });
  };

  getProject = async (req: Request, res: Response): Promise<void> => {
    const project = await this.projectService.getProject(getRouteParam(req.params.id));
    res.json({ success: true, data: project });
  };

  updateProject = async (req: Request, res: Response): Promise<void> => {
    const project = await this.projectService.updateProject(getRouteParam(req.params.id), req.body ?? {});
    res.json({ success: true, data: project });
  };

  createProject = async (req: Request, res: Response): Promise<void> => {
    const project = await this.projectService.createProject(req.body ?? {});
    res.status(201).json({ success: true, data: project });
  };

  deleteProject = async (req: Request, res: Response): Promise<void> => {
    await this.projectService.deleteProject(getRouteParam(req.params.id));
    res.json({ success: true, data: { deleted: true } });
  };

  assignEmployee = async (req: Request, res: Response): Promise<void> => {
    const assignment = await this.projectService.assignEmployeeToProject(getRouteParam(req.params.id), req.body ?? {});
    res.json({ success: true, data: assignment });
  };

  updateRequirements = async (req: Request, res: Response): Promise<void> => {
    const project = await this.projectService.updateRequirements(getRouteParam(req.params.id), req.body ?? {});
    res.json({ success: true, data: project });
  };

  previewMatch = async (req: Request, res: Response): Promise<void> => {
    const preview = await this.projectService.previewMatch(req.body ?? {});
    res.json({ success: true, data: preview });
  };

  getRecommendations = async (req: Request, res: Response): Promise<void> => {
    const recommendations = await this.projectService.getRecommendations(getRouteParam(req.params.id));
    res.json({ success: true, data: recommendations });
  };

  getSkillCoverage = async (req: Request, res: Response): Promise<void> => {
    const coverage = await this.projectService.getSkillCoverage(getRouteParam(req.params.id));
    res.json({ success: true, data: coverage });
  };

  getCollaborationAnalysis = async (req: Request, res: Response): Promise<void> => {
    const collaboration = await this.projectService.getCollaborationAnalysis(getRouteParam(req.params.id));
    res.json({ success: true, data: collaboration });
  };
}
