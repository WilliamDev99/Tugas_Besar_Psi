import { Request, Response, NextFunction } from 'express';
import { SupplierService } from './supplier.service';
import { sendSuccess, sendCreated } from '../../shared/utils/response.helper';

export class SupplierController {
  private service = new SupplierService();

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.getAllSuppliers(req.query);
      sendSuccess(res, result.suppliers, 'Suppliers list retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.getSupplierById(id);
      sendSuccess(res, result, 'Supplier details retrieved');
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.createSupplier(req.body);
      sendCreated(res, result, 'Supplier created successfully');
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.updateSupplier(id, req.body);
      sendSuccess(res, result, 'Supplier updated successfully');
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.deleteSupplier(id);
      sendSuccess(res, result, 'Supplier deleted successfully');
    } catch (error) {
      next(error);
    }
  };
}
