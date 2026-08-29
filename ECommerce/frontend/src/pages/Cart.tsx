import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import api from '../api/axios';

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { items, removeFromCart, updateQuantity, getTotalAmount, clearCart } = useCartStore();
  const [errorMsg, setErrorMsg] = useState('');
  
  const token = localStorage.getItem('token');

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      // Backend'e gönderilecek items objesi
      const orderData = {
        items: items.map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        }))
      };
      const { data } = await api.post('/orders', orderData);
      return data;
    },
    onSuccess: () => {
      clearCart();
      navigate('/profile', { state: { message: 'Siparişiniz başarıyla alındı!' } });
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || 'Sipariş verilirken bir hata oluştu.');
    }
  });

  const handleCheckout = () => {
    if (!token) {
      navigate('/login', { state: { returnTo: '/cart' } });
      return;
    }
    checkoutMutation.mutate();
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-lg shadow-sm border border-gray-100 min-h-[500px]">
        <div className="w-24 h-24 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Sepetiniz Boş</h2>
        <p className="text-gray-500 mb-8">Henüz sepetinize bir ürün eklemediniz.</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-blue-600 text-white px-8 py-3 rounded-full hover:bg-blue-700 font-medium transition-colors"
        >
          Alışverişe Başla
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Cart Items */}
      <div className="flex-1 space-y-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Sepetiniz ({items.length} Ürün)</h1>
        
        {items.map(item => (
          <div key={item.product.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-24 h-24 bg-gray-100 rounded flex-shrink-0">
              {item.product.imageUrl ? (
                <img src={`http://localhost:3000${item.product.imageUrl}`} alt={item.product.name} className="w-full h-full object-cover rounded" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">Yok</div>
              )}
            </div>
            
            <div className="flex-1">
              <h3 className="font-bold text-gray-800 text-lg">{item.product.name}</h3>
              <p className="text-blue-600 font-bold mt-1">{item.product.price} TL</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-gray-300 rounded-md">
                <button 
                  onClick={() => item.quantity > 1 ? updateQuantity(item.product.id, item.quantity - 1) : removeFromCart(item.product.id)}
                  className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-l-md"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center font-medium text-gray-800">{item.quantity}</span>
                <button 
                  onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                  className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-r-md"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              
              <button 
                onClick={() => removeFromCart(item.product.id)}
                className="p-2 text-red-500 hover:bg-red-50 rounded-md transition-colors"
                title="Sepetten Çıkar"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <div className="w-full lg:w-80">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 sticky top-24">
          <h2 className="text-lg font-bold text-gray-800 mb-6">Sipariş Özeti</h2>
          
          <div className="space-y-4 text-gray-600 mb-6">
            <div className="flex justify-between">
              <span>Ara Toplam</span>
              <span className="font-medium">{getTotalAmount()} TL</span>
            </div>
            <div className="flex justify-between">
              <span>Kargo Ücreti</span>
              <span className="font-medium text-green-600">Ücretsiz</span>
            </div>
            <div className="border-t border-gray-200 pt-4 flex justify-between items-center text-lg font-bold text-gray-900">
              <span>Toplam</span>
              <span className="text-blue-600">{getTotalAmount()} TL</span>
            </div>
          </div>
          
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm">
              {errorMsg}
            </div>
          )}

          <button 
            onClick={handleCheckout}
            disabled={checkoutMutation.isPending}
            className="w-full bg-blue-600 text-white py-3 rounded-full hover:bg-blue-700 font-bold text-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
          >
            {checkoutMutation.isPending ? 'İşleniyor...' : (
              <>Siparişi Tamamla <ArrowRight className="w-5 h-5" /></>
            )}
          </button>
          
          {!token && (
            <p className="text-xs text-gray-500 mt-4 text-center">
              Siparişi tamamlamak için giriş yapmanız istenecektir.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cart;
