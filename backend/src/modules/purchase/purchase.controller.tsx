import { Request, Response, NextFunction } from 'express';
import { PurchaseService } from './purchase.service';
import { sendSuccess, sendCreated } from '../../shared/utils/response.helper';

export class PurchaseController {
  private service = new PurchaseService();

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.getAllPurchases(req.query);
      sendSuccess(res, result.purchases, 'Purchases list retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.getPurchaseById(id);
      sendSuccess(res, result, 'Purchase details retrieved');
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const result = await this.service.createPurchase(userId, req.body);
      sendCreated(res, result, 'Purchase order recorded successfully');
    } catch (error) {
      next(error);
    }
  };
}
