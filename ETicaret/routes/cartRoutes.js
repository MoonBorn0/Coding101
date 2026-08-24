const express = require('express');
const router = express.Router();
const { getMyCart, addToCart } = require('../controllers/cartController');

router.get('/', getMyCart);
router.post('/', addToCart);

module.exports = router;
