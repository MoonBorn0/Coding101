const cartModel = require('../models/cartModel');

const getMyCart = async (req, res) => {
  try {
    const userId = req.user.id; // Kimliği middleware'den (verifyToken) aldık
    const cartItems = await cartModel.getCartByUserId(userId);
    res.json(cartItems);
  } catch (err) {
    res.status(500).json({ error: 'Sepet getirilemedi' });
  }
};

const addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { product_id, quantity } = req.body;
    if (!product_id) return res.status(400).json({ error: 'Ürün ID (product_id) zorunlu' });
    
    const newItem = await cartModel.addToCart(userId, product_id, quantity || 1);
    res.status(201).json({ message: 'Ürün sepete eklendi!', data: newItem });
  } catch (err) {
    res.status(500).json({ error: 'Sepete eklenirken hata oluştu' });
  }
};

module.exports = { getMyCart, addToCart };
