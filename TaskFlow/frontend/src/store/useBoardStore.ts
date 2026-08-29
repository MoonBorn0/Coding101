import { create } from 'zustand';
import api from '../api/axios';

// Tip Tanımlamaları (TypeScript Interfaces)
export interface Card {
  id: number;
  title: string;
  description: string | null;
  listId: number;
  order: number;
}

export interface List {
  id: number;
  title: string;
  boardId: number;
  order: number;
  cards: Card[];
}

export interface Board {
  id: number;
  title: string;
  lists: List[];
}

// Zustand Store'unun durum (state) yapısını ve içereceği fonksiyonları (actions) tanımlıyoruz.
interface BoardStore {
  boards: Board[];                  // Kullanıcının sahip olduğu tüm panoların listesi
  currentBoard: Board | null;       // O an görüntülenen (içine girilmiş) aktif pano detayları
  fetchBoards: () => Promise<void>; // Tüm panoları backend'den çeken fonksiyon
  fetchBoard: (id: number) => Promise<void>; // Tek bir panonun detayını listeler ve kartlarla çeken fonksiyon
  createBoard: (title: string) => Promise<void>; // Yeni pano ekleme
  createList: (boardId: number, title: string) => Promise<void>; // Panoya liste ekleme
  createCard: (listId: number, title: string, description?: string) => Promise<void>; // Listeye kart ekleme
  
  // Sürükle bırak sonrası, veritabanı yanıtını beklemeden UI'da anında kartı taşımak için (Optimistic UI)
  moveCardOptimistic: (cardId: number, sourceListId: number, targetListId: number, newOrder: number) => void;
  // Taşınan kartın yeni bilgisini backend'e gönderen asıl istek fonksiyonu
  syncCardMove: (cardId: number, sourceListId: number, targetListId: number, newOrder: number) => Promise<void>;
}

// "Zustand" kütüphanesi ile global bir durum yönetimi (store) oluşturuyoruz. Redux'a benzer ancak çok daha basittir.
export const useBoardStore = create<BoardStore>((set, get) => ({
  boards: [],
  currentBoard: null,

  // Backend'e gidip '/boards' adresinden kullanıcının panolarını çeker ve 'boards' state'ine kaydeder
  fetchBoards: async () => {
    try {
      const response = await api.get('/boards');
      set({ boards: response.data });
    } catch (error) {
      console.error('Boardlar çekilemedi', error);
    }
  },

  // Tek bir panonun detaylı verisini çekip 'currentBoard' state'ine kaydeder (BoardView.tsx ekranı için)
  fetchBoard: async (id: number) => {
    try {
      const response = await api.get('/boards');
      const board = response.data.find((b: Board) => b.id === id);
      set({ currentBoard: board || null });
    } catch (error) {
      console.error('Board çekilemedi', error);
    }
  },

  // Yeni pano oluşturur ve başarılı olursa listeyi güncellemek için fetchBoards() fonksiyonunu yeniden tetikler
  createBoard: async (title: string) => {
    try {
      await api.post('/boards', { title });
      get().fetchBoards();
    } catch (error) {
      console.error('Board oluşturulamadı', error);
    }
  },

  // Seçili panoya yeni bir liste ekler ve başarılı olursa o panonun detayını (currentBoard) yeniden çeker
  createList: async (boardId: number, title: string) => {
    try {
      await api.post('/lists', { title, boardId });
      get().fetchBoard(boardId);
    } catch (error) {
      console.error('Liste oluşturulamadı', error);
    }
  },

  // Seçili listeye yeni kart ekler ve ardından board verisini yeniler
  createCard: async (listId: number, title: string, description?: string) => {
    try {
      await api.post('/cards', { title, listId, description });
      const currentBoard = get().currentBoard;
      if (currentBoard) {
        get().fetchBoard(currentBoard.id);
      }
    } catch (error) {
      console.error('Kart oluşturulamadı', error);
    }
  },

  // Optimistic UI: Kullanıcı kartı bıraktığı an tarayıcıda (State'de) kartı doğrudan yeni yerine taşırız.
  // Bu işlem backend yanıtı beklenmediği için sürükle-bırakın anında (gecikmesiz) gerçekleşiyormuş hissini verir.
  moveCardOptimistic: (cardId, sourceListId, targetListId, newOrder) => {
    set((state) => {
      if (!state.currentBoard) return state;

      // Orijinal objeyi bozmamak için kopyasını (shallow copy) alıyoruz
      const newBoard = { ...state.currentBoard };
      const sourceList = newBoard.lists.find((l) => l.id === sourceListId);
      const targetList = newBoard.lists.find((l) => l.id === targetListId);

      if (!sourceList || !targetList) return state;

      const cardIndex = sourceList.cards.findIndex((c) => c.id === cardId);
      if (cardIndex === -1) return state;

      // 1. Kartı eski (kaynak) listeden çıkar (splice)
      const [card] = sourceList.cards.splice(cardIndex, 1);
      
      // 2. Kartın referans bilgilerini yeni hedef listeye göre güncelle
      card.listId = targetListId;
      card.order = newOrder;

      // 3. Kartı yeni (hedef) listeye, hedeflenen yeni sıraya (newOrder) yerleştir
      targetList.cards.splice(newOrder, 0, card);

      // 4. Hedef listedeki tüm kartların `order` özelliğini indekslerine göre baştan düzenle
      targetList.cards.forEach((c, index) => {
        c.order = index;
      });

      return { currentBoard: newBoard };
    });
  },

  // "moveCardOptimistic" fonksiyonu ile tarayıcıda taşıdığımız kartın asıl kaydını veritabanında gerçekleştiren API çağrısı
  syncCardMove: async (cardId, sourceListId, targetListId, newOrder) => {
    try {
      await api.put(`/cards/${cardId}/move`, { sourceListId, targetListId, newOrder });
    } catch (error) {
      console.error('Kart taşınamadı', error);
      // Backend'de bir hata olursa veya senkronizasyon başarısız olursa, 
      // bozulan arayüzü düzeltmek için güncel gerçeği (doğru listeyi) sunucudan tekrar çekiyoruz.
      const currentBoard = get().currentBoard;
      if (currentBoard) {
        get().fetchBoard(currentBoard.id);
      }
    }
  },
}));
