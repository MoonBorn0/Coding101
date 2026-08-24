const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const upload = require('../middlewares/uploadMiddleware'); // Multer

// Yeni bir gönderi paylaşırken 'post_image' isimli resmi kabul et ve uploads/posts klasörüne kaydet.
router.post('/', upload.single('post_image'), postController.createPost);

// Anasayfadaki tüm gönderileri getir (Token şart, index.js'de belirteceğiz)
router.get('/', postController.getPosts);

module.exports = router;
