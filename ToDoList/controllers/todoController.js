const todoModel = require('../models/todoModel');

// GET /todos isteğini yönetecek fonksiyon
const getTodos = async (req, res) => {
  try {
    const todos = await todoModel.getAllTodos(); // Veriyi modelden istiyoruz
    res.json(todos); // Cevabı kullanıcıya yolluyoruz
  } catch (err) {
    console.error("Controller hatası (GET):", err.message);
    res.status(500).json({ error: 'Sunucu hatası oluştu' });
  }
};

// POST /todos isteğini yönetecek fonksiyon
const createTodo = async (req, res) => {
  try {
    const { title } = req.body;
    
    // Basit bir veri doğrulama (Validation)
    if (!title) {
      return res.status(400).json({ error: 'Lütfen bir başlık (title) gönderin.' });
    }

    const newTodo = await todoModel.createTodo(title); // Kayıt işlemini modele devrediyoruz
    
    res.status(201).json({
      message: 'Görev başarıyla eklendi!',
      data: newTodo
    });
  } catch (err) {
    console.error("Controller hatası (POST):", err.message);
    res.status(500).json({ error: 'Sunucu hatası oluştu' });
  }
};

module.exports = {
  getTodos,
  createTodo
};
