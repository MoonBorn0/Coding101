import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit2, Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import api from '../../api/axios';

const fetchProducts = async ({ queryKey }: any) => {
  const [_key, { page, search }] = queryKey;
  const { data } = await api.get(`/products?page=${page}&limit=10&search=${search || ''}`);
  return data;
};

const Products: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  // useForm: Form state yönetimi ve validasyon (React Hook Form)
  const { register, handleSubmit, reset, setValue } = useForm();

  const { data, isLoading } = useQuery({
    queryKey: ['products', { page, search }],
    queryFn: fetchProducts,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data;
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      if (editingProduct) {
        return api.put(`/products/${editingProduct.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      return api.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      closeModal();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });

  const openModal = (product?: any) => {
    if (product) {
      setEditingProduct(product);
      setValue('name', product.name);
      setValue('description', product.description);
      setValue('price', product.price);
      setValue('stock', product.stock);
      setValue('categoryId', product.categoryId);
    } else {
      setEditingProduct(null);
      reset();
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    reset();
  };

  const onSubmit = (data: any) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description || '');
    formData.append('price', data.price);
    formData.append('stock', data.stock);
    formData.append('categoryId', data.categoryId);
    if (data.image && data.image.length > 0) {
      formData.append('image', data.image[0]);
    }
    
    saveMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-3xl font-bold text-gray-800">Ürünler</h1>
        
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <input 
              type="text"
              placeholder="Ürün Ara..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-2 border rounded-md"
            />
            <Search className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
          </div>
          <button 
            onClick={() => openModal()}
            className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Ürün Ekle
          </button>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
              <th className="px-6 py-4 font-medium">Resim</th>
              <th className="px-6 py-4 font-medium">Ürün Adı</th>
              <th className="px-6 py-4 font-medium">Kategori</th>
              <th className="px-6 py-4 font-medium">Fiyat</th>
              <th className="px-6 py-4 font-medium">Stok</th>
              <th className="px-6 py-4 font-medium text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
               <tr><td colSpan={6} className="text-center py-4">Yükleniyor...</td></tr>
            ) : data?.data.map((prod: any) => (
              <tr key={prod.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  {prod.imageUrl ? (
                    <img src={`http://localhost:3000${prod.imageUrl}`} alt={prod.name} className="w-12 h-12 object-cover rounded" />
                  ) : (
                    <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center text-gray-400 text-xs">Görsel Yok</div>
                  )}
                </td>
                <td className="px-6 py-4 font-medium text-gray-800">{prod.name}</td>
                <td className="px-6 py-4 text-gray-500">{prod.category?.name}</td>
                <td className="px-6 py-4 text-gray-800">{prod.price} TL</td>
                <td className="px-6 py-4 text-gray-800">
                  <span className={`px-2 py-1 rounded text-xs ${prod.stock > 10 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {prod.stock} Adet
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => openModal(prod)} className="text-blue-500 hover:text-blue-700 mx-2">
                    <Edit2 className="w-5 h-5 inline" />
                  </button>
                  <button onClick={() => deleteMutation.mutate(prod.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 className="w-5 h-5 inline" />
                  </button>
                </td>
              </tr>
            ))}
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto pt-20 pb-10">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6">
            <h2 className="text-xl font-bold mb-4">{editingProduct ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Ürün Adı</label>
                <input type="text" {...register('name', { required: true })} className="mt-1 block w-full border rounded-md p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Açıklama</label>
                <textarea {...register('description')} className="mt-1 block w-full border rounded-md p-2" rows={3}></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Fiyat (TL)</label>
                  <input type="number" step="0.01" {...register('price', { required: true })} className="mt-1 block w-full border rounded-md p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Stok Miktarı</label>
                  <input type="number" {...register('stock', { required: true })} className="mt-1 block w-full border rounded-md p-2" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Kategori</label>
                <select {...register('categoryId', { required: true })} className="mt-1 block w-full border rounded-md p-2">
                  <option value="">Kategori Seçin</option>
                  {categories?.map((cat: any) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Ürün Görseli</label>
                <input type="file" accept="image/*" {...register('image')} className="mt-1 block w-full" />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50">İptal</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                  {editingProduct ? 'Güncelle' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
