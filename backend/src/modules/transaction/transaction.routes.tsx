import { Router } from 'express';
import { TransactionController } from './transaction.controller';
import { validateRequest } from '../../middleware/validate.middleware';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { createTransactionSchema, transactionQuerySchema } from './transaction.dto';

const router = Router();
const controller = new TransactionController();

import { Role } from '@prisma/client';
import { requireRole } from '../../middleware/role.middleware';

router.use(authenticateJWT, requireRole([Role.KASIR]));

router.get('/', validateRequest(transactionQuerySchema), controller.getAll);
router.get('/:id', controller.getById);
router.post('/', validateRequest(createTransactionSchema), controller.create);

export default router;
