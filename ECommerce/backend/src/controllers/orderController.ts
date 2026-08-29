import { Request, Response } from 'express';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth';

// Yeni Sipariş Oluşturma (Müşteri)
export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    // items formatı: [{ productId: 1, quantity: 2 }, { productId: 2, quantity: 1 }]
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

    // Her ürünün geçerliliğini ve stok durumunu kontrol et
    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) {
        res.status(404).json({ error: `Ürün bulunamadı (ID: ${item.productId})` });
        return;
      }
      if (product.stock < item.quantity) {
        res.status(400).json({ error: `${product.name} için yeterli stok yok.` });
        return;
      }
      
      // Sipariş anındaki fiyatı sabitle (daha sonra ürün fiyatı değişirse eski siparişler etkilenmez)
      const itemPrice = product.price;
      totalAmount += itemPrice * item.quantity;
      
      orderItemsData.push({
        productId: product.id,
        quantity: item.quantity,
        price: itemPrice
      });
    }

    // İşlemleri (Sipariş oluşturma + Stok düşme) Transaction ile yapıyoruz ki biri başarısız olursa hepsi geri alınsın
    const order = await prisma.$transaction(async (tx) => {
      // 1. Siparişi oluştur
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalAmount,
          orderItems: {
            create: orderItemsData
          }
        },
        include: { orderItems: true }
      });

      // 2. Satılan ürünlerin stoklarını düşür
      for (const item of orderItemsData) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } }
        });
      }

      return newOrder;
    });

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
