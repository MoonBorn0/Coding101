const db = require('../db');

// Kullanıcıyı veritabanına eklerken, varsayılan veya kullanıcının yüklediği profil fotoğrafı yolunu da kaydediyoruz
const createUser = async (username, passwordHash, profileImageUrl) => {
  const result = await db.query(
    'INSERT INTO users (username, password_hash, profile_image_url) VALUES ($1, $2, $3) RETURNING id, username, profile_image_url',
    [username, passwordHash, profileImageUrl]
  );
  return result.rows[0];
};

const getUserByUsername = async (username) => {
  const result = await db.query('SELECT * FROM users WHERE username = $1', [username]);
  return result.rows[0];
};

module.exports = { createUser, getUserByUsername };
