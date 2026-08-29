import { Response } from 'express';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth';

// Kullanıcının panolarını (boards) listeleme işlemi
export const getBoards = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    // Güvenlik: Eğer auth katmanını geçip gelse bile userId yoksa işlemi reddet
    if (!userId) {
      res.status(401).json({ error: 'Kullanıcı kimliği bulunamadı' });
      return;
    }

    // Kullanıcının tüm panolarını veritabanından çek.
    // Pano içindeki listeleri (lists) ve o listelere ait kartları (cards) da "include" ederek birlikte getir.
    // Listeleri ve kartları kendi `order` değerlerine göre küçükten büyüğe sırala.
    const boards = await prisma.board.findMany({
      where: { userId },
      include: {
        lists: {
          orderBy: { order: 'asc' },
          include: {
            cards: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' }, // En son oluşturulan pano en üstte (veya en önde) gelsin
    });

    res.json(boards); // Json olarak cevap dön
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

// Yeni bir pano (board) oluşturma işlemi
export const createBoard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { title } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Kullanıcı kimliği bulunamadı' });
      return;
    }

    // Pano başlığı girilmiş mi kontrol et
    if (!title) {
      res.status(400).json({ error: 'Pano başlığı zorunludur' });
      return;
    }

    // Pano veritabanında oluşturuluyor.
    const board = await prisma.board.create({
      data: {
        title,
        userId,
      },
      include: {
        lists: true,
      }
    });

    // 201: Created (Oluşturuldu) durum kodu ile veriyi döndürüyoruz.
    res.status(201).json(board);
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

// Pano silme işlemi
export const deleteBoard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const boardId = parseInt(req.params.id); // URL'den id'yi alıp Integer'a (Sayıya) çevirir

    if (!userId) {
      res.status(401).json({ error: 'Kullanıcı kimliği bulunamadı' });
      return;
    }

    // Veritabanından o panoyu çekiyoruz
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    
    // Pano yoksa veya pano başka bir kullanıcıya aitse (yetkisiz işlem girişimi) hata fırlat
    if (!board || board.userId !== userId) {
      res.status(404).json({ error: 'Pano bulunamadı veya yetkiniz yok' });
      return;
    }

    // Cascade silme işlemi (Pano silinince içindeki Listeler ve Kartlar da silinmeli)
    // "$transaction" özelliği: İşlemlerden herhangi biri başarısız olursa, hiçbiri gerçekleşmez (Rollback).
    // Tüm işlemlerin aynı anda ve sorunsuz tamamlanmasını garantiler.
    await prisma.$transaction([
      prisma.card.deleteMany({
        where: { list: { boardId } } // Panoya ait tüm listelerdeki tüm kartları sil
      }),
      prisma.list.deleteMany({
        where: { boardId } // Panoya ait tüm listeleri sil
      }),
      prisma.board.delete({
        where: { id: boardId } // Son olarak panonun kendisini sil
      })
    ]);

    res.json({ message: 'Pano başarıyla silindi' });
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};
