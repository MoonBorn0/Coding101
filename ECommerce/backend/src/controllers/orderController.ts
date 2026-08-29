import { Request, Response } from 'express';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth';

// Yeni Sipariş Oluşturma (Müşteri)
export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // İstek yapan kullanıcının ID'sini auth middleware'inden alıyoruz
    const userId = req.user?.userId;
    // req.body'den sipariş edilecek ürünleri alıyoruz (Örn: [{ productId: 1, quantity: 2 }])
    const { items } = req.body; 

    if (!userId) {
      res.status(401).json({ error: 'Kullanıcı bulunamadı.' });
      return;
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Sipariş edilecek ürün bulunamadı.' });
      return;
    }

    let totalAmount = 0;
    const orderItemsData = [];

    // Her bir ürün için veritabanını kontrol edip stok ve fiyat doğrulamasını yapıyoruz
    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      
      // Ürün veritabanında yoksa işlemi durdur
      if (!product) {
        res.status(404).json({ error: `Ürün bulunamadı (ID: ${item.productId})` });
        return;
      }
      // İstenen miktar mevcut stoktan fazlaysa hata dön (Stok yetersizliği)
      if (product.stock < item.quantity) {
        res.status(400).json({ error: `${product.name} için yeterli stok yok.` });
        return;
      }
      
      // Sipariş anındaki güncel fiyatı sabitleyerek kaydediyoruz (ileride ürün zamlanırsa eski sipariş fiyatları etkilenmesin diye)
      const itemPrice = product.price;
      totalAmount += itemPrice * item.quantity; // Toplam sepet tutarını hesaplıyoruz
      
      // Sipariş kalemlerini hazırlıyoruz
      orderItemsData.push({
        productId: product.id,
        quantity: item.quantity,
        price: itemPrice
      });
    }

    // Prisma Transaction Kullanımı: Sipariş oluşturma ve stoktan düşme işlemlerini TEK BİR İŞLEM paketi içine alıyoruz.
    // Eğer stok düşerken hata çıkarsa sipariş de iptal edilir, sipariş oluşurken hata çıkarsa stok düşmez. Veri tutarlılığı garanti altına alınır.
    const order = await prisma.$transaction(async (tx) => {
      // 1. Siparişi ve sipariş kalemlerini (orderItems) veritabanına kaydet
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalAmount,
          orderItems: {
            create: orderItemsData // İlişkili kayıtları tek hamlede oluşturur
          }
        },
        include: { orderItems: true } // Oluşan siparişi döndürürken kalemleri de içine dahil et
      });

      // 2. Satın alınan her ürünün miktarını mevcut stoktan (decrement) düş
      for (const item of orderItemsData) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } }
        });
      }

      return newOrder;
    });

    // Her şey yolundaysa 201 (Created) koduyla oluşturulan siparişi dön
    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Sipariş oluşturulamadı.' });
  }
};

// Müşterinin kendi siparişlerini görmesi
export const getMyOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Kullanıcı bulunamadı.' });
      return;
    }

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        orderItems: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Siparişler getirilemedi.' });
  }
};

// Admin: Tüm siparişleri getir (Sayfalama destekli)
export const getAllOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        skip,
        take: limit,
        include: {
          user: { select: { id: true, name: true, email: true } },
          orderItems: { include: { product: true } }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.order.count()
    ]);

    res.json({
      data: orders,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Siparişler getirilemedi.' });
  }
};

// Admin: Sipariş durumunu güncelleme (PENDING -> SHIPPED vb.)
export const updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['PENDING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Geçersiz sipariş durumu.' });
      return;
    }

    const order = await prisma.order.update({
      where: { id: Number(id) },
      data: { status }
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Sipariş durumu güncellenemedi.' });
  }
};
