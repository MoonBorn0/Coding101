import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth';
import { getBoards, createBoard, deleteBoard } from '../controllers/boardController';

const router = Router();

router.use(authenticateToken);

router.get('/', getBoards);
router.post('/', createBoard);
router.delete('/:id', deleteBoard);

export default router;
