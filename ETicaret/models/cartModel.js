const db = require('../db');

const getCartByUserId = async (userId) => {
  const result = await db.query(`
    SELECT c.id, p.name, p.price, c.quantity, (p.price * c.quantity) as total_price
    FROM cart c
    JOIN products p ON c.product_id = p.id
    WHERE c.user_id = $1
  `, [userId]);
  return result.rows;
};

const addToCart = async (userId, productId, quantity = 1) => {
  const result = await db.query(
    'INSERT INTO cart (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *',
    [userId, productId, quantity]
  );
  return result.rows[0];
};

module.exports = { getCartByUserId, addToCart };
