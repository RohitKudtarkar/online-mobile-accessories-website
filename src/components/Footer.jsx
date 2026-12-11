import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Smartphone,
  Sparkles,
  ArrowUpRight,
  ArrowUp,
  ShieldCheck,
  Truck,
  SlidersHorizontal,
  Layers,
  Store,
  Zap,
  Heart,
  GitCompare,
  ShoppingBag,
  UserCheck,
  LayoutDashboard,
} from "lucide-react";
import { applyCouponCode } from "../redux/orderSlice";
import { pushToast, setCartDrawerOpen } from "../redux/uiSlice";

const FOOTER_CATEGORIES = [
  "Phone Cases",
  "Chargers and Adapters",
  "Headphones and Earbuds",
  "Power Banks",
  "USB Cables",
  "Screen Protectors",
  "Mobile Stands",
];

const TRUST_HIGHLIGHTS = [
  {
    icon: Truck,
    title: "Free Demo Shipping",
    subtitle: "Auto threshold calculation in cart",
  },
  {
    icon: SlidersHorizontal,
    title: "Side-by-Side Compare",
    subtitle: "Compare specs across accessories",
  },
  {
    icon: ShieldCheck,
    title: "Persistent Storage",
    subtitle: "Cart, wishlist & orders saved locally",
  },
  {
    icon: Sparkles,
    title: "Role-Based Portals",
    subtitle: "Switch between Customer & Admin views",
  },
];

export default function Footer() {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.products?.categories || []);
  const displayCategories =
    categories.length > 0
      ? categories.slice(0, 6)
      : FOOTER_CATEGORIES.slice(0, 6);

  const handleQuickApplyPromo = (code) => {
    dispatch(applyCouponCode(code));
    dispatch(
      pushToast({
        title: `Promo ${code} Applied`,
        message: `${code} is ready in your cart and checkout summary.`,
        type: "success",
      })
    );
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative mt-20 border-t border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50 via-white to-slate-100/90 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-700 dark:text-slate-300 overflow-hidden">
      {/* Subtle Ambient Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-96 h-64 rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/5 w-96 h-64 rounded-full bg-cyan-500/5 dark:bg-cyan-400/10 blur-3xl"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 space-y-12">
        {/* Top 3D Value & Trust Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TRUST_HIGHLIGHTS.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.title}
                className="card-3d group rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 hover:border-blue-500/70 dark:hover:border-blue-400/70 p-4 shadow-xs hover:shadow-xl hover:shadow-blue-600/12 flex items-center gap-3.5"
              >
                <span className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/70 border border-blue-200/70 dark:border-blue-800/60 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 group-hover:scale-105 group-hover:shadow-md group-hover:shadow-blue-600/25 flex items-center justify-center shrink-0 transition-all duration-200">
                  <IconComponent className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Column 1: Brand Identity & Quick Promo Card */}
          <div className="lg:col-span-5 space-y-5">
            <Link
              to="/"
              className="group inline-flex items-center gap-3 hover:-translate-y-0.5 transition-transform duration-200"
            >
              <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:scale-105 group-hover:shadow-xl group-hover:shadow-blue-500/40 transition-all duration-200">
                <Smartphone className="w-5 h-5" />
              </span>
              <div>
                <span className="block text-base sm:text-lg font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-blue-700 to-cyan-600 dark:from-white dark:via-cyan-200 dark:to-blue-300 animate-gradient-text">
                  Online Mobile Accessories Website
                </span>
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Precision Mobile Gear & Desk Essentials
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-md">
              A modern React & Redux storefront showcase built for fast
              accessory discovery, live spec comparison, persistent wishlists,
              and interactive simulated checkout.
            </p>

            {/* Interactive Demo Promo Box */}
            <div className="card-3d rounded-2xl border border-blue-200/80 dark:border-blue-800/60 bg-gradient-to-r from-blue-50/90 via-white to-cyan-50/70 dark:from-slate-900 dark:via-blue-950/40 dark:to-slate-900 p-4 shadow-xs hover:shadow-lg hover:shadow-blue-600/12 space-y-2.5 max-w-md">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-blue-600 dark:text-cyan-300">
                <Zap className="w-3.5 h-3.5" />
                <span>Quick-Apply Demo Promo Codes</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickApplyPromo("GEAR10")}
                  className="px-3 py-1 rounded-xl border border-blue-300/80 dark:border-blue-700/70 bg-white dark:bg-slate-800 hover:bg-blue-600 hover:text-white hover:border-blue-600 dark:hover:bg-blue-600 text-xs font-mono font-bold text-blue-700 dark:text-cyan-300 shadow-2xs hover:shadow-md hover:shadow-blue-600/25 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  GEAR10 (10% OFF)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickApplyPromo("CHARGE15")}
                  className="px-3 py-1 rounded-xl border border-cyan-300/80 dark:border-cyan-700/70 bg-white dark:bg-slate-800 hover:bg-blue-600 hover:text-white hover:border-blue-600 dark:hover:bg-blue-600 text-xs font-mono font-bold text-cyan-700 dark:text-blue-300 shadow-2xs hover:shadow-md hover:shadow-blue-600/25 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  CHARGE15 (15% OFF)
                </button>
              </div>
            </div>
          </div>

          {/* Column 2: Shop Collections */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-slate-900 dark:text-white">
              <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Collections</span>
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {displayCategories.map((category) => (
                <li key={category}>
                  <Link
                    to={`/products?category=${encodeURIComponent(category)}`}
                    className="group inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-200"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 group-hover:bg-blue-600 dark:group-hover:bg-blue-400 transition-colors" />
                    <span>{category}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Storefront Pages */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-slate-900 dark:text-white">
              <Store className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Storefront</span>
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-200"
                >
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-200"
                >
                  <span>All Accessories</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/compare"
                  className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-200"
                >
                  <GitCompare className="w-3.5 h-3.5 text-blue-500/80" />
                  <span>Compare Specs</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-200"
                >
                  <span>About Store</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-200"
                >
                  <span>Contact & Support</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Quick Actions & Portals */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-slate-900 dark:text-white">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Quick Access</span>
            </h3>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => dispatch(setCartDrawerOpen(true))}
                className="group w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs hover:shadow-md hover:shadow-blue-600/15 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Open Cart</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>

              <Link
                to="/wishlist"
                className="group w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs hover:shadow-md hover:shadow-rose-500/15 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between"
              >
                <span className="inline-flex items-center gap-2">
                  <Heart className="w-3.5 h-3.5 text-rose-500" />
                  <span>Wishlist</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>

              <Link
                to="/customer"
                className="group w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs hover:shadow-md hover:shadow-blue-600/15 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between"
              >
                <span className="inline-flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Customer Portal</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>

              <Link
                to="/admin"
                className="group w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-cyan-500 hover:text-cyan-600 dark:hover:text-cyan-400 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs hover:shadow-md hover:shadow-cyan-500/15 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between"
              >
                <span className="inline-flex items-center gap-2">
                  <LayoutDashboard className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                  <span>Admin Portal</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Back-to-Top Bar */}
        <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()}{" "}
            <span className="font-bold text-slate-800 dark:text-slate-200">
              Online Mobile Accessories Website
            </span>
            . Interactive Frontend Portfolio Demo.
          </p>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-emerald-200/90 dark:border-emerald-800/70 bg-white dark:bg-slate-900 hover:border-emerald-400 dark:hover:border-emerald-400 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold shadow-2xs hover:shadow-lg hover:shadow-emerald-500/20 hover:-translate-y-1 hover:scale-105 transition-all duration-200 cursor-default">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All Systems Demo Ready</span>
            </span>

            <button
              type="button"
              onClick={handleScrollTop}
              aria-label="Scroll back to top"
              className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}