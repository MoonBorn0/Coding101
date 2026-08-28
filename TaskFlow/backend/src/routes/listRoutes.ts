import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth';
import { createList, updateList, deleteList, reorderLists } from '../controllers/listController';

const router = Router();

router.use(authenticateToken);

router.post('/', createList);
router.put('/:id', updateList);
router.delete('/:id', deleteList);
router.put('/board/:boardId/reorder', reorderLists);

export default router;
