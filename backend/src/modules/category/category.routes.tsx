import { Router } from 'express';
import { CategoryController } from './category.controller';
import { validateRequest } from '../../middleware/validate.middleware';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { createCategorySchema, updateCategorySchema, categoryQuerySchema } from './category.dto';
import { Role } from '@prisma/client';

const router = Router();
const controller = new CategoryController();

router.get('/', authenticateJWT, requireRole([Role.ADMIN, Role.KASIR]), validateRequest(categoryQuerySchema), controller.getAll);
router.get('/:id', authenticateJWT, requireRole([Role.ADMIN, Role.KASIR]), controller.getById);

// Admin and Manager can create, update and delete categories
router.post(
  '/',
  authenticateJWT,
  requireRole([Role.ADMIN]),
  validateRequest(createCategorySchema),
  controller.create
);
router.put(
  '/:id',
  authenticateJWT,
  requireRole([Role.ADMIN]),
  validateRequest(updateCategorySchema),
  controller.update
);
router.delete(
  '/:id',
  authenticateJWT,
  requireRole([Role.ADMIN]),
  controller.delete
);

export default router;
