import { Request, Response, NextFunction } from 'express';
import { ProductService } from './product.service';
import { sendSuccess, sendCreated } from '../../shared/utils/response.helper';

export class ProductController {
  private service = new ProductService();

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.getAllProducts(req.query);
      sendSuccess(res, result.products, 'Products list retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.getProductById(id);
      sendSuccess(res, result, 'Product details retrieved');
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.createProduct(req.body, req.file);
      sendCreated(res, result, 'Product created successfully');
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.updateProduct(id, req.body, req.file);
      sendSuccess(res, result, 'Product updated successfully');
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.deleteProduct(id);
      sendSuccess(res, result, result.message || 'Product deleted successfully');
    } catch (error) {
      next(error);
    }
  };
}
