const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');

// URL: POST /comments/:postId -> Belirtilen id'li gönderiye yorum yap
router.post('/:postId', commentController.addComment);

module.exports = router;
