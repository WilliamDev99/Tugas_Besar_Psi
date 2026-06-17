import { Request, Response, NextFunction } from 'express';
import { CustomerService } from './customer.service';
import { sendSuccess, sendCreated } from '../../shared/utils/response.helper';

export class CustomerController {
  private service = new CustomerService();

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.getAllCustomers(req.query);
      sendSuccess(res, result.customers, 'Customers list retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.getCustomerById(id);
      sendSuccess(res, result, 'Customer details retrieved');
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.createCustomer(req.body);
      sendCreated(res, result, 'Customer created successfully');
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.updateCustomer(id, req.body);
      sendSuccess(res, result, 'Customer updated successfully');
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.deleteCustomer(id);
      sendSuccess(res, result, 'Customer deleted successfully');
    } catch (error) {
      next(error);
    }
  };
}
