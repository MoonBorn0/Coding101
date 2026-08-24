const db = require('../db');

// Gönderi oluştur (Resim yoluyla birlikte)
const createPost = async (userId, content, imageUrl) => {
  const result = await db.query(
    'INSERT INTO posts (user_id, content, image_url) VALUES ($1, $2, $3) RETURNING *',
    [userId, content, imageUrl]
  );
  return result.rows[0];
};

// Tüm gönderileri getir (KARMAŞIK SQL - JOIN)
// Hedef: Gönderiyi çekerken; atanın adını, profil resmini, gönderinin yorumlarını (JSON olarak), beğeni sayısını ve bizim beğenip beğenmediğimizi tek sorguda çekmek.
const getAllPosts = async (currentUserId) => {
  // Bu sorgu, Backend (Veritabanı) mimarisi yeteneklerimizi gösteren harika bir örnektir!
  const query = `
    SELECT 
      p.id, p.content, p.image_url, p.created_at,
      u.username, u.profile_image_url,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) as like_count,
      EXISTS(SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = $1) as is_liked_by_me,
      (
        SELECT COALESCE(json_agg(
          json_build_object(
            'id', c.id, 
            'content', c.content, 
            'username', cu.username,
            'created_at', c.created_at
          )
        ), '[]'::json)
        FROM comments c
        JOIN users cu ON c.user_id = cu.id
        WHERE c.post_id = p.id
      ) as comments
    FROM posts p
    JOIN users u ON p.user_id = u.id
    ORDER BY p.created_at DESC;
  `;
  const result = await db.query(query, [currentUserId]);
  return result.rows;
};

module.exports = { createPost, getAllPosts };
