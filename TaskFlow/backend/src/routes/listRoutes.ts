import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth';
import { createList, updateList, deleteList, reorderLists } from '../controllers/listController';

const router = Router();

// Sadece giriş yapmış (tokenlı) kullanıcıların erişebilmesini sağlar
router.use(authenticateToken);

router.post('/', createList); // Yeni bir liste oluştur
router.put('/:id', updateList); // Mevcut listenin ismini vs. güncelle
router.delete('/:id', deleteList); // Mevcut listeyi sil
router.put('/board/:boardId/reorder', reorderLists); // Panonun içindeki listelerin sıralamasını güncelle (Sürükle bırak için)

export default router;
