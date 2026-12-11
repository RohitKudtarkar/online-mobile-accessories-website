// src/layouts/StoreLayout.jsx
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CartDrawer from "../components/CartDrawer";
import ToastContainer from "../components/ToastContainer";

export default function StoreLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-150">
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
      <CartDrawer />
      <ToastContainer />
    </div>
  );
}