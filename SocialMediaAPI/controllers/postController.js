const postModel = require('../models/postModel');

const createPost = async (req, res) => {
  try {
    const { content } = req.body;
    const userId = req.user.id; // authMiddleware'den geliyor

    if (!content) return res.status(400).json({ error: 'Gönderi içeriği boş olamaz.' });

    // Kullanıcı bir resim eklediyse (multersiz postman vb. ile atılırsa req.file undefined olur)
    let imageUrl = null;
    if (req.file) {
      imageUrl = '/' + req.file.path.replace(/\\/g, '/');
    }

    const newPost = await postModel.createPost(userId, content, imageUrl);
    res.status(201).json({ message: 'Gönderi paylaşıldı!', post: newPost });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Gönderi oluşturulurken hata oluştu.' });
  }
};

const getPosts = async (req, res) => {
  try {
    const currentUserId = req.user.id; // Uygulamayı kullanan kişinin ID'si (Kendi beğenilerini görebilsin diye)
    const posts = await postModel.getAllPosts(currentUserId);
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Gönderiler çekilirken hata oluştu.' });
  }
};

module.exports = { createPost, getPosts };
