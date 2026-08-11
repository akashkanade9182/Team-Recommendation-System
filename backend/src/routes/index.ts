import { Router } from 'express';
import { verifyDatabaseConnection } from '../config/database';
import employeeRoutes from './employee.routes';
import graphRoutes from './graph.routes';
import projectRoutes from './project.routes';

const router = Router();

router.get('/health', async (_req, res) => {
  try {
    await verifyDatabaseConnection();

    res.json({
      success: true,
      data: {
        status: 'ok'
      }
    });
  } catch (_error) {
    res.status(503).json({
      success: false,
      message: 'Database service is currently unavailable'
    });
  }
});

router.use('/employees', employeeRoutes);
router.use('/projects', projectRoutes);
router.use('/graph', graphRoutes);

export default router;
