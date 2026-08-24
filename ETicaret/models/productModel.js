const db = require('../db');

const getAllProducts = async () => {
  const result = await db.query('SELECT * FROM products ORDER BY id ASC');
  return result.rows;
};

module.exports = { getAllProducts };
