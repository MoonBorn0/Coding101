import { Router } from 'express';
import { getProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/productController';
import { authenticateToken, requireAdmin } from '../middlewares/auth';
import { upload } from '../middlewares/upload';

const router = Router();

// Ürün listeleme ve detayı herkes (Müşteriler dahil) görebilir.
router.get('/', getProducts);
router.get('/:id', getProductById);

// Ürün Ekleme/Silme/Güncelleme SADECE ADMIN yapabilir.
router.use(authenticateToken);
router.use(requireAdmin);

// "image" key'i ile tek bir dosya yüklenmesini bekliyoruz
router.post('/', upload.single('image'), createProduct);
router.put('/:id', upload.single('image'), updateProduct);
router.delete('/:id', deleteProduct);

export default router;
