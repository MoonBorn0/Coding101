import { Response } from 'express';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth';

// Pano içerisinde yeni bir liste (To Do, Doing, Done vb.) oluşturur.
export const createList = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, boardId } = req.body;
    const userId = req.user?.userId;

    if (!title || !boardId) {
      res.status(400).json({ error: 'Başlık ve pano kimliği zorunludur' });
      return;
    }

    // Listeyi oluşturacağımız panonun bize (giriş yapan kullanıcıya) ait olup olmadığını doğrularız.
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board || board.userId !== userId) {
      res.status(404).json({ error: 'Pano bulunamadı veya yetkisiz' });
      return;
    }

    // O panodaki mevcut en yüksek sıra (order) numarasına sahip listeyi buluruz.
    // Böylece yeni eklenen listenin order değerini, mevcudun bir fazlası yaparak onu en sona koyarız.
    const lastList = await prisma.list.findFirst({
      where: { boardId },
      orderBy: { order: 'desc' },
    });
    const newOrder = lastList ? lastList.order + 1 : 0; // Eğer pano boşsa 0'dan başlat.

    const list = await prisma.list.create({
      data: {
        title,
        boardId,
        order: newOrder,
      },
      include: { cards: true } // Eklenen listeyi geri dönerken, olası boş 'cards' dizisini de döner
    });

    res.status(201).json(list);
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

// Liste adını (title) güncelleme (düzenleme) işlemi
export const updateList = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const listId = parseInt(req.params.id);
    const { title } = req.body;
    const userId = req.user?.userId;

    const list = await prisma.list.findUnique({
      where: { id: listId },
      include: { board: true }
    });

    // Liste yoksa veya listenin ait olduğu pano başka bir kullanıcıyaysa engelle
    if (!list || list.board.userId !== userId) {
      res.status(404).json({ error: 'Liste bulunamadı veya yetkisiz' });
      return;
    }

    const updatedList = await prisma.list.update({
      where: { id: listId },
      data: { title },
      include: { cards: true }
    });

    res.json(updatedList);
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

// Liste silme işlemi
export const deleteList = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const listId = parseInt(req.params.id);
    const userId = req.user?.userId;

    const list = await prisma.list.findUnique({
      where: { id: listId },
      include: { board: true }
    });

    if (!list || list.board.userId !== userId) {
      res.status(404).json({ error: 'Liste bulunamadı veya yetkisiz' });
      return;
    }

    // Listeyi sildiğimizde, içindeki tüm kartlar da Transaction ile birlikte silinmeli (Orphaned kayıt kalmamalı).
    await prisma.$transaction([
      prisma.card.deleteMany({ where: { listId } }),
      prisma.list.delete({ where: { id: listId } })
    ]);

    res.json({ message: 'Liste silindi' });
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

// Listelerin pano içindeki sıralamasını (sürükle bırak sonrasında) toplu güncelleme (Eğer frontend list drag-drop destekliyorsa)
export const reorderLists = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const boardId = parseInt(req.params.boardId);
    // items: frontend'den gelen [{ id: 1, order: 0 }, { id: 2, order: 1 }] şeklinde güncel sıralama listesi
    const { items } = req.body; 
    const userId = req.user?.userId;

    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board || board.userId !== userId) {
      res.status(404).json({ error: 'Pano bulunamadı veya yetkisiz' });
      return;
    }

    // Her listeyi yeni sırasıyla (order) topluca güncelle (transaction kullanarak güvenliği sağla)
    await prisma.$transaction(
      items.map((item: { id: number; order: number }) =>
        prisma.list.update({
          where: { id: item.id },
          data: { order: item.order },
        })
      )
    );

    res.json({ message: 'Listeler yeniden sıralandı' });
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};
