import { Request, Response } from 'express';
import { EmployeeService } from '../services/employee.service';
import { getRouteParam } from '../utils/request';

export class EmployeeController {
  constructor(private readonly employeeService = new EmployeeService()) {}

  listEmployees = async (_req: Request, res: Response): Promise<void> => {
    const employees = await this.employeeService.listEmployees();
    res.json({ success: true, data: employees });
  };

  getEmployee = async (req: Request, res: Response): Promise<void> => {
    const employee = await this.employeeService.getEmployee(getRouteParam(req.params.id));
    res.json({ success: true, data: employee });
  };

  createEmployee = async (req: Request, res: Response): Promise<void> => {
    const employee = await this.employeeService.createEmployee(req.body ?? {});
    res.status(201).json({ success: true, data: employee });
  };

  updateEmployee = async (req: Request, res: Response): Promise<void> => {
    const employee = await this.employeeService.updateEmployee(getRouteParam(req.params.id), req.body ?? {});
    res.json({ success: true, data: employee });
  };

  getConnections = async (req: Request, res: Response): Promise<void> => {
    const connections = await this.employeeService.getConnections(getRouteParam(req.params.id));
    res.json({ success: true, data: connections });
  };
}
