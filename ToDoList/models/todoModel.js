const db = require('../db'); // Bir üst klasördeki db.js'i dahil ediyoruz

// Tüm todoları veritabanından çeken fonksiyon
const getAllTodos = async () => {
  const result = await db.query('SELECT * FROM todos ORDER BY id ASC');
  return result.rows;
};

// Yeni bir todo ekleyen fonksiyon
const createTodo = async (title) => {
  const result = await db.query(
    'INSERT INTO todos (title) VALUES ($1) RETURNING *',
    [title]
  );
  return result.rows[0];
};

module.exports = {
  getAllTodos,
  createTodo
};
