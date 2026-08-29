import { Request, Response } from 'express';
import { prisma } from '../db';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    // Toplam kullanıcı sayısı (Müşteriler)
    const totalCustomers = await prisma.user.count({
      where: { role: 'CUSTOMER' }
    });

    // Toplam ürün sayısı
    const totalProducts = await prisma.product.count();

    // Toplam sipariş sayısı ve Toplam gelir
    const orders = await prisma.order.findMany({
      select: { totalAmount: true }
    });
    
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

    // Kategoriye göre ürün dağılımı (Pie chart için)
    const categories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } }
    });
    const productsByCategory = categories.map(cat => ({
      name: cat.name,
      value: cat._count.products
    }));

    // Son 7 günün satış verileri (Line/Bar chart için basit bir gruplama örneği)
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    const recentOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: new Date(new Date().setDate(new Date().getDate() - 7)) }
      },
      select: { createdAt: true, totalAmount: true }
    });

    const salesData = last7Days.map(dateStr => {
      const dayOrders = recentOrders.filter(o => o.createdAt.toISOString().startsWith(dateStr));
      const amount = dayOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      return { date: dateStr, amount };
    });

    res.json({
      summary: {
        totalCustomers,
        totalProducts,
        totalOrders,
        totalRevenue
      },
      charts: {
        productsByCategory,
        salesData
      }
    });

  } catch (error) {
    res.status(500).json({ error: 'Analitik veriler getirilemedi.' });
  }
};
