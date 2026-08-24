const commentModel = require('../models/commentModel');

const addComment = async (req, res) => {
  try {
    const userId = req.user.id;
    const postId = req.params.postId;
    const { content } = req.body;

    if (!content) return res.status(400).json({ error: 'Yorum içeriği boş olamaz.' });

    const newComment = await commentModel.addComment(userId, postId, content);
    res.status(201).json({ message: 'Yorum eklendi.', comment: newComment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Yorum eklenirken hata oluştu.' });
  }
};

module.exports = { addComment };
