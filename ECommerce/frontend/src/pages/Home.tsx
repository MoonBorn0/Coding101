import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShoppingCart } from 'lucide-react';
import api from '../api/axios';
import { useCartStore } from '../store/useCartStore';

const fetchProducts = async (categoryId?: number) => {
  const url = categoryId ? `/products?categoryId=${categoryId}&limit=100` : '/products?limit=100';
  const { data } = await api.get(url);
  return data.data; // Backend'den dönen { data: [...], meta: {...} }
};

const fetchCategories = async () => {
  const { data } = await api.get('/categories');
  return data;
};

const Home: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const addToCart = useCartStore((state) => state.addToCart);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ['storefrontProducts', selectedCategory],
    queryFn: () => fetchProducts(selectedCategory),
  });

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar: Categories */}
      <aside className="w-full md:w-64 flex-shrink-0">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 sticky top-24">
          <h2 className="text-lg font-bold text-gray-800 mb-4 uppercase tracking-wider text-sm">Kategoriler</h2>
          <ul className="space-y-2">
            <li>
              <button 
                onClick={() => setSelectedCategory(undefined)}
                className={`w-full text-left px-3 py-2 rounded-md transition-colors ${!selectedCategory ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Tüm Ürünler
              </button>
            </li>
            {categories?.map((cat: any) => (
              <li key={cat.id}>
                <button 
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full text-left px-3 py-2 rounded-md transition-colors ${selectedCategory === cat.id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Main Content: Products Grid */}
      <div className="flex-1">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(n => (
              <div key={n} className="bg-white h-72 rounded-lg shadow-sm border border-gray-100 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div>
            {products?.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-lg border border-gray-100">
                <p className="text-gray-500 text-lg">Bu kategoride henüz ürün bulunmuyor.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products?.map((prod: any) => (
                  <div key={prod.id} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden group hover:shadow-md transition-shadow">
                    <div className="aspect-[4/3] bg-gray-100 relative">
                      {prod.imageUrl ? (
                        <img src={`http://localhost:3000${prod.imageUrl}`} alt={prod.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">Görsel Yok</div>
                      )}
                      
                      {/* Hover Actions */}
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => addToCart(prod)}
                          disabled={prod.stock === 0}
                          className="bg-white text-gray-900 px-4 py-2 rounded-full font-medium flex items-center gap-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transform translate-y-4 group-hover:translate-y-0 transition-all"
                        >
                          <ShoppingCart className="w-4 h-4" /> 
                          {prod.stock === 0 ? 'Stokta Yok' : 'Sepete Ekle'}
                        </button>
                      </div>
                    </div>
                    
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-xs text-blue-600 font-medium uppercase tracking-wider mb-1">{prod.category?.name}</p>
                          <h3 className="font-bold text-gray-900 line-clamp-1">{prod.name}</h3>
                        </div>
                        <span className="font-bold text-lg text-gray-900 whitespace-nowrap ml-2">{prod.price} TL</span>
                      </div>
                      <p className="text-gray-500 text-sm line-clamp-2 mt-2">{prod.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
