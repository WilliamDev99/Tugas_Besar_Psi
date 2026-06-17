import { Request, Response, NextFunction } from 'express';
import { CategoryService } from './category.service';
import { sendSuccess, sendCreated } from '../../shared/utils/response.helper';

export class CategoryController {
  private service = new CategoryService();

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.getAllCategories(req.query);
      sendSuccess(res, result.categories, 'Categories list retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.getCategoryById(id);
      sendSuccess(res, result, 'Category details retrieved');
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.createCategory(req.body);
      sendCreated(res, result, 'Category created successfully');
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.updateCategory(id, req.body);
      sendSuccess(res, result, 'Category updated successfully');
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.deleteCategory(id);
      sendSuccess(res, result, 'Category deleted successfully');
    } catch (error) {
      next(error);
    }
  };
}
