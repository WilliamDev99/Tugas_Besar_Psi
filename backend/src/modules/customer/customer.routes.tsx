import { Router } from 'express';
import { CustomerController } from './customer.controller';
import { validateRequest } from '../../middleware/validate.middleware';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { createCustomerSchema, updateCustomerSchema, customerQuerySchema } from './customer.dto';

const router = Router();
const controller = new CustomerController();

import { Role } from '@prisma/client';
import { requireRole } from '../../middleware/role.middleware';

// Accessible by Kasir
router.use(authenticateJWT, requireRole([Role.KASIR]));

router.get('/', validateRequest(customerQuerySchema), controller.getAll);
router.get('/:id', controller.getById);
router.post('/', validateRequest(createCustomerSchema), controller.create);
router.put('/:id', validateRequest(updateCustomerSchema), controller.update);
router.delete('/:id', controller.delete);

export default router;
