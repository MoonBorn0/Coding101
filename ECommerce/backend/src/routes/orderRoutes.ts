import { Router } from 'express';
import { createOrder, getMyOrders, getAllOrders, updateOrderStatus } from '../controllers/orderController';
import { authenticateToken, requireAdmin } from '../middlewares/auth';

const router = Router();

// Sadece giriş yapmış kullanıcılar sipariş verebilir ve kendi siparişlerini görebilir.
router.use(authenticateToken);

router.post('/', createOrder);
router.get('/my-orders', getMyOrders);

// Tüm siparişleri görme ve durum güncelleme işlemleri SADECE ADMIN içindir.
router.get('/all', requireAdmin, getAllOrders);
router.put('/:id/status', requireAdmin, updateOrderStatus);

export default router;
