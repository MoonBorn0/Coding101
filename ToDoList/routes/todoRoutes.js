const express = require('express');
const router = express.Router(); // Express yönlendirme modülü
const todoController = require('../controllers/todoController');

// '/' yolu aslında index.js'de '/todos' ile birleştirilecek. 
// Yani buradaki '/' = 'localhost:3000/todos' anlamına geliyor.

router.get('/', todoController.getTodos);
router.post('/', todoController.createTodo);

module.exports = router;
