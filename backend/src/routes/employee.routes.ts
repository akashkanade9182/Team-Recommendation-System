import { Router } from 'express';
import { EmployeeController } from '../controllers/employee.controller';
import { asyncHandler } from '../utils/async-handler';

const router = Router();
const controller = new EmployeeController();

router.get('/', asyncHandler(controller.listEmployees));
router.post('/', asyncHandler(controller.createEmployee));
router.get('/:id', asyncHandler(controller.getEmployee));
router.put('/:id', asyncHandler(controller.updateEmployee));
router.get('/:id/connections', asyncHandler(controller.getConnections));

export default router;
