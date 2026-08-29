import { Router } from 'express';
import { register, login } from '../controllers/authController';

// Express router objesi oluşturulur (belli yolları gruplamak için kullanılır)
const router = Router();

// "/auth/register" adresine POST isteği gelirse register fonksiyonunu çalıştırır
router.post('/register', register);

// "/auth/login" adresine POST isteği gelirse login fonksiyonunu çalıştırır
router.post('/login', login);

export default router;
