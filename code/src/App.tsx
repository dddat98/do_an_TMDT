import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WalletProvider } from "./context/WalletContext";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Profile from "./pages/Profile";
import Categories from "./pages/Categories";
import Cart from "./pages/buyer/Cart";
import Invoice from "./pages/buyer/Invoice";
import Orders from "./pages/buyer/Orders";
import Returns from "./pages/buyer/Returns";
import Wallet from "./pages/buyer/Wallet";
import ProductDetail from "./pages/buyer/ProductDetail";
import SellerDashboard from "./pages/seller/Dashboard";
import Products from "./pages/seller/Products";
import AddProduct from "./pages/seller/AddProduct";
import EditProduct from "./pages/seller/EditProduct";
import Vouchers from "./pages/seller/Vouchers";
import { SellerProtectedRoute } from "./layouts/SellerLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import ProtectedRoute from "./routes/ProtectedRoute";
import { AdminProtectedRoute } from "./layouts/AdminLayout";
import AdminUsers from "./pages/admin/Users";
import AdminSellers from "./pages/admin/Sellers";
import AdminProducts from "./pages/admin/Products";
import AdminOrders from "./pages/admin/Orders";
import AdminVouchers from "./pages/admin/Vouchers";
import AdminReports from "./pages/admin/Reports";
import AdminSettings from "./pages/admin/Settings";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WalletProvider>
            <Routes>
            {/* Public routes */}
            <Route
              path="/"
              element={
                <MainLayout>
                  <Home />
                </MainLayout>
              }
            />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Profile - protected for authenticated users */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Profile />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Categories & Product */}
            <Route
              path="/categories"
              element={
                <MainLayout>
                  <Categories />
                </MainLayout>
              }
            />

            {/* Product & Cart wrapped by MainLayout */}
            <Route
              path="/product/:id"
              element={
                <MainLayout>
                  <ProductDetail />
                </MainLayout>
              }
            />

            <Route
              path="/cart"
              element={
                <MainLayout>
                  <Cart />
                </MainLayout>
              }
            />

            <Route
              path="/checkout"
              element={<Navigate to="/invoice" replace />}
            />

            <Route
              path="/invoice"
              element={
                <MainLayout>
                  <Invoice />
                </MainLayout>
              }
            />

            <Route
              path="/orders"
              element={
                <ProtectedRoute allowedRoles={["buyer"]}>
                  <MainLayout>
                    <Orders />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/orders/returns"
              element={
                <ProtectedRoute allowedRoles={["buyer"]}>
                  <MainLayout>
                    <Returns />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/wallet"
              element={
                <ProtectedRoute allowedRoles={["buyer"]}>
                  <MainLayout>
                    <Wallet />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/order/:id"
              element={
                <ProtectedRoute allowedRoles={["buyer"]}>
                  <Navigate to="/orders" replace />
                </ProtectedRoute>
              }
            />

            {/* Seller routes (protected) */}
            <Route
              path="/seller/dashboard"
              element={
                <SellerProtectedRoute>
                  <SellerDashboard />
                </SellerProtectedRoute>
              }
            />

            <Route
              path="/seller/products"
              element={
                <SellerProtectedRoute>
                  <Products />
                </SellerProtectedRoute>
              }
            />

            <Route
              path="/seller/add-product"
              element={
                <SellerProtectedRoute>
                  <AddProduct />
                </SellerProtectedRoute>
              }
            />

            <Route
              path="/seller/edit-product/:id"
              element={
                <SellerProtectedRoute>
                  <EditProduct />
                </SellerProtectedRoute>
              }
            />

            <Route
              path="/seller/vouchers"
              element={
                <SellerProtectedRoute>
                  <Vouchers />
                </SellerProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <AdminProtectedRoute>
                  <AdminDashboard />
                </AdminProtectedRoute>
              }
            />

            <Route
              path="/admin/users"
              element={
                <AdminProtectedRoute>
                  <AdminUsers />
                </AdminProtectedRoute>
              }
            />

            <Route
              path="/admin/sellers"
              element={
                <AdminProtectedRoute>
                  <AdminSellers />
                </AdminProtectedRoute>
              }
            />

            <Route
              path="/admin/products"
              element={
                <AdminProtectedRoute>
                  <AdminProducts />
                </AdminProtectedRoute>
              }
            />

            <Route
              path="/admin/orders"
              element={
                <AdminProtectedRoute>
                  <AdminOrders />
                </AdminProtectedRoute>
              }
            />

            <Route
              path="/admin/vouchers"
              element={
                <AdminProtectedRoute>
                  <AdminVouchers />
                </AdminProtectedRoute>
              }
            />

            <Route
              path="/admin/reports"
              element={
                <AdminProtectedRoute>
                  <AdminReports />
                </AdminProtectedRoute>
              }
            />

            <Route
              path="/admin/settings"
              element={
                <AdminProtectedRoute>
                  <AdminSettings />
                </AdminProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </WalletProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;