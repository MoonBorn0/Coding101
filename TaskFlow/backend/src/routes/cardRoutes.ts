import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth';
import { createCard, updateCard, deleteCard, reorderCards, moveCard } from '../controllers/cardController';

const router = Router();

// Token kontrolü (kullanıcı giriş yapmamışsa 401 hatası alır)
router.use(authenticateToken);

router.post('/', createCard); // Yeni görev kartı oluştur
router.put('/:id', updateCard); // Görev kartını düzenle
router.delete('/:id', deleteCard); // Görev kartını sil
router.put('/list/:listId/reorder', reorderCards); // Aynı liste içindeki kartların kendi aralarındaki sırasını (order) güncelle
router.put('/:id/move', moveCard); // Kartı (id ile belirtilen), BİR listeden ÇIKARIP, BAŞKA bir listeye atama işlemi (sürükle-bırak için kritik)

export default router;
