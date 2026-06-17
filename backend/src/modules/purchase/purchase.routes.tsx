import { Router } from 'express';
import { PurchaseController } from './purchase.controller';
import { validateRequest } from '../../middleware/validate.middleware';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { createPurchaseSchema, purchaseQuerySchema } from './purchase.dto';
import { Role } from '@prisma/client';

const router = Router();
const controller = new PurchaseController();

// Only Admin can manage stock purchases
router.use(authenticateJWT, requireRole([Role.ADMIN]));

router.get('/', validateRequest(purchaseQuerySchema), controller.getAll);
router.get('/:id', controller.getById);
router.post('/', validateRequest(createPurchaseSchema), controller.create);

export default router;
