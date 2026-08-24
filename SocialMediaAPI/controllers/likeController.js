const likeModel = require('../models/likeModel');

const toggleLike = async (req, res) => {
  try {
    const userId = req.user.id;
    const postId = req.params.postId; // URL'den okuyoruz: /likes/5

    try {
      // 1. Aşama: Beğenmeye çalış (INSERT)
      await likeModel.addLike(userId, postId);
      res.json({ message: 'Gönderi beğenildi.' });
    } catch (err) {
      // Eğer '23505' (Unique violation) hatası dönerse, bu kullanıcı bu postu çoktan beğenmiş demektir.
      // O zaman beğeniyi iptal edelim (DELETE).
      if (err.code === '23505') {
        await likeModel.removeLike(userId, postId);
        res.json({ message: 'Beğeni geri çekildi.' });
      } else {
        throw err; // Başka bir DB hatasıysa yakalayıp dışarı at
      }
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Beğeni işlemi başarısız.' });
  }
};

module.exports = { toggleLike };
