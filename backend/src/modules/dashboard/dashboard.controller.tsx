import { Request, Response, NextFunction } from 'express';
import { DashboardService } from './dashboard.service';
import { sendSuccess } from '../../shared/utils/response.helper';

export class DashboardController {
  private service = new DashboardService();

  getSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.getSummary();
      sendSuccess(res, result, 'Dashboard summary data retrieved');
    } catch (error) {
      next(error);
    }
  };

  getCharts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.getChartData();
      sendSuccess(res, result, 'Dashboard chart analytics retrieved');
    } catch (error) {
      next(error);
    }
  };
}
