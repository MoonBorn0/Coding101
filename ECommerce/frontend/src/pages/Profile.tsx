import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Package, MapPin, Clock } from 'lucide-react';
import api from '../api/axios';
import { useLocation } from 'react-router-dom';

const fetchMyOrders = async () => {
  const { data } = await api.get('/orders/my-orders');
  return data;
};

const Profile: React.FC = () => {
  const location = useLocation();
  const successMessage = location.state?.message;

  const { data: orders, isLoading } = useQuery({
    queryKey: ['myOrders'],
    queryFn: fetchMyOrders,
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium border border-yellow-200">Hazırlanıyor</span>;
      case 'SHIPPED': return <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium border border-blue-200">Kargoya Verildi</span>;
      case 'DELIVERED': return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium border border-green-200">Teslim Edildi</span>;
      case 'CANCELLED': return <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium border border-red-200">İptal Edildi</span>;
      default: return <span>{status}</span>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {successMessage && (
        <div className="bg-green-50 text-green-800 p-4 rounded-lg border border-green-200 flex items-center gap-3">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">✓</div>
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      <h1 className="text-3xl font-bold text-gray-800 mb-8">Siparişlerim</h1>

      {isLoading ? (
        <div className="text-center py-10">Yükleniyor...</div>
      ) : orders?.length === 0 ? (
        <div className="bg-white p-10 text-center rounded-lg shadow-sm border border-gray-100">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-gray-700">Henüz hiç siparişiniz yok.</h2>
        </div>
      ) : (
        <div className="space-y-6">
          {orders?.map((order: any) => (
            <div key={order.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 border-b border-gray-200 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Sipariş Tarihi</p>
                    <p className="font-medium text-gray-800 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      {new Date(order.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Toplam Tutar</p>
                    <p className="font-medium text-blue-600">{order.totalAmount} TL</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500 font-mono">Sipariş No: #{order.id}</span>
                  {getStatusBadge(order.status)}
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">Teslimat Detayları</h3>
                <div className="space-y-4">
                  {order.orderItems?.map((item: any) => (
                    <div key={item.id} className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-gray-100 rounded flex-shrink-0 overflow-hidden">
                        {item.product.imageUrl ? (
                          <img src={`http://localhost:3000${item.product.imageUrl}`} alt={item.product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">Yok</div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{item.product.name}</p>
                        <p className="text-sm text-gray-500">{item.quantity} adet x {item.price} TL</p>
                      </div>
                      <div className="font-bold text-gray-800">
                        {item.quantity * item.price} TL
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Profile;
