const express = require('express');
const router = express.Router();
const { getAllBooks, addBook, deleteBook } = require('../controllers/bookController');

// Token kontrol edecek olan ara katmanımız (Middleware)
const { verifyToken } = require('../middleware/authMiddleware');

// Herkes kitapları görebilir (Güvenlik Kalkanı YOK)
router.get('/', getAllBooks);

// Sadece Token'ı olanlar kitap ekleyebilir (Güvenlik Kalkanı VAR)
router.post('/', verifyToken, addBook);

// Sadece Token'ı olanlar kitap silebilir (Güvenlik Kalkanı VAR)
router.delete('/:id', verifyToken, deleteBook);

module.exports = router;
