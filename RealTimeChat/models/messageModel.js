const db = require('../db');

// Mesajı veritabanına kalıcı olarak kaydet
const saveMessage = async (userId, content) => {
  const result = await db.query(
    'INSERT INTO messages (user_id, content) VALUES ($1, $2) RETURNING id, content, created_at',
    [userId, content]
  );
  return result.rows[0];
};

// En son yazılan N adet mesajı, yazanın adıyla birlikte getir
const getRecentMessages = async (limit = 50) => {
  // Chat ekranında mesajların eskiden yeniye doğru inmesi için ASC sıralıyoruz.
  const result = await db.query(`
    SELECT m.id, m.content, m.created_at, u.username 
    FROM messages m
    JOIN users u ON m.user_id = u.id
    ORDER BY m.created_at ASC
    LIMIT $1
  `, [limit]);
  return result.rows;
};

module.exports = { saveMessage, getRecentMessages };
