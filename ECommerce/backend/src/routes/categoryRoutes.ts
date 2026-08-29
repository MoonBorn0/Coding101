import { Router } from 'express';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController';
import { authenticateToken, requireAdmin } from '../middlewares/auth';

const router = Router();

// Kategorileri listelemek herkes (veya login olanlar) için açık olabilir,
// ancak E-ticaret müşteri vitrini olacağı için GET metodunu genelde herkese açarız.
router.get('/', getCategories);

// Kategori ekleme, silme, güncelleme SADECE ADMIN tarafından yapılabilir.
router.use(authenticateToken);
router.use(requireAdmin);

router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

export default router;
