const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const upload = require('../middlewares/uploadMiddleware'); // Multer

// Kayıt olurken form (multipart/form-data) içinden 'profile_image' isimli tek bir (.single) dosyayı kabul et ve uploads/profiles'a kaydet.
router.post('/register', upload.single('profile_image'), authController.register);

// Giriş yaparken dosyaya ihtiyacımız yok, direkt JSON okuyabiliriz
router.post('/login', authController.login);

module.exports = router;
