// src/layouts/DashboardLayout.jsx
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ShoppingBag,
  ArrowLeftRight,
  Sun,
  Moon,
  LogOut,
  Smartphone,
  GitCompare,
} from "lucide-react";
import CartDrawer from "../components/CartDrawer";
import ToastContainer from "../components/ToastContainer";
import { setDemoRole, signOutDemo } from "../redux/userSlice";
import { pushToast, setCartDrawerOpen } from "../redux/uiSlice";

const DASHBOARD_BACKGROUNDS = [
  { src: "/images/Image-11.png", alt: "Rotating accessory wave background 1" },
  { src: "/images/Image-12.png", alt: "Rotating accessory wave background 2" },
  { src: "/images/Image-13.png", alt: "Rotating accessory wave background 3" },
];

export default function DashboardLayout({ sidebar, children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const activeRole = useSelector((state) => state.user?.activeRole);
  const isSignedIn = useSelector((state) => Boolean(state.user?.isSignedIn));
  const cartItems = useSelector((state) => state.cart?.items || []);
  const cartCount = cartItems.reduce(
    (sum, item) => sum + (Number(item.quantity ?? item.qty ?? 1) || 1),
    0
  );

  const isViewingAdmin = pathname === "/admin" || activeRole === "admin";
  const roleSwitchLabel = isViewingAdmin
    ? "Switch to Customer"
    : "Switch to Admin";
  const roleSwitchTargetPath = isViewingAdmin ? "/customer" : "/admin";
  const nextRoleValue = isViewingAdmin ? "customer" : "admin";

  const [brandTitle, setBrandTitle] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("oma_store_settings_v1") || "null"
      );
      return saved?.storeName || "Online Mobile Accessories Website";
    } catch {
      return "Online Mobile Accessories Website";
    }
  });

  const [scrolled, setScrolled] = useState(false);
  const [activeBgIndex, setActiveBgIndex] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return false;
  });

  useEffect(() => {
    const handleSettingsUpdate = (event) => {
      if (event.detail?.storeName) {
        setBrandTitle(event.detail.storeName);
      }
    };
    window.addEventListener("storefront-settings-updated", handleSettingsUpdate);
    return () =>
      window.removeEventListener(
        "storefront-settings-updated",
        handleSettingsUpdate
      );
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setActiveBgIndex((prev) => (prev + 1) % DASHBOARD_BACKGROUNDS.length);
    }, 8000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("theme", isDarkMode ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [isDarkMode]);

  const handleOpenCart = () => {
    dispatch(setCartDrawerOpen(true));
  };

  const handleOpenCompare = () => {
    if (pathname === "/customer" && isSignedIn) {
      window.dispatchEvent(
        new CustomEvent("storefront-dashboard-view", {
          detail: { view: "compare" },
        })
      );
      return;
    }
    navigate("/compare");
  };

  const handleToggleRoleDashboard = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    dispatch(setDemoRole(nextRoleValue));
    navigate(roleSwitchTargetPath);
  };

  const handleSignOut = () => {
    dispatch(signOutDemo());

    dispatch(
      pushToast({
        message: "Signed out of your account.",
        type: "info",
      })
    );

    navigate("/login");
  };

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-clip bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <style>{`
        @keyframes omaBgPanRotate {
          0% {
            transform: translate3d(-1.5%, -0.8%, 0) scale(1.08) rotate(-0.8deg);
          }
          50% {
            transform: translate3d(1.5%, 0.8%, 0) scale(1.1) rotate(0.8deg);
          }
          100% {
            transform: translate3d(-1.5%, -0.8%, 0) scale(1.08) rotate(-0.8deg);
          }
        }
        img.oma-moving-bg {
          animation-name: omaBgPanRotate !important;
          animation-duration: 42s !important;
          animation-timing-function: ease-in-out !important;
          animation-iteration-count: infinite !important;
          transform-origin: center center;
          will-change: transform, opacity;
        }
        .dashboard-top-bar,
        .dashboard-top-bar::before,
        .dashboard-top-bar::after {
          border: 0 !important;
          border-bottom: 0 !important;
          box-shadow: none !important;
          outline: none !important;
        }
      `}</style>

      {/* Crystal-Clear Slow-Moving & Rotating Background Layer Across All Dashboard Pages */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-slate-950"
      >
        {DASHBOARD_BACKGROUNDS.map((bg, idx) => {
          const isActive = idx === activeBgIndex;
          return (
            <img
              key={bg.alt}
              src={bg.src}
              alt=""
              className={`oma-moving-bg absolute inset-0 h-full w-full object-cover transition-opacity duration-1500 ease-in-out ${
                isActive ? "opacity-100" : "opacity-0"
              }`}
            />
          );
        })}
      </div>

      {/* Top Dashboard Utility Bar (No Border, Clear Background Behind It) */}
      <header
        style={{
          border: "none",
          borderBottom: "none",
          boxShadow: "none",
        }}
        className={`dashboard-top-bar sticky top-0 !border-0 !border-b-0 !shadow-none transition-colors duration-200 ${
          scrolled
            ? "z-40 bg-slate-950/95 backdrop-blur-md"
            : "z-30 bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-1.5 sm:gap-3 !border-0 !shadow-none">
          <Link
            to="/"
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 sm:flex-initial group focus:outline-none"
          >
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-600/25 group-hover:scale-105 transition-transform duration-200">
              <Smartphone className="w-4 h-4" />
            </span>
            <span className="font-extrabold text-xs sm:text-base tracking-tight text-white drop-shadow-sm truncate max-w-[68px] xs:max-w-[90px] sm:max-w-[220px] lg:max-w-none">
              {brandTitle}
            </span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {!isViewingAdmin && (
              <button
                type="button"
                onClick={handleOpenCart}
                aria-label="Open shopping cart"
                className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-blue-200/90 dark:border-blue-800/70 hover:border-blue-500 bg-white/95 hover:bg-blue-50 dark:bg-slate-900/95 dark:hover:bg-blue-950/80 text-blue-700 dark:text-cyan-300 text-xs font-bold shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Open Cart</span>
                {cartCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-extrabold tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {!isViewingAdmin && (
              <button
                type="button"
                onClick={handleOpenCompare}
                aria-label="Compare accessories"
                className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-cyan-200/90 dark:border-cyan-800/70 hover:border-cyan-500 bg-white/95 hover:bg-cyan-50 dark:bg-slate-900/95 dark:hover:bg-cyan-950/80 text-cyan-700 dark:text-cyan-300 text-xs font-bold shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer shrink-0"
              >
                <GitCompare className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Compare</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleRoleDashboard}
              aria-label={roleSwitchLabel}
              className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-indigo-200/90 dark:border-indigo-800/70 hover:border-indigo-500 bg-white/95 hover:bg-indigo-50 dark:bg-slate-900/95 dark:hover:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 text-xs font-bold shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer shrink-0"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">{roleSwitchLabel}</span>
            </button>

            <button
              type="button"
              aria-label={
                isDarkMode ? "Switch to light mode" : "Switch to dark mode"
              }
              onClick={() => setIsDarkMode((prev) => !prev)}
              className="p-1.5 sm:p-2 rounded-xl border border-slate-200/90 dark:border-slate-700 hover:border-blue-500 bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer shrink-0"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-blue-600" />
              )}
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-rose-200/90 dark:border-rose-800/70 hover:border-rose-400 bg-white/95 dark:bg-slate-900/95 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-rose-600 dark:text-rose-400 text-xs font-bold shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {sidebar && (
            <aside className="lg:col-span-3 rounded-xl border border-slate-200/90 bg-white/95 dark:border-slate-800/90 dark:bg-slate-900/95 p-4 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
              {sidebar}
            </aside>
          )}
          <div
            className={
              sidebar ? "lg:col-span-9 space-y-6" : "lg:col-span-12 space-y-6"
            }
          >
            {children}
          </div>
        </div>
      </div>

      <CartDrawer />
      <ToastContainer />
    </div>
  );
}

