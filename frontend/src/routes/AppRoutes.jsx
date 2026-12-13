
import { Navigate, Route, Routes } from "react-router-dom";

import MainLayout from "../layouts/MainLayout.jsx";

import HomePage from "../pages/HomePage.jsx";
import ProductDetailPage from "../pages/ProductDetailPage.jsx";
import CartPage from "../pages/CartPage.jsx";
import CheckoutPage from "../pages/CheckoutPage.jsx";

import AdminLoginPage from "../pages/admin/AdminLoginPage.jsx";
import AdminDashboardPage from "../pages/admin/AdminDashboardPage.jsx";
import AdminProductsPage from "../pages/admin/AdminProductsPage.jsx";
import AdminOrdersPage from "../pages/admin/AdminOrdersPage.jsx";

import ProtectedRoute from "./ProtectedRoute.jsx";


export default function AppRoutes() {
  return (
    <Routes>
      {/* Rutas públicas de la tienda */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/productos/:id" element={<ProductDetailPage />} />
        <Route path="/carrito" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
      </Route>

      {/* Inicio de sesión administrativo */}
      <Route
        path="/admin/login"
        element={<AdminLoginPage />}
      />

      {/* Rutas administrativas protegidas */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/admin"
          element={<AdminDashboardPage />}
        />

        <Route
          path="/admin/productos"
          element={<AdminProductsPage />}
        />
      </Route>

      {/* Rutas administrativas protegidas para pedidos */}
      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/productos" element={<AdminProductsPage />} />
        <Route path="/admin/pedidos" element={<AdminOrdersPage />} />
      </Route>

      {/* Ruta para páginas inexistentes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}
