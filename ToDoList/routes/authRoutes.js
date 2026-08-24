const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Kullanıcı kayıt endpoint'i
router.post('/register', authController.register);

// Kullanıcı giriş endpoint'i
router.post('/login', authController.login);

module.exports = router;
