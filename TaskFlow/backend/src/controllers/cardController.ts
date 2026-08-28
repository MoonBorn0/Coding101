import { Response } from 'express';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth';

export const createCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, listId } = req.body;
    const userId = req.user?.userId;

    if (!title || !listId) {
      res.status(400).json({ error: 'Başlık ve liste kimliği zorunludur' });
      return;
    }

    const list = await prisma.list.findUnique({
      where: { id: listId },
      include: { board: true }
    });

    if (!list || list.board.userId !== userId) {
      res.status(404).json({ error: 'Liste bulunamadı veya yetkisiz' });
      return;
    }

    const lastCard = await prisma.card.findFirst({
      where: { listId },
      orderBy: { order: 'desc' },
    });
    const newOrder = lastCard ? lastCard.order + 1 : 0;

    const card = await prisma.card.create({
      data: {
        title,
        description,
        listId,
        order: newOrder,
      }
    });

    res.status(201).json(card);
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

export const updateCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cardId = parseInt(req.params.id);
    const { title, description } = req.body;
    const userId = req.user?.userId;

    const card = await prisma.card.findUnique({
      where: { id: cardId },
      include: { list: { include: { board: true } } }
    });

    if (!card || card.list.board.userId !== userId) {
      res.status(404).json({ error: 'Kart bulunamadı veya yetkisiz' });
      return;
    }

    const updatedCard = await prisma.card.update({
      where: { id: cardId },
      data: { title, description }
    });

    res.json(updatedCard);
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

export const deleteCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cardId = parseInt(req.params.id);
    const userId = req.user?.userId;

    const card = await prisma.card.findUnique({
      where: { id: cardId },
      include: { list: { include: { board: true } } }
    });

    if (!card || card.list.board.userId !== userId) {
      res.status(404).json({ error: 'Kart bulunamadı veya yetkisiz' });
      return;
    }

    await prisma.card.delete({ where: { id: cardId } });
    res.json({ message: 'Kart silindi' });
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

export const reorderCards = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const listId = parseInt(req.params.listId);
    const { items } = req.body; // [{ id: 1, order: 0 }, { id: 2, order: 1 }]
    const userId = req.user?.userId;

    const list = await prisma.list.findUnique({
      where: { id: listId },
      include: { board: true }
    });

    if (!list || list.board.userId !== userId) {
      res.status(404).json({ error: 'Liste bulunamadı veya yetkisiz' });
      return;
    }

    await prisma.$transaction(
      items.map((item: { id: number; order: number }) =>
        prisma.card.update({
          where: { id: item.id },
          data: { order: item.order },
        })
      )
    );

    res.json({ message: 'Kartlar yeniden sıralandı' });
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

export const moveCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cardId = parseInt(req.params.id);
    const { sourceListId, targetListId, newOrder } = req.body;
    const userId = req.user?.userId;

    const card = await prisma.card.findUnique({
      where: { id: cardId },
      include: { list: { include: { board: true } } }
    });

    if (!card || card.list.board.userId !== userId) {
      res.status(404).json({ error: 'Kart bulunamadı veya yetkisiz' });
      return;
    }

    const targetList = await prisma.list.findUnique({
      where: { id: targetListId },
      include: { board: true }
    });

    if (!targetList || targetList.board.userId !== userId) {
      res.status(404).json({ error: 'Hedef liste bulunamadı veya yetkisiz' });
      return;
    }

    // Aynı pano içinde mi taşıyoruz?
    if (card.list.board.id !== targetList.board.id) {
      res.status(400).json({ error: 'Kartlar farklı panolara taşınamaz' });
      return;
    }

    // Kartı hedef listeye ve yeni sıraya geçir. 
    // Öncesinde diğer kartların sırasını ayarlamak vs. gerekebilir ama basitlik adına sadece sırayı güncelliyoruz.
    // İdealde hedef listedeki targetOrder ve sonrasındaki kartların order'ı +1 yapılır.
    await prisma.$transaction([
      prisma.card.updateMany({
        where: {
          listId: targetListId,
          order: { gte: newOrder }
        },
        data: {
          order: { increment: 1 }
        }
      }),
      prisma.card.update({
        where: { id: cardId },
        data: {
          listId: targetListId,
          order: newOrder
        }
      })
    ]);

    res.json({ message: 'Kart taşındı' });
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};
