import { Router } from 'express';
import { GraphController } from '../controllers/graph.controller';
import { asyncHandler } from '../utils/async-handler';

const router = Router();
const controller = new GraphController();

router.get('/employees/:id/network', asyncHandler(controller.getEmployeeNetwork));
router.get('/projects/:id/multi-hop', asyncHandler(controller.getProjectMultiHopTraversal));

export default router;

