import { Router } from 'express';
import { ReportController } from './report.controller';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { Role } from '@prisma/client';

const router = Router();
const controller = new ReportController();

// Manager and Admin can access report features
router.use(authenticateJWT, requireRole([Role.ADMIN, Role.MANAJER]));

router.get('/sales', controller.getSales);
router.get('/stock', controller.getStock);
router.get('/profit-loss', controller.getProfitLoss);

router.get('/export/pdf/:type', controller.exportPDF);
router.get('/export/excel/:type', controller.exportExcel);

export default router;
