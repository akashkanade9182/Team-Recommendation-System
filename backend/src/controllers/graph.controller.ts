import { Request, Response } from 'express';
import { GraphService } from '../services/graph.service';
import { getRouteParam } from '../utils/request';

export class GraphController {
  constructor(private readonly graphService = new GraphService()) {}

  getEmployeeNetwork = async (req: Request, res: Response): Promise<void> => {
    const network = await this.graphService.getEmployeeNetwork(getRouteParam(req.params.id));
    res.json({ success: true, data: network });
  };

  getProjectMultiHopTraversal = async (req: Request, res: Response): Promise<void> => {
    const traversal = await this.graphService.getProjectMultiHopTraversal(getRouteParam(req.params.id));
    res.json({ success: true, data: traversal });
  };
}
