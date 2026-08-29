import { create } from 'zustand';

export interface CartItem {
  product: {
    id: number;
    name: string;
    price: number;
    imageUrl?: string;
  };
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addToCart: (product: CartItem['product']) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  getTotalAmount: () => number;
  getTotalItems: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  // Başlangıçta sepet boş
  items: [],
  
  // Sepete ürün ekleme fonksiyonu
  addToCart: (product) => {
    set((state) => {
      // Ürün zaten sepette var mı kontrol et
      const existingItem = state.items.find(item => item.product.id === product.id);
      
      if (existingItem) {
        // Varsa miktarını (quantity) 1 artır
        return {
          items: state.items.map(item =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }
      // Yoksa yeni ürün olarak ekle (başlangıç miktarı: 1)
      return { items: [...state.items, { product, quantity: 1 }] };
    });
  },

  // Sepetten tamamen ürün silme
  removeFromCart: (productId) => {
    set((state) => ({
      items: state.items.filter(item => item.product.id !== productId),
    }));
  },

  // Ürün miktarını (artı/eksi butonlarıyla) güncelleme
  updateQuantity: (productId, quantity) => {
    set((state) => ({
      items: state.items.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      ),
    }));
  },

  // Sipariş sonrası veya istenildiğinde sepeti tamamen boşaltma
  clearCart: () => {
    set({ items: [] });
  },

  // Sepetteki ürünlerin toplam fiyatını hesaplar
  getTotalAmount: () => {
    const { items } = get();
    return items.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  },
  
  // Sepetteki toplam ürün adedini (Header'daki badge için) hesaplar
  getTotalItems: () => {
    const { items } = get();
    return items.reduce((total, item) => total + item.quantity, 0);
  }
}));
