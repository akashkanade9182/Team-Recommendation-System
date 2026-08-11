import { GraphRepository } from '../repositories/graph.repository';
import { EmployeeRepository } from '../repositories/employee.repository';
import { NotFoundError } from '../utils/errors';

export class GraphService {
  constructor(
    private readonly graphRepository = new GraphRepository(),
    private readonly employeeRepository = new EmployeeRepository()
  ) {}

  async getEmployeeNetwork(employeeId: string) {
    const employee = await this.employeeRepository.findById(employeeId);

    if (!employee) {
      throw new NotFoundError('Employee not found');
    }

    const network = await this.graphRepository.getEmployeeNetwork(employeeId);

    if (!network) {
      throw new NotFoundError('Employee not found');
    }

    return network;
  }

  async getProjectMultiHopTraversal(projectId: string) {
    return this.graphRepository.getProjectMultiHopTraversal(projectId);
  }
}
