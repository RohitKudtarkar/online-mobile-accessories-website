// src/pages/HomePage.jsx
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Truck,
  Sparkles,
  CheckCircle2,
  Star,
  Smartphone,
  Zap,
  SlidersHorizontal,
  Shield,
  Headphones,
  BatteryCharging,
  Cable,
  Scan,
  Layers,
  Bell,
  Mail,
  MessageSquareQuote,
  AlertCircle,
  X,
} from "lucide-react";
import { fetchProducts } from "../redux/productSlice";
import { applyCouponCode } from "../redux/orderSlice";
import { pushToast } from "../redux/uiSlice";
import ProductCard from "../components/ProductCard";
import ProductSkeleton from "../components/ProductSkeleton";
import { formatCurrency } from "../utils/formatters";

const SLIDE_DURATION_MS = 5000;
const MAX_EMAIL_LENGTH = 254;
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;

function validateAlertEmail(rawEmail) {
  const value = String(rawEmail || "");
  const trimmed = value.trim();

  if (!trimmed) {
    return "Email address is required. Please enter an email such as name@example.com.";
  }
  if (/\s/.test(trimmed)) {
    return "Email address cannot contain spaces. Remove any spaces and try again.";
  }
  if (trimmed.length > MAX_EMAIL_LENGTH) {
    return `Email address must not exceed ${MAX_EMAIL_LENGTH} characters (currently ${trimmed.length}).`;
  }

  const atParts = trimmed.split("@");
  if (atParts.length !== 2) {
    return "Please include a single '@' symbol in your email address (for example, name@example.com).";
  }

  const [localPart, domainPart] = atParts;
  if (!localPart || localPart.length > 64) {
    return "The part before '@' must be between 1 and 64 characters.";
  }
  if (
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..")
  ) {
    return "The part before '@' cannot start, end, or have consecutive dots ('.').";
  }
  if (!domainPart || !domainPart.includes(".")) {
    return "Please enter a valid domain name with a dot (for example, example.com).";
  }
  if (
    domainPart.startsWith(".") ||
    domainPart.endsWith(".") ||
    domainPart.includes("..")
  ) {
    return "Domain name cannot start, end, or have consecutive dots ('.').";
  }

  const tld = domainPart.split(".").pop() || "";
  if (!/^[A-Za-z]{2,}$/.test(tld)) {
    return "Please enter a valid domain extension with at least 2 letters (such as .com, .net, or .in).";
  }

  if (!EMAIL_REGEX.test(trimmed)) {
    return "Please enter a valid email address format (for example, name@example.com).";
  }

  return "";
}

const HERO_SLIDES = [
  {
    src: "/images/Image-1.png",
    alt: "Wireless charging pad, braided cable, and phone case on light stone",
  },
  {
    src: "/images/Image-2.png",
    alt: "Open wireless earbud case and silver power bank on minimalist white desk",
  },
  {
    src: "/images/Image-3.png",
    alt: "Foldable phone stand, smartwatch charger, and matte white headphones on light stone",
  },
];

const CATEGORY_META = {
  "Phone Cases": {
    icon: Shield,
    badge:
      "bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white",
    glow: "hover:border-blue-500/80 hover:shadow-blue-600/15",
  },
  "Chargers and Adapters": {
    icon: Zap,
    badge:
      "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 group-hover:bg-amber-500 group-hover:text-white",
    glow: "hover:border-amber-400/80 hover:shadow-amber-500/15",
  },
  "Headphones and Earbuds": {
    icon: Headphones,
    badge:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white",
    glow: "hover:border-indigo-400/80 hover:shadow-indigo-500/15",
  },
  "Power Banks": {
    icon: BatteryCharging,
    badge:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white",
    glow: "hover:border-emerald-400/80 hover:shadow-emerald-500/15",
  },
  "USB Cables": {
    icon: Cable,
    badge:
      "bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400 group-hover:bg-cyan-600 group-hover:text-white",
    glow: "hover:border-cyan-400/80 hover:shadow-cyan-500/15",
  },
  "Screen Protectors": {
    icon: Scan,
    badge:
      "bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400 group-hover:bg-sky-600 group-hover:text-white",
    glow: "hover:border-sky-400/80 hover:shadow-sky-500/15",
  },
  "Mobile Stands": {
    icon: Smartphone,
    badge:
      "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400 group-hover:bg-violet-600 group-hover:text-white",
    glow: "hover:border-violet-400/80 hover:shadow-violet-500/15",
  },
  "Other Mobile Accessories": {
    icon: Layers,
    badge:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white",
    glow: "hover:border-blue-500/80 hover:shadow-blue-600/15",
  },
};

const DEMO_TESTIMONIALS = [
  {
    id: "rev-demo-1",
    initials: "SA",
    avatarStyle:
      "bg-blue-100 text-blue-700 border-blue-300/80 dark:bg-blue-950/80 dark:text-blue-300 dark:border-blue-700/70",
    name: "Demo Shopper A",
    role: "Mobile Setup Enthusiast",
    quote:
      "Clean layout, fast filtering, and clear cart math with instant coupon feedback.",
    rating: 5,
  },
  {
    id: "rev-demo-2",
    initials: "SB",
    avatarStyle:
      "bg-cyan-100 text-cyan-700 border-cyan-300/80 dark:bg-cyan-950/80 dark:text-cyan-300 dark:border-cyan-700/70",
    name: "Demo Shopper B",
    role: "Remote Work User",
    quote:
      "Easy to compare chargers and audio accessories before moving items to checkout.",
    rating: 5,
  },
  {
    id: "rev-demo-3",
    initials: "SC",
    avatarStyle:
      "bg-indigo-100 text-indigo-700 border-indigo-300/80 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-700/70",
    name: "Demo Shopper C",
    role: "Everyday Commuter",
    quote:
      "Dark mode, wishlist saving, and order tracking in the customer portal feel cohesive.",
    rating: 4,
  },
];

function RevealSection({ children, className = "", delayMs = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(node);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`perspective-1400 transition-all duration-700 ease-out ${
        visible
          ? "opacity-100 [transform:translate3d(0,0,0)]"
          : "opacity-0 [transform:translate3d(0,24px,-20px)]"
      } ${className}`}
    >
      {children}
    </section>
  );
}

export default function HomePage() {
  const dispatch = useDispatch();
  const { items: products, categories, status, error } = useSelector(
    (state) => state.products
  );
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [selectedSpotlightTab, setSelectedSpotlightTab] = useState("All");
  const [emailInput, setEmailInput] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [newsletterPopup, setNewsletterPopup] = useState(null);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  useEffect(() => {
    if (isHeroPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [isHeroPaused]);

  useEffect(() => {
    if (!newsletterPopup) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setNewsletterPopup(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [newsletterPopup]);

  const spotlightTabs = ["All", ...categories.slice(0, 4)];
  const filteredFeatured =
    selectedSpotlightTab === "All"
      ? products.slice(0, 4)
      : products
          .filter((item) => item.category === selectedSpotlightTab)
          .slice(0, 4);

  const bestSellers = [...products]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 4);
  const newArrivals = [...products].reverse().slice(0, 4);

  const handleQuickApplyPromo = (code) => {
    dispatch(applyCouponCode(code));
    dispatch(
      pushToast({
        title: `Promo ${code} Ready`,
        message: `${code} is applied for your next cart or checkout calculation.`,
        type: "success",
      })
    );
  };

  const showInlineEmailError = emailTouched && Boolean(emailError);

  const handleNewsletterEmailChange = (e) => {
    const nextVal = e.target.value;
    setEmailInput(nextVal);
    if (subscribed) {
      setSubscribed(false);
    }
    if (emailTouched) {
      setEmailError(validateAlertEmail(nextVal));
    }
  };

  const handleNewsletterEmailBlur = () => {
    setEmailTouched(true);
    setEmailError(validateAlertEmail(emailInput));
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    setEmailTouched(true);

    const validationMessage = validateAlertEmail(emailInput);
    setEmailError(validationMessage);

    if (validationMessage) {
      setSubscribed(false);
      setNewsletterPopup({
        type: "error",
        title: "Invalid Email Address",
        message: validationMessage,
      });
      return;
    }

    const cleanEmail = emailInput.trim().toLowerCase();
    setSubscribed(true);
    setEmailInput("");
    setEmailTouched(false);
    setEmailError("");
    setNewsletterPopup({
      type: "success",
      title: "Demo Alerts Subscribed",
      message: `Demo accessory drop alerts are now enabled for ${cleanEmail}. No real emails are sent.`,
    });
  };

  return (
    <div className="space-y-16">
      <style>{`
        .spotlight-tabs-scroll::-webkit-scrollbar {
          height: 5px;
        }
        .spotlight-tabs-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .spotlight-tabs-scroll::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.45);
          border-radius: 9999px;
        }
        .spotlight-tabs-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.7);
        }
      `}</style>

      {/* Full-Bleed Hero Section Sitting Under Transparent Navbar */}
      <section
        onMouseEnter={() => setIsHeroPaused(true)}
        onMouseLeave={() => setIsHeroPaused(false)}
        className="perspective-1400 relative min-h-[600px] lg:min-h-[650px] bg-slate-900 text-white pt-24 pb-12 flex flex-col justify-between overflow-hidden"
      >
        {/* Rotating 3-Image Background Layer with Ken Burns Motion */}
        {HERO_SLIDES.map((slide, index) => {
          const isCurrent = activeSlide === index;
          return (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              className={`pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
                isCurrent
                  ? "opacity-85 animate-ken-burns"
                  : "opacity-0 scale-100"
              }`}
            />
          );
        })}

        {/* Balanced Gradient Scrim for Crisp White Text & Glassmorphic Cards */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-900/45 to-slate-900/15" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/40" />

        {/* Main Hero Content Container */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 my-auto py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center preserve-3d">
            <div className="lg:col-span-7 space-y-6">
              <div className="animate-fade-up inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-600/30 hover:bg-blue-600/45 border border-blue-300/45 hover:border-blue-200/80 text-blue-100 text-xs font-semibold backdrop-blur-md shadow-md hover:shadow-xl hover:shadow-blue-500/35 transition-all duration-200 hover:-translate-y-1 active:scale-95 cursor-default">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                <span>Next-Gen Mobile Gear & Desk Essentials</span>
              </div>

              <h1 className="animate-rise-hero text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white drop-shadow-xs">
                Precision Mobile Accessories Built for{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-200">
                  Daily Performance
                </span>
              </h1>

              <p className="animate-fade-up-delay-1 text-sm sm:text-base lg:text-lg text-slate-100 max-w-2xl leading-relaxed drop-shadow-xs">
                Explore fast wireless chargers, magnetic cases, studio-grade
                earbuds, and aluminum stands with live filtering, side-by-side
                comparisons, and instant simulated checkout.
              </p>

              <div className="animate-fade-up-delay-2 flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/products"
                  className="btn-3d inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
                >
                  <span>Shop All Accessories</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/compare"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/35 bg-slate-950/45 hover:bg-slate-950/65 hover:border-white/55 text-white text-sm font-semibold backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/20"
                >
                  <SlidersHorizontal className="w-4 h-4 text-blue-300" />
                  <span>Compare Specs</span>
                </Link>
              </div>

              {/* Store Highlights Row */}
              <div className="animate-fade-up-delay-2 grid grid-cols-3 gap-4 pt-4 max-w-md border-t border-white/25">
                <div className="hover:-translate-y-0.5 transition-transform duration-200">
                  <p className="text-lg sm:text-xl font-extrabold text-white">
                    {products.length || 14}+
                  </p>
                  <p className="text-xs text-slate-200">Curated Gear</p>
                </div>
                <div className="hover:-translate-y-0.5 transition-transform duration-200">
                  <p className="text-lg sm:text-xl font-extrabold text-cyan-300">
                    4.8 ★
                  </p>
                  <p className="text-xs text-slate-200">Catalog Rating</p>
                </div>
                <div className="hover:-translate-y-0.5 transition-transform duration-200">
                  <p className="text-lg sm:text-xl font-extrabold text-white">
                    Instant
                  </p>
                  <p className="text-xs text-slate-200">Demo Checkout</p>
                </div>
              </div>
            </div>

            {/* Right-Side Glassmorphic Featured Mini-Cards */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4 items-stretch preserve-3d">
              {products.slice(1, 5).map((item, idx) => (
                <Link
                  key={item.id}
                  to={`/products/${item.id}`}
                  style={{ animationDelay: `${idx * 90}ms` }}
                  className="animate-fade-up card-3d group relative h-full rounded-2xl border border-white/15 border-t-white/30 bg-gradient-to-b from-slate-900/65 via-slate-950/55 to-slate-950/75 hover:from-blue-950/65 hover:via-slate-900/70 hover:to-slate-950/85 backdrop-blur-xl p-4 hover:border-cyan-300/75 shadow-lg hover:shadow-2xl hover:shadow-cyan-500/25 flex flex-col justify-between gap-3 overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full bg-cyan-400/10 group-hover:bg-cyan-400/25 blur-2xl transition-all duration-500"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2 min-h-[24px] text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 group-hover:bg-cyan-400/20 text-slate-200 group-hover:text-cyan-200 font-semibold tracking-wide transition-colors leading-4">
                      Featured
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-300 font-bold leading-4 tabular-nums">
                      <Star className="w-3 h-3 fill-current shrink-0" />
                      <span>{Number(item.rating || 4.7).toFixed(1)}</span>
                    </span>
                  </div>

                  <div className="preserve-3d relative z-10 h-24 flex items-center justify-center px-2">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      style={{ animationDelay: `${idx * 220}ms` }}
                      className="animate-levitate-3d max-h-full max-w-full object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,0.6)] transition-transform duration-300 ease-out group-hover:scale-110"
                    />
                  </div>

                  <div className="relative z-10 pt-2.5 border-t border-white/10 group-hover:border-white/20 transition-colors flex flex-col justify-between gap-1.5 min-h-[52px]">
                    <p className="text-xs font-semibold text-white group-hover:text-cyan-100 transition-colors line-clamp-1 leading-4">
                      {item.title}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs sm:text-sm text-cyan-300 font-extrabold leading-4 tabular-nums">
                        {formatCurrency(item.price)}
                      </p>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-cyan-200/80 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">
                        <span>View</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Glass Trust Strip + Animated 3-Slide Indicator Pill */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-medium text-slate-300/90">
              {isHeroPaused
                ? "Slideshow paused on hover"
                : `Slide ${activeSlide + 1} of ${HERO_SLIDES.length}`}
            </span>

            <div
              role="tablist"
              aria-label="Hero background slides"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-slate-950/75 border border-white/15 backdrop-blur-md shadow-md"
            >
              {HERO_SLIDES.map((slide, index) => {
                const isActive = activeSlide === index;
                return (
                  <button
                    key={slide.src}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show hero slide ${index + 1}`}
                    onClick={() => setActiveSlide(index)}
                    className={`relative overflow-hidden h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-8 bg-blue-500/40"
                        : "w-2.5 bg-slate-400/70 hover:bg-slate-200"
                    }`}
                  >
                    {isActive && (
                      <span
                        key={`${activeSlide}-${isHeroPaused}`}
                        style={{
                          animationDuration: `${SLIDE_DURATION_MS}ms`,
                          animationPlayState: isHeroPaused
                            ? "paused"
                            : "running",
                        }}
                        className="block h-full w-full bg-blue-400 origin-left animate-[shimmerSweep_linear_infinite]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card-3d grid grid-cols-1 sm:grid-cols-3 rounded-2xl border border-white/25 hover:border-blue-300/50 bg-slate-950/65 backdrop-blur-md divide-y sm:divide-y-0 sm:divide-x divide-white/15 text-xs sm:text-sm shadow-lg hover:shadow-2xl hover:shadow-blue-500/20 overflow-hidden">
            <div className="p-4 flex items-center gap-3 text-slate-100 hover:bg-white/5 transition-colors duration-200">
              <Truck className="w-5 h-5 text-cyan-300 shrink-0" />
              <span>Free demo shipping thresholds & instant checkout</span>
            </div>
            <div className="p-4 flex items-center gap-3 text-slate-100 hover:bg-white/5 transition-colors duration-200">
              <ShieldCheck className="w-5 h-5 text-cyan-300 shrink-0" />
              <span>Full spec sheets, live stock badges & user reviews</span>
            </div>
            <div className="p-4 flex items-center gap-3 text-slate-100 hover:bg-white/5 transition-colors duration-200">
              <CheckCircle2 className="w-5 h-5 text-cyan-300 shrink-0" />
              <span>
                Persistent cart, wishlist & role portals via localStorage
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Storefront Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Shop by Category */}
        <RevealSection className="space-y-6">
          <div className="flex items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-500/45 dark:border-blue-400/45 bg-blue-50/90 dark:bg-blue-950/60 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400 shadow-2xs hover:border-blue-500 dark:hover:border-blue-300 hover:shadow-lg hover:shadow-blue-600/20 hover:-translate-y-1 transition-all duration-200 cursor-default">
                <Sparkles className="w-3.5 h-3.5" />
                Collections
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-2 hover:-translate-y-0.5 transition-transform duration-200">
                Shop by Category
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Jump straight into your preferred mobile accessory collection
              </p>
            </div>
            <Link
              to="/products"
              className="group px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full border border-blue-500/35 dark:border-blue-400/35 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white hover:border-blue-600 dark:hover:bg-blue-600 dark:hover:text-white dark:hover:border-blue-600 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-2xs hover:shadow-lg hover:shadow-blue-600/30 transition-all duration-200 hover:-translate-y-1 active:scale-95"
            >
              <span>View All</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((category) => {
              const meta = CATEGORY_META[category] || {
                icon: Smartphone,
                badge:
                  "bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white",
                glow: "hover:border-blue-500/80 hover:shadow-blue-600/15",
              };
              const IconComponent = meta.icon;
              const count = products.filter(
                (p) => p.category === category
              ).length;

              return (
                <Link
                  key={category}
                  to={`/products?category=${encodeURIComponent(category)}`}
                  className={`card-3d group relative rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 p-4 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 shadow-2xs hover:shadow-xl ${meta.glow} flex items-center justify-between gap-3 overflow-hidden`}
                >
                  <span className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105 group-hover:shadow-md ${meta.badge}`}
                    >
                      <IconComponent className="w-5 h-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all duration-200 leading-snug">
                        {category}
                      </span>
                      <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {count > 0
                          ? `${count} ${count === 1 ? "item" : "items"}`
                          : "Browse gear"}
                      </span>
                    </span>
                  </span>

                  <span className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800/80 group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-md group-hover:shadow-blue-600/25 text-slate-400 flex items-center justify-center shrink-0 transition-all duration-200">
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              );
            })}
          </div>
        </RevealSection>

        {/* Interactive Featured Collection */}
        <RevealSection delayMs={60} className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-500/45 dark:border-blue-400/45 bg-blue-50/90 dark:bg-blue-950/60 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400 shadow-2xs hover:border-blue-500 dark:hover:border-blue-300 hover:shadow-lg hover:shadow-blue-600/20 hover:-translate-y-1 transition-all duration-200 cursor-default">
                <Sparkles className="w-3.5 h-3.5" />
                Curated Picks
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-2 hover:-translate-y-0.5 transition-transform duration-200">
                Featured Accessories
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Switch tabs to preview top picks across categories
              </p>
            </div>

            {/* Single-Row Horizontally Scrollable Category Tabs */}
            <div className="spotlight-tabs-scroll flex items-center gap-2 p-1.5 rounded-2xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-2xs hover:shadow-md transition-shadow duration-200 overflow-x-auto max-w-full">
              {spotlightTabs.map((tab) => {
                const isSelected = selectedSpotlightTab === tab;
                const tabCount =
                  tab === "All"
                    ? products.length
                    : products.filter((item) => item.category === tab).length;

                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSelectedSpotlightTab(tab)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                      isSelected
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                        : "text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/90 dark:hover:bg-slate-800/90 hover:shadow-sm"
                    }`}
                  >
                    <span>{tab}</span>
                    {tabCount > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums leading-none shrink-0 ${
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {tabCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {status === "loading" && products.length === 0 ? (
            <ProductSkeleton count={4} />
          ) : status === "failed" && products.length === 0 ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 p-5 text-sm text-rose-800 dark:text-rose-200">
              {error || "Unable to load products."}
            </div>
          ) : (
            <div
              key={selectedSpotlightTab}
              className="animate-fade-up grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {filteredFeatured.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          )}
        </RevealSection>

        {/* Promotional Offer Banner */}
        <RevealSection
          delayMs={80}
          className="card-3d group/banner relative rounded-3xl border border-blue-400/35 dark:border-blue-500/35 border-t-cyan-300/45 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white p-6 sm:p-9 shadow-xl hover:shadow-2xl hover:shadow-blue-600/25 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-cyan-400/15 group-hover/banner:bg-cyan-400/25 blur-3xl transition-all duration-500"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-1/4 w-64 h-44 rounded-full bg-blue-500/15 group-hover/banner:bg-blue-500/25 blur-3xl transition-all duration-500"
          />

          <div className="relative z-10 space-y-3 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-cyan-300/35 bg-blue-500/20 text-[11px] font-bold uppercase tracking-[0.14em] text-cyan-200 shadow-xs hover:border-cyan-200/70 hover:bg-blue-500/30 hover:shadow-md hover:shadow-cyan-400/20 hover:-translate-y-0.5 transition-all duration-200 cursor-default">
              <Zap className="w-3.5 h-3.5 text-cyan-300" />
              <span>Limited Demo Promo Codes</span>
            </span>

            <h2 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight leading-snug flex flex-wrap items-center gap-x-2 gap-y-2.5">
              <span>Save 10% with</span>
              <button
                type="button"
                onClick={() => handleQuickApplyPromo("GEAR10")}
                className="px-3 py-1 rounded-xl bg-white/10 hover:bg-cyan-400/20 border border-cyan-300/35 hover:border-cyan-200 text-cyan-200 hover:text-white font-mono text-base sm:text-lg shadow-sm hover:shadow-lg hover:shadow-cyan-400/30 hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                GEAR10
              </button>
              <span>or 15% with</span>
              <button
                type="button"
                onClick={() => handleQuickApplyPromo("CHARGE15")}
                className="px-3 py-1 rounded-xl bg-white/10 hover:bg-blue-400/25 border border-blue-300/40 hover:border-blue-200 text-blue-200 hover:text-white font-mono text-base sm:text-lg shadow-sm hover:shadow-lg hover:shadow-blue-400/35 hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                CHARGE15
              </button>
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Click a promo code to apply it right away, or enter it inside your
              slide-over cart or checkout summary for instant discount calculation.
            </p>
          </div>

          <Link
            to="/products"
            className="btn-3d group/cta relative z-10 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shrink-0"
          >
            <span>Claim Offer Now</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
          </Link>
        </RevealSection>

        {/* Best Sellers & New Arrivals */}
        {products.length > 0 && (
          <>
            <RevealSection delayMs={60} className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white hover:-translate-y-0.5 transition-transform duration-200">
                  Top Rated & Best Sellers
                </h2>
                <Link
                  to="/products"
                  className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline hover:-translate-y-0.5 transition-transform duration-200"
                >
                  All Top Rated →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {bestSellers.map((item) => (
                  <ProductCard key={`best-${item.id}`} product={item} />
                ))}
              </div>
            </RevealSection>

            <RevealSection delayMs={80} className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white hover:-translate-y-0.5 transition-transform duration-200">
                  New Arrivals
                </h2>
                <Link
                  to="/products"
                  className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline hover:-translate-y-0.5 transition-transform duration-200"
                >
                  Explore Catalog →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {newArrivals.map((item) => (
                  <ProductCard key={`new-${item.id}`} product={item} />
                ))}
              </div>
            </RevealSection>
          </>
        )}

        {/* Customer Feedback & Newsletter */}
        <RevealSection
          delayMs={80}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Sample Customer Feedback Panel */}
          <div className="card-3d lg:col-span-7 relative rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/60 dark:hover:border-blue-400/60 bg-white dark:bg-slate-900/95 p-6 sm:p-7 shadow-sm hover:shadow-2xl hover:shadow-blue-600/12 flex flex-col justify-between space-y-5 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-blue-500/5 dark:bg-blue-400/10 blur-2xl"
            />

            <div className="relative z-10 space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-500/40 dark:border-blue-400/40 bg-blue-50/85 dark:bg-blue-950/55 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400 shadow-2xs hover:border-blue-500 hover:shadow-md hover:shadow-blue-500/20 hover:-translate-y-0.5 transition-all duration-200 cursor-default">
                <MessageSquareQuote className="w-3.5 h-3.5" />
                <span>Shopper Reviews</span>
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white pt-1">
                Sample Customer Feedback (Demo)
              </h2>
            </div>

            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
              {DEMO_TESTIMONIALS.map((t) => (
                <div
                  key={t.id}
                  className="card-3d group/rev rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/90 to-white dark:from-slate-800/60 dark:to-slate-900/80 hover:border-blue-400/75 dark:hover:border-blue-400/75 shadow-xs hover:shadow-xl hover:shadow-blue-600/12 p-4 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-amber-300/80 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/60 text-amber-500 font-bold text-[11px] shadow-2xs hover:shadow-md hover:shadow-amber-500/20 hover:-translate-y-0.5 transition-all duration-200">
                        <Star className="w-3 h-3 fill-current shrink-0" />
                        <span>{t.rating}.0</span>
                      </span>
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: t.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="w-3 h-3 fill-current transition-transform duration-200 group-hover/rev:scale-110"
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      “{t.quote}”
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 flex items-center gap-2.5">
                    <span
                      className={`w-8 h-8 rounded-full border flex items-center justify-center text-[11px] font-extrabold shrink-0 shadow-2xs group-hover/rev:scale-105 group-hover/rev:shadow-md transition-all duration-200 ${t.avatarStyle}`}
                    >
                      {t.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white group-hover/rev:text-blue-600 dark:group-hover/rev:text-blue-400 transition-colors truncate">
                        {t.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {t.role}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Accessory Alerts Newsletter Panel */}
          <div className="card-3d lg:col-span-5 relative rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-blue-400/70 bg-white dark:bg-slate-900/95 p-6 sm:p-7 shadow-md hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/20 transition-all duration-300 flex flex-col justify-between space-y-4 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-16 w-44 h-44 rounded-full bg-cyan-500/5 dark:bg-cyan-400/10 blur-2xl"
            />

            <div className="relative z-10 space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-500/40 dark:border-blue-400/40 bg-blue-50/85 dark:bg-blue-950/55 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400 shadow-2xs hover:border-blue-500 hover:shadow-md hover:shadow-blue-500/20 hover:-translate-y-0.5 transition-all duration-200 cursor-default">
                <Bell className="w-3.5 h-3.5" />
                <span>Drop Alerts</span>
              </span>

              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white pt-1">
                Accessory Alerts (Demo)
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Enter an email to test newsletter form validation and centered
                popup confirmation. No real emails are sent.
              </p>
            </div>

            <form
              onSubmit={handleNewsletterSubmit}
              noValidate
              className="relative z-10 space-y-3.5 pt-1"
            >
              <div className="space-y-1.5">
                <div className="relative group/input">
                  <Mail
                    className={`w-4 h-4 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      showInlineEmailError
                        ? "text-rose-500"
                        : "text-slate-400 group-hover/input:text-blue-500"
                    }`}
                  />
                  <input
                    type="email"
                    value={emailInput}
                    onChange={handleNewsletterEmailChange}
                    onBlur={handleNewsletterEmailBlur}
                    aria-invalid={showInlineEmailError}
                    aria-describedby={
                      showInlineEmailError ? "newsletter-email-error" : undefined
                    }
                    placeholder="name@example.com"
                    aria-label="Email address for demo newsletter"
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-sm text-slate-900 dark:text-white shadow-2xs hover:shadow-md hover:-translate-y-0.5 focus:outline-none focus:ring-2 transition-all duration-200 ${
                      showInlineEmailError
                        ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500 hover:border-rose-500 hover:shadow-rose-500/15"
                        : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-500/10 focus:ring-blue-500 focus:border-blue-500"
                    }`}
                  />
                </div>

                {showInlineEmailError && (
                  <p
                    id="newsletter-email-error"
                    role="alert"
                    className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{emailError}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="btn-3d w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-md shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/35 transition-all duration-200 cursor-pointer"
              >
                <span>Subscribe to Demo Updates</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </form>

            {subscribed && !showInlineEmailError && (
              <div className="relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-300/80 dark:border-emerald-700/70 hover:border-emerald-400 bg-emerald-50/90 dark:bg-emerald-950/60 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shadow-xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-600/20 transition-all duration-200 cursor-default">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Demo subscription confirmed for this session.</span>
              </div>
            )}
          </div>
        </RevealSection>
      </main>

      {/* Centered Newsletter Validation & Confirmation Popup */}
      {newsletterPopup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="newsletter-popup-title"
          onClick={() => setNewsletterPopup(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`card-3d relative w-full max-w-md rounded-3xl border bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5 ${
              newsletterPopup.type === "error"
                ? "border-rose-400/60 dark:border-rose-500/50 shadow-rose-950/35"
                : "border-emerald-400/60 dark:border-emerald-500/50 shadow-emerald-950/35"
            }`}
          >
            <button
              type="button"
              aria-label="Close notification popup"
              onClick={() => setNewsletterPopup(null)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 text-slate-500 dark:text-slate-400 flex items-center justify-center shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 absolute top-4 right-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <span
                className={`w-14 h-14 rounded-2xl text-white flex items-center justify-center shadow-lg ${
                  newsletterPopup.type === "error"
                    ? "bg-gradient-to-br from-rose-600 to-red-500 shadow-rose-600/35"
                    : "bg-gradient-to-br from-emerald-600 to-teal-500 shadow-emerald-600/35"
                }`}
              >
                {newsletterPopup.type === "error" ? (
                  <AlertCircle className="w-7 h-7" />
                ) : (
                  <CheckCircle2 className="w-7 h-7" />
                )}
              </span>
              <h3
                id="newsletter-popup-title"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
              >
                {newsletterPopup.title}
              </h3>
            </div>

            <div
              className={`rounded-2xl border p-4 text-center text-xs sm:text-sm font-semibold ${
                newsletterPopup.type === "error"
                  ? "border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300"
                  : "border-emerald-200/90 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              {newsletterPopup.message}
            </div>

            <button
              type="button"
              onClick={() => setNewsletterPopup(null)}
              className={`btn-3d w-full py-3 rounded-full text-white text-sm font-bold cursor-pointer ${
                newsletterPopup.type === "error"
                  ? "bg-rose-600 hover:bg-rose-500"
                  : "bg-emerald-600 hover:bg-emerald-500"
              }`}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}