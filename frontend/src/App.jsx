import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Storefront from './pages/storefront/Storefront';
import OrderSuccess from './pages/storefront/OrderSuccess';
import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import Categories from './pages/admin/Categories';
import Products from './pages/admin/Products';
import Orders from './pages/admin/Orders';
import OrderDetail from './pages/admin/OrderDetail';
import BusinessProfile from './pages/admin/BusinessProfile';

function ProtectedRoute({ children }) {
  const { seller, loading } = useAuth();
  if (loading) return <div className="p-8 text-sm text-neutral-500">Loading...</div>;
  if (!seller) return <Navigate to="/admin/login" replace />;
  return children;
}

export default function App() {
  const defaultSlug = import.meta.env.VITE_DEFAULT_STORE_SLUG || 'asianstigers';

  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Toaster position="top-right" />
          <Routes>
            <Route path="/" element={<Navigate to={`/store/${defaultSlug}`} replace />} />
            <Route path="/store/:sellerSlug" element={<Storefront />} />
            <Route path="/store/:sellerSlug/order-success" element={<OrderSuccess />} />

            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/admin/categories" element={<ProtectedRoute><Categories /></ProtectedRoute>} />
            <Route path="/admin/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
            <Route path="/admin/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
            <Route path="/admin/orders/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
            <Route path="/admin/profile" element={<ProtectedRoute><BusinessProfile /></ProtectedRoute>} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}