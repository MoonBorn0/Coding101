import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboardController';
import { authenticateToken, requireAdmin } from '../middlewares/auth';

const router = Router();

// Sadece Admin paneli için kullanılacak
router.use(authenticateToken);
router.use(requireAdmin);

router.get('/stats', getDashboardStats);

export default router;
