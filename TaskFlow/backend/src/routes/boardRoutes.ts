import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth';
import { getBoards, createBoard, deleteBoard } from '../controllers/boardController';

const router = Router();

// Bu router içindeki TÜM isteklere (GET, POST, DELETE vb.) token koruması (authenticateToken) ekliyoruz.
// Yani giriş yapmadan hiç kimse bu endpointlere erişemeyecek.
router.use(authenticateToken);

router.get('/', getBoards); // Kullanıcının panolarını getirir
router.post('/', createBoard); // Yeni pano oluşturur
router.delete('/:id', deleteBoard); // İd'si verilen panoyu siler

export default router;
