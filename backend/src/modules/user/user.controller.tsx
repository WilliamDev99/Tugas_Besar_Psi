import { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service';
import { sendSuccess, sendCreated } from '../../shared/utils/response.helper';

export class UserController {
  private service = new UserService();

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.getAllUsers(req.query);
      sendSuccess(res, result.users, 'Users list retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.getUserById(id);
      sendSuccess(res, result, 'User details retrieved');
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.createUser(req.body);
      sendCreated(res, result, 'User created successfully');
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      const result = await this.service.updateUser(id, req.body);
      sendSuccess(res, result, 'User updated successfully');
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id as string);
      
      // Prevent deleting own account
      if (id === req.user!.userId) {
        res.status(400).json({ success: false, message: 'You cannot delete your own account' });
        return;
      }
      
      const result = await this.service.deleteUser(id);
      sendSuccess(res, result, 'User deleted successfully');
    } catch (error) {
      next(error);
    }
  };
}
