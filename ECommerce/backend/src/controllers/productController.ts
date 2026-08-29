import { Request, Response } from 'express';
import { prisma } from '../db';

export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    // Sayfalama (Pagination) parametreleri
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    // Arama ve Filtreleme parametreleri
    const search = req.query.search as string;
    const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string) : undefined;

    // Prisma Where (Filtreleme) Objesi
    const whereCondition: any = {};
    if (search) {
      whereCondition.name = {
        contains: search,
        mode: 'insensitive' // Büyük/küçük harf duyarsız arama
      };
    }
    if (categoryId) {
      whereCondition.categoryId = categoryId;
    }

    // Paralel olarak hem toplam ürün sayısını hem de sayfadaki ürünleri çekiyoruz
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where: whereCondition,
        skip,
        take: limit,
        include: { category: true }, // Kategori adını da göstermek için join
        orderBy: { createdAt: 'desc' }
      }),
      prisma.product.count({ where: whereCondition })
    ]);

    res.json({
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Ürünler getirilemedi.' });
  }
};

export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description, price, stock, categoryId } = req.body;
    
    // Yüklenen resmin dosya yolunu alıyoruz (Multer sayesinde req.file dolar)
    // Örn: "uploads/123456-resim.jpg"
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

    if (!name || !price || !categoryId) {
      res.status(400).json({ error: 'Ad, fiyat ve kategori zorunludur.' });
      return;
    }

    const product = await prisma.product.create({
      data: {
        name,
        description: description || '',
        price: parseFloat(price),
        stock: parseInt(stock) || 0,
        categoryId: parseInt(categoryId),
        imageUrl
      }
    });
    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ürün oluşturulamadı.' });
  }
};

export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, categoryId } = req.body;
    
    const dataToUpdate: any = {
      name,
      description,
      price: price ? parseFloat(price) : undefined,
      stock: stock ? parseInt(stock) : undefined,
      categoryId: categoryId ? parseInt(categoryId) : undefined
    };

    if (req.file) {
      dataToUpdate.imageUrl = `/uploads/${req.file.filename}`;
    }

    const product = await prisma.product.update({
      where: { id: Number(id) },
      data: dataToUpdate
    });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Ürün güncellenemedi.' });
  }
};

export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.product.delete({
      where: { id: Number(id) }
    });
    res.json({ message: 'Ürün başarıyla silindi.' });
  } catch (error) {
    res.status(500).json({ error: 'Ürün silinemedi.' });
  }
};

export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
      include: { category: true }
    });
    if (!product) {
      res.status(404).json({ error: 'Ürün bulunamadı.' });
      return;
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Ürün getirilemedi.' });
  }
};
