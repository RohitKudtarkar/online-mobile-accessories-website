// src/App.jsx
import { useEffect } from "react";
import { useSelector } from "react-redux";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import StoreLayout from "./layouts/StoreLayout";
import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ComparePage from "./pages/ComparePage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import CustomerDashboard from "./pages/CustomerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

function ProtectedRoleRoute({ allowedRole, children }) {
  const { isSignedIn, activeRole } = useSelector((state) => state.user);

  if (!isSignedIn) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRole && activeRole !== allowedRole) {
    return (
      <Navigate
        to={activeRole === "admin" ? "/admin" : "/customer"}
        replace
      />
    );
  }
  return children;
}

export default function App() {
  const theme = useSelector((state) => state.ui.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route
          path="/"
          element={
            <StoreLayout>
              <HomePage />
            </StoreLayout>
          }
        />
        <Route
          path="/products"
          element={
            <StoreLayout>
              <ProductsPage />
            </StoreLayout>
          }
        />
        <Route
          path="/products/:productId"
          element={
            <StoreLayout>
              <ProductDetailPage />
            </StoreLayout>
          }
        />
        <Route
          path="/compare"
          element={
            <StoreLayout>
              <ComparePage />
            </StoreLayout>
          }
        />
        <Route
          path="/cart"
          element={
            <StoreLayout>
              <CartPage />
            </StoreLayout>
          }
        />
        <Route
          path="/checkout"
          element={
            <StoreLayout>
              <CheckoutPage />
            </StoreLayout>
          }
        />
        <Route
          path="/order-confirmation"
          element={
            <StoreLayout>
              <OrderConfirmationPage />
            </StoreLayout>
          }
        />
        <Route
          path="/login"
          element={
            <StoreLayout>
              <LoginPage />
            </StoreLayout>
          }
        />
        <Route
          path="/signup"
          element={
            <StoreLayout>
              <SignupPage />
            </StoreLayout>
          }
        />
        <Route
          path="/about"
          element={
            <StoreLayout>
              <AboutPage />
            </StoreLayout>
          }
        />
        <Route
          path="/contact"
          element={
            <StoreLayout>
              <ContactPage />
            </StoreLayout>
          }
        />
        <Route
          path="/customer"
          element={
            <ProtectedRoleRoute allowedRole="customer">
              <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950">
                <CustomerDashboard />
              </div>
            </ProtectedRoleRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoleRoute allowedRole="admin">
              <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950">
                <AdminDashboard />
              </div>
            </ProtectedRoleRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}