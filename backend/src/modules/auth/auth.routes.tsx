import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validateRequest } from '../../middleware/validate.middleware';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { loginSchema, registerSchema } from './auth.dto';
import { Role } from '@prisma/client';

const router = Router();
const controller = new AuthController();

router.post('/login', validateRequest(loginSchema), controller.login);
router.post('/refresh', controller.refresh);

// Protected routes
router.get('/me', authenticateJWT, controller.me);
router.post(
  '/register',
  authenticateJWT,
  requireRole([Role.ADMIN]),
  validateRequest(registerSchema),
  controller.register
);

export default router;
