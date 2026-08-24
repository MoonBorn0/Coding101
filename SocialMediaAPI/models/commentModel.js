const db = require('../db');

const addComment = async (userId, postId, content) => {
  const result = await db.query(
    'INSERT INTO comments (user_id, post_id, content) VALUES ($1, $2, $3) RETURNING *',
    [userId, postId, content]
  );
  return result.rows[0];
};

module.exports = { addComment };
