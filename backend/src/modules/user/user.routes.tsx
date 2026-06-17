import { Router } from 'express';
import { UserController } from './user.controller';
import { validateRequest } from '../../middleware/validate.middleware';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { createUserSchema, updateUserSchema, userQuerySchema } from './user.dto';
import { Role } from '@prisma/client';

const router = Router();
const controller = new UserController();

// Only admin can manage users
router.use(authenticateJWT, requireRole([Role.ADMIN]));

router.get('/', validateRequest(userQuerySchema), controller.getAll);
router.get('/:id', controller.getById);
router.post('/', validateRequest(createUserSchema), controller.create);
router.put('/:id', validateRequest(updateUserSchema), controller.update);
router.delete('/:id', controller.delete);

export default router;
