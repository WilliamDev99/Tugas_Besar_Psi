import { Router } from 'express';
import { DashboardController } from './dashboard.controller';
import { authenticateJWT } from '../../middleware/auth.middleware';

const router = Router();
const controller = new DashboardController();

router.use(authenticateJWT);

router.get('/summary', controller.getSummary);
router.get('/charts', controller.getCharts);

export default router;
