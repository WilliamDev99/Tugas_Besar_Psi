import { Request, Response, NextFunction } from 'express';
import { TransactionService } from './transaction.service';
import { sendSuccess, sendCreated } from '../../shared/utils/response.helper';

export class TransactionController {
  private service = new TransactionService();

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.getAllTransactions(req.query);
      sendSuccess(res, result.transactions, 'Transactions list retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.getTransactionById(id);
      sendSuccess(res, result, 'Transaction details retrieved');
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const result = await this.service.checkout(userId, req.body);
      sendCreated(res, result, 'Transaction checkout completed successfully');
    } catch (error) {
      next(error);
    }
  };
}
