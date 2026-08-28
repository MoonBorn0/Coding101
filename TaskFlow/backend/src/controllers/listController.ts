import { Response } from 'express';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth';

export const createList = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, boardId } = req.body;
    const userId = req.user?.userId;

    if (!title || !boardId) {
      res.status(400).json({ error: 'Başlık ve pano kimliği zorunludur' });
      return;
    }

    // Pano sahibini doğrula
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board || board.userId !== userId) {
      res.status(404).json({ error: 'Pano bulunamadı veya yetkisiz' });
      return;
    }

    // En son sırayı (order) bul
    const lastList = await prisma.list.findFirst({
      where: { boardId },
      orderBy: { order: 'desc' },
    });
    const newOrder = lastList ? lastList.order + 1 : 0;

    const list = await prisma.list.create({
      data: {
        title,
        boardId,
        order: newOrder,
      },
      include: { cards: true }
    });

    res.status(201).json(list);
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

export const updateList = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const listId = parseInt(req.params.id);
    const { title } = req.body;
    const userId = req.user?.userId;

    const list = await prisma.list.findUnique({
      where: { id: listId },
      include: { board: true }
    });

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

    await prisma.$transaction([
      prisma.card.deleteMany({ where: { listId } }),
      prisma.list.delete({ where: { id: listId } })
    ]);

    res.json({ message: 'Liste silindi' });
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

export const reorderLists = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const boardId = parseInt(req.params.boardId);
    const { items } = req.body; // [{ id: 1, order: 0 }, { id: 2, order: 1 }]
    const userId = req.user?.userId;

    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board || board.userId !== userId) {
      res.status(404).json({ error: 'Pano bulunamadı veya yetkisiz' });
      return;
    }

    // Her listeyi yeni sırasıyla güncelle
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
