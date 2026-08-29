import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';

const fetchOrders = async ({ queryKey }: any) => {
  const [_key, { page }] = queryKey;
  const { data } = await api.get(`/orders/all?page=${page}&limit=10`);
  return data;
};

const Orders: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['adminOrders', { page }],
    queryFn: fetchOrders,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number, status: string }) => api.put(`/orders/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
    }
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">Bekliyor</span>;
      case 'SHIPPED': return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">Kargolandı</span>;
      case 'DELIVERED': return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">Teslim Edildi</span>;
      case 'CANCELLED': return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">İptal Edildi</span>;
      default: return <span>{status}</span>;
    }
  };

  if (isLoading) return <div className="p-4">Yükleniyor...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Sipariş Yönetimi</h1>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
              <th className="px-6 py-4 font-medium">Sipariş ID</th>
              <th className="px-6 py-4 font-medium">Müşteri</th>
              <th className="px-6 py-4 font-medium">Tutar</th>
              <th className="px-6 py-4 font-medium">Tarih</th>
              <th className="px-6 py-4 font-medium">Durum</th>
              <th className="px-6 py-4 font-medium text-right">Durum Güncelle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data?.data.map((order: any) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-800">#{order.id}</td>
                <td className="px-6 py-4 text-gray-600">
                  <div>{order.user?.name || '-'}</div>
                  <div className="text-xs text-gray-400">{order.user?.email}</div>
                </td>
                <td className="px-6 py-4 text-gray-800 font-medium">{order.totalAmount} TL</td>
                <td className="px-6 py-4 text-gray-500 text-sm">
                  {new Date(order.createdAt).toLocaleString('tr-TR')}
                </td>
                <td className="px-6 py-4">
                  {getStatusBadge(order.status)}
                </td>
                <td className="px-6 py-4 text-right">
                  <select 
                    value={order.status}
                    onChange={(e) => updateStatusMutation.mutate({ id: order.id, status: e.target.value })}
                    className="border border-gray-300 rounded px-2 py-1 text-sm bg-white"
                  >
                    <option value="PENDING">Bekliyor</option>
                    <option value="SHIPPED">Kargolandı</option>
                    <option value="DELIVERED">Teslim Edildi</option>
                    <option value="CANCELLED">İptal Edildi</option>
                  </select>
                </td>
              </tr>
            ))}
            {data?.data.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-gray-500">Sipariş bulunamadı.</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination Controls */}
        {data?.meta && (
          <div className="p-4 border-t flex justify-between items-center bg-gray-50">
            <span className="text-sm text-gray-500">
              Toplam {data.meta.total} kayıttan {(page - 1) * 10 + 1} - {Math.min(page * 10, data.meta.total)} arası gösteriliyor.
            </span>
            <div className="flex gap-2">
              <button 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 border rounded hover:bg-gray-200 disabled:opacity-50"
              >
                Önceki
              </button>
              <button 
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 border rounded hover:bg-gray-200 disabled:opacity-50"
              >
                Sonraki
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
