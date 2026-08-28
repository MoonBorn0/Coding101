import { create } from 'zustand';
import api from '../api/axios';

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

interface BoardStore {
  boards: Board[];
  currentBoard: Board | null;
  fetchBoards: () => Promise<void>;
  fetchBoard: (id: number) => Promise<void>;
  createBoard: (title: string) => Promise<void>;
  createList: (boardId: number, title: string) => Promise<void>;
  createCard: (listId: number, title: string, description?: string) => Promise<void>;
  moveCardOptimistic: (cardId: number, sourceListId: number, targetListId: number, newOrder: number) => void;
  syncCardMove: (cardId: number, sourceListId: number, targetListId: number, newOrder: number) => Promise<void>;
}

export const useBoardStore = create<BoardStore>((set, get) => ({
  boards: [],
  currentBoard: null,

  fetchBoards: async () => {
    try {
      const response = await api.get('/boards');
      set({ boards: response.data });
    } catch (error) {
      console.error('Boardlar çekilemedi', error);
    }
  },

  fetchBoard: async (id: number) => {
    try {
      const response = await api.get('/boards');
      const board = response.data.find((b: Board) => b.id === id);
      set({ currentBoard: board || null });
    } catch (error) {
      console.error('Board çekilemedi', error);
    }
  },

  createBoard: async (title: string) => {
    try {
      await api.post('/boards', { title });
      get().fetchBoards();
    } catch (error) {
      console.error('Board oluşturulamadı', error);
    }
  },

  createList: async (boardId: number, title: string) => {
    try {
      await api.post('/lists', { title, boardId });
      get().fetchBoard(boardId);
    } catch (error) {
      console.error('Liste oluşturulamadı', error);
    }
  },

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

  moveCardOptimistic: (cardId, sourceListId, targetListId, newOrder) => {
    set((state) => {
      if (!state.currentBoard) return state;

      const newBoard = { ...state.currentBoard };
      const sourceList = newBoard.lists.find((l) => l.id === sourceListId);
      const targetList = newBoard.lists.find((l) => l.id === targetListId);

      if (!sourceList || !targetList) return state;

      const cardIndex = sourceList.cards.findIndex((c) => c.id === cardId);
      if (cardIndex === -1) return state;

      const [card] = sourceList.cards.splice(cardIndex, 1);
      card.listId = targetListId;
      card.order = newOrder;

      targetList.cards.splice(newOrder, 0, card);

      // Re-order target list cards
      targetList.cards.forEach((c, index) => {
        c.order = index;
      });

      return { currentBoard: newBoard };
    });
  },

  syncCardMove: async (cardId, sourceListId, targetListId, newOrder) => {
    try {
      await api.put(`/cards/${cardId}/move`, { sourceListId, targetListId, newOrder });
    } catch (error) {
      console.error('Kart taşınamadı', error);
      // Hata durumunda board'u sunucudan tekrar çek
      const currentBoard = get().currentBoard;
      if (currentBoard) {
        get().fetchBoard(currentBoard.id);
      }
    }
  },
}));
