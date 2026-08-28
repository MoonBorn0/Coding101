import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth';
import { createCard, updateCard, deleteCard, reorderCards, moveCard } from '../controllers/cardController';

const router = Router();

router.use(authenticateToken);

router.post('/', createCard);
router.put('/:id', updateCard);
router.delete('/:id', deleteCard);
router.put('/list/:listId/reorder', reorderCards);
router.put('/:id/move', moveCard);

export default router;
