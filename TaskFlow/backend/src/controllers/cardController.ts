import { Response } from 'express';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth';

// Belirtilen liste içerisine yeni bir görev (kart) oluşturur.
export const createCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, listId } = req.body;
    const userId = req.user?.userId;

    if (!title || !listId) {
      res.status(400).json({ error: 'Başlık ve liste kimliği zorunludur' });
      return;
    }

    // Listenin bağlı olduğu panoyu dahil ederek listeyi çek (Böylece pano sahibini kontrol edebiliriz)
    const list = await prisma.list.findUnique({
      where: { id: listId },
      include: { board: true }
    });

    if (!list || list.board.userId !== userId) {
      res.status(404).json({ error: 'Liste bulunamadı veya yetkisiz' });
      return;
    }

    // İlgili liste içerisindeki en son sıradaki (order'ı en yüksek olan) kartı bul
    const lastCard = await prisma.card.findFirst({
      where: { listId },
      orderBy: { order: 'desc' },
    });
    // Yeni eklenen kartın sırasını en sona al (liste boşsa 0 yap)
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

// Kart başlığı ve/veya açıklamasını güncellemek için kullanılır
export const updateCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cardId = parseInt(req.params.id);
    const { title, description } = req.body;
    const userId = req.user?.userId;

    const card = await prisma.card.findUnique({
      where: { id: cardId },
      include: { list: { include: { board: true } } }
    });

    // Pano sahibinden başkası değiştirmesin diye kontrol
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

// Kartı kalıcı olarak siler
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

// Aynı liste içerisindeki kartların birbirleriyle yer değiştirmesi (sıralarının güncellenmesi) durumunda tetiklenir
export const reorderCards = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const listId = parseInt(req.params.listId);
    const { items } = req.body; // Gelen data: [{ id: 1, order: 0 }, { id: 2, order: 1 }]
    const userId = req.user?.userId;

    const list = await prisma.list.findUnique({
      where: { id: listId },
      include: { board: true }
    });

    if (!list || list.board.userId !== userId) {
      res.status(404).json({ error: 'Liste bulunamadı veya yetkisiz' });
      return;
    }

    // Transaction içerisinde tüm kartların `order` değerlerini frontend'den geldiği sırayla kaydet.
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

// Bir kartın bir listeden çıkarılıp BAŞKA bir listeye sürüklenmesi (drag & drop) sonucunda taşınması
export const moveCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cardId = parseInt(req.params.id);
    const { sourceListId, targetListId, newOrder } = req.body; // Hangi listeden (source), Hangi listeye (target), Kaçıncı sıraya (newOrder) düştü?
    const userId = req.user?.userId;

    // 1. Kartı çek
    const card = await prisma.card.findUnique({
      where: { id: cardId },
      include: { list: { include: { board: true } } }
    });

    if (!card || card.list.board.userId !== userId) {
      res.status(404).json({ error: 'Kart bulunamadı veya yetkisiz' });
      return;
    }

    // 2. Hedef listeyi çek
    const targetList = await prisma.list.findUnique({
      where: { id: targetListId },
      include: { board: true }
    });

    if (!targetList || targetList.board.userId !== userId) {
      res.status(404).json({ error: 'Hedef liste bulunamadı veya yetkisiz' });
      return;
    }

    // 3. Aynı pano içinde mi taşıyoruz? Farklı panolara kart sürüklenemez.
    if (card.list.board.id !== targetList.board.id) {
      res.status(400).json({ error: 'Kartlar farklı panolara taşınamaz' });
      return;
    }

    // 4. Kartı hedef listeye ve yeni sıraya geçir. 
    // Öncesinde hedef listedeki, bu yeni sıradan sonraki tüm kartları 1 adım aşağı kaydırıyoruz (order: { increment: 1 })
    // Sonrasında ise taşınan kartı o hedef listenin o aralığına tam oturtuyoruz. (listId: targetListId, order: newOrder)
    await prisma.$transaction([
      prisma.card.updateMany({
        where: {
          listId: targetListId,
          order: { gte: newOrder } // gte = greater than or equal (büyük veya eşit)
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
