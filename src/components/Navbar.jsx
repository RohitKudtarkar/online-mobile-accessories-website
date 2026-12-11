// src/components/Navbar.jsx
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Smartphone,
  Search,
  ShoppingBag,
  Sun,
  Moon,
  Menu,
  X,
  GitCompare,
} from "lucide-react";
import { selectCartSubtotal, selectCartTotalCount } from "../redux/cartSlice";
import { toggleTheme, setCartDrawerOpen } from "../redux/uiSlice";
import { formatCurrency } from "../utils/formatters";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/products", label: "Accessories" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/login", label: "Login" },
  { to: "/signup", label: "Signup" },
];

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const cartCount = useSelector(selectCartTotalCount);
  const cartSubtotal = useSelector(selectCartSubtotal);
  const theme = useSelector((state) => state.ui?.theme || "light");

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

  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [badgePop, setBadgePop] = useState(false);

  const hasHeroBanner =
    location.pathname === "/" ||
    location.pathname === "/products" ||
    location.pathname.startsWith("/products/") ||
    location.pathname === "/cart" ||
    location.pathname === "/compare" ||
    location.pathname === "/checkout" ||
    location.pathname === "/about" ||
    location.pathname === "/contact" ||
    location.pathname === "/login" ||
    location.pathname === "/signup";
  const useHeroTransparentStyle = hasHeroBanner && !scrolled && !mobileMenuOpen;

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
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (cartCount === 0) return;
    setBadgePop(true);
    const timer = setTimeout(() => setBadgePop(false), 300);
    return () => clearTimeout(timer);
  }, [cartCount]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/products");
    }
  };

  return (
    <header
      style={{
        border: "none",
        borderBottom: "none",
        boxShadow: "none",
        outline: "none",
      }}
      className={`fixed top-0 inset-x-0 z-40 border-0 border-b-0 shadow-none transition-all duration-300 ${
        useHeroTransparentStyle
          ? "bg-transparent py-2.5 sm:py-4"
          : "bg-slate-950 backdrop-blur-md py-2.5 sm:py-3"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 border-0 shadow-none">
        {/* Left: Unified Brand Badge + Title */}
        <Link
          to="/"
          className="group inline-flex items-center gap-2 sm:gap-3 min-w-0 flex-1 lg:flex-initial hover:-translate-y-0.5 transition-transform duration-200 focus:outline-none"
        >
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/35 group-hover:scale-105 group-hover:shadow-xl group-hover:shadow-blue-500/45 transition-all duration-200">
            <Smartphone className="w-4 h-4 sm:w-5 sm:h-5" />
          </span>
          <span className="animate-slide-right truncate max-w-[130px] sm:max-w-[240px] lg:max-w-none text-xs sm:text-base font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-blue-300 group-hover:from-cyan-200 group-hover:via-blue-300 group-hover:to-white animate-gradient-text transition-all duration-300">
            {brandTitle}
          </span>
        </Link>

        {/* Desktop Search Input */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden xl:flex items-center relative w-56 focus-within:w-64 hover:-translate-y-0.5 transition-all duration-300"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search accessories..."
            aria-label="Search accessories"
            className="w-full pl-9 pr-3.5 py-2 rounded-full bg-slate-900/75 hover:bg-slate-900/90 border border-white/15 hover:border-blue-400/50 text-xs text-white placeholder:text-slate-400 shadow-xs hover:shadow-md hover:shadow-blue-500/15 focus:outline-none focus:border-blue-400 focus:bg-slate-900 transition-all duration-200"
          />
        </form>

        {/* Center/Right Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `relative py-1.5 text-xs font-bold uppercase tracking-[0.12em] hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap ${
                  isActive ? "text-white" : "text-white/75 hover:text-white"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls: Compare Button + Theme Button + Cart Subtotal Pill */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Link
            to="/compare"
            aria-label="Compare mobile accessories"
            title="Compare Accessories"
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-full border text-xs font-bold uppercase tracking-[0.1em] text-white shadow-xs hover:shadow-lg hover:shadow-blue-500/25 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 whitespace-nowrap ${
              location.pathname === "/compare"
                ? "bg-blue-600 border-cyan-300/80 text-white"
                : "bg-slate-900/75 hover:bg-gradient-to-r hover:from-blue-600 hover:to-cyan-500 border-white/15 hover:border-cyan-300/70"
            }`}
          >
            <GitCompare className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Compare</span>
          </Link>

          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-900/75 hover:bg-slate-800 border border-white/15 hover:border-blue-400/60 text-white shadow-xs hover:shadow-lg hover:shadow-blue-500/20 hover:-translate-y-0.5 active:scale-95 flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => dispatch(setCartDrawerOpen(true))}
            aria-label="Open shopping cart"
            className="btn-3d inline-flex items-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-[11px] sm:text-xs font-extrabold cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="tabular-nums">{formatCurrency(cartSubtotal)}</span>
            <span
              className={`inline-flex items-center justify-center min-w-[18px] sm:min-w-[20px] h-4 sm:h-5 px-1 sm:px-1.5 rounded-full bg-white text-blue-700 text-[10px] sm:text-[11px] font-extrabold tabular-nums transition-transform duration-200 ${
                badgePop ? "scale-125" : "scale-100"
              }`}
            >
              {cartCount}
            </span>
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-900/75 hover:bg-slate-800 border border-white/15 hover:border-blue-400/60 text-white shadow-xs hover:shadow-md hover:-translate-y-0.5 flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Visible Mobile & Tablet Search Row (below xl) */}
      <div className="xl:hidden max-w-[270px] sm:max-w-sm mx-auto px-2 pt-1.5">
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search gear..."
            aria-label="Search accessories"
            className="w-full pl-8 pr-3 py-1.5 rounded-full bg-slate-900/80 border border-white/15 focus:border-cyan-400 text-[11px] sm:text-xs text-white placeholder:text-slate-400 shadow-xs focus:outline-none transition-all duration-200"
          />
        </form>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div
          style={{ border: "none", borderBottom: "none", boxShadow: "none" }}
          className="lg:hidden bg-slate-950/95 backdrop-blur-md px-4 pt-3 pb-5 space-y-3 border-0 shadow-none"
        >
          <div className="flex flex-col divide-y divide-slate-800/70">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `py-2.5 text-xs font-bold uppercase tracking-widest transition-colors ${
                    isActive
                      ? "text-blue-400"
                      : "text-slate-300 hover:text-white"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink
              to="/compare"
              className={({ isActive }) =>
                `py-2.5 text-xs font-bold uppercase tracking-widest transition-colors ${
                  isActive
                    ? "text-blue-400"
                    : "text-slate-300 hover:text-white"
                }`
              }
            >
              Compare
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
