const db = require('../db');

const addLike = async (userId, postId) => {
  const result = await db.query(
    'INSERT INTO likes (user_id, post_id) VALUES ($1, $2) RETURNING *',
    [userId, postId]
  );
  return result.rows[0];
};

const removeLike = async (userId, postId) => {
  await db.query('DELETE FROM likes WHERE user_id = $1 AND post_id = $2', [userId, postId]);
};

module.exports = { addLike, removeLike };
