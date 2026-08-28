import { Response } from 'express';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth';

export const getBoards = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Kullanıcı kimliği bulunamadı' });
      return;
    }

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
      orderBy: { createdAt: 'desc' },
    });

    res.json(boards);
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

export const createBoard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { title } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Kullanıcı kimliği bulunamadı' });
      return;
    }

    if (!title) {
      res.status(400).json({ error: 'Pano başlığı zorunludur' });
      return;
    }

    const board = await prisma.board.create({
      data: {
        title,
        userId,
      },
      include: {
        lists: true,
      }
    });

    res.status(201).json(board);
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

export const deleteBoard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const boardId = parseInt(req.params.id);

    if (!userId) {
      res.status(401).json({ error: 'Kullanıcı kimliği bulunamadı' });
      return;
    }

    const board = await prisma.board.findUnique({ where: { id: boardId } });
    
    if (!board || board.userId !== userId) {
      res.status(404).json({ error: 'Pano bulunamadı veya yetkiniz yok' });
      return;
    }

    // Cascade silme işlemi (Board silinince Listeler ve Kartlar da silinmeli)
    // Bunun için transaction kullanabiliriz
    await prisma.$transaction([
      prisma.card.deleteMany({
        where: { list: { boardId } }
      }),
      prisma.list.deleteMany({
        where: { boardId }
      }),
      prisma.board.delete({
        where: { id: boardId }
      })
    ]);

    res.json({ message: 'Pano başarıyla silindi' });
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};
