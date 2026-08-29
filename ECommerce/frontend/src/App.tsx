import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Layouts
import StorefrontLayout from './layouts/StorefrontLayout';
import AdminLayout from './layouts/AdminLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/admin/Dashboard';
import Categories from './pages/admin/Categories';
import Products from './pages/admin/Products';
import Orders from './pages/admin/Orders';

function App() {
  return (
    <Router>
      <Routes>
        
        {/* Ortak Login Sayfası */}
        <Route path="/login" element={<Login />} />

        {/* 1. MÜŞTERİ VİTRİNİ (Storefront) - Navbar ve Sepet içerir */}
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<Home />} />
          {/* Gelecek sayfalar: /cart, /checkout, /profile */}
        </Route>

        {/* 2. ADMİN PANELİ - Sidebar içerir */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="categories" element={<Categories />} />
          <Route path="products" element={<Products />} />
          <Route path="orders" element={<Orders />} />
        </Route>

      </Routes>
    </Router>
  );
}

export default App;
