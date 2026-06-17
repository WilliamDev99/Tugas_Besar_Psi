import { Router } from 'express';
import { SupplierController } from './supplier.controller';
import { validateRequest } from '../../middleware/validate.middleware';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { createSupplierSchema, updateSupplierSchema, supplierQuerySchema } from './supplier.dto';
import { Role } from '@prisma/client';

const router = Router();
const controller = new SupplierController();

router.get('/', authenticateJWT, requireRole([Role.ADMIN]), validateRequest(supplierQuerySchema), controller.getAll);
router.get('/:id', authenticateJWT, requireRole([Role.ADMIN]), controller.getById);

// Admin and Manager can create, update and delete suppliers
router.post(
  '/',
  authenticateJWT,
  requireRole([Role.ADMIN]),
  validateRequest(createSupplierSchema),
  controller.create
);
router.put(
  '/:id',
  authenticateJWT,
  requireRole([Role.ADMIN]),
  validateRequest(updateSupplierSchema),
  controller.update
);
router.delete(
  '/:id',
  authenticateJWT,
  requireRole([Role.ADMIN]),
  controller.delete
);

export default router;
