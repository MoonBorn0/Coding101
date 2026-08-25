const express = require('express');
const router = express.Router();
// İlgili Controller fonksiyonlarını içe aktarıyoruz
const { getAllBooks, addBook, deleteBook } = require('../controllers/bookController');

// --- ROTALAR (ROUTES) ---
// İstek geldiğinde hangi Controller fonksiyonunun çalışacağını belirliyoruz

// GET /api/books isteği gelirse getAllBooks çalışsın
router.get('/', getAllBooks);

// POST /api/books isteği gelirse addBook çalışsın
router.post('/', addBook);

// DELETE /api/books/:id isteği gelirse deleteBook çalışsın
router.delete('/:id', deleteBook);

module.exports = router;
