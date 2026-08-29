import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShoppingCart, LogIn } from 'lucide-react';

const StorefrontLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-blue-600 tracking-tight">
            ECommerce
          </Link>
          
          <div className="flex items-center gap-6">
            <Link to="/cart" className="relative text-gray-600 hover:text-blue-600">
              <ShoppingCart className="w-6 h-6" />
              <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                0
              </span>
            </Link>
            <Link to="/login" className="flex items-center gap-2 text-gray-600 hover:text-blue-600">
              <LogIn className="w-5 h-5" />
              <span className="hidden sm:inline">Giriş Yap</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content (Child routes will render here inside Outlet) */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500">
          &copy; {new Date().getFullYear()} ECommerce. Tüm hakları saklıdır.
        </div>
      </footer>
    </div>
  );
};

export default StorefrontLayout;
