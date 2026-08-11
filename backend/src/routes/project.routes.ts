import { Router } from 'express';
import { ProjectController } from '../controllers/project.controller';
import { asyncHandler } from '../utils/async-handler';

const router = Router();
const controller = new ProjectController();

router.get('/', asyncHandler(controller.listProjects));
router.post('/preview-match', asyncHandler(controller.previewMatch));
router.get('/:id', asyncHandler(controller.getProject));
router.put('/:id', asyncHandler(controller.updateProject));
router.delete('/:id', asyncHandler(controller.deleteProject));
router.post('/', asyncHandler(controller.createProject));
router.post('/:id/assign', asyncHandler(controller.assignEmployee));
router.post('/:id/requirements', asyncHandler(controller.updateRequirements));
router.get('/:id/recommendations', asyncHandler(controller.getRecommendations));
router.get('/:id/skill-coverage', asyncHandler(controller.getSkillCoverage));
router.get('/:id/collaboration-analysis', asyncHandler(controller.getCollaborationAnalysis));

export default router;
