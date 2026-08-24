const express = require('express');
const router = express.Router();
const likeController = require('../controllers/likeController');

// URL: POST /likes/:postId -> Belirtilen id'li gönderiyi beğen/beğenmekten vazgeç
router.post('/:postId', likeController.toggleLike);

module.exports = router;
