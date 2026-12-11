import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Sparkles,
  Info,
  MapPin,
  CreditCard,
  ShoppingBag,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Zap,
  User,
  Mail,
  Home,
  Building2,
  Hash,
  AlertCircle,
  X,
} from "lucide-react";
import {
  clearCart,
  selectCartItems,
  selectCartSubtotal,
  selectCartTotalCount,
} from "../redux/cartSlice";
import { createDemoOrder } from "../redux/orderSlice";
import { formatCurrency } from "../utils/formatters";

const CHECKOUT_BG_URL = "/images/Image-10.png";
const MIN_STREET_CHARS = 6;
const MAX_STREET_CHARS = 180;
const MIN_CITY_CHARS = 2;
const POSTAL_CODE_LENGTH = 6;

const DELIVERY_OPTIONS = [
  {
    id: "standard",
    title: "Standard Demo Delivery",
    subtitle: "Free over threshold · 3–5 business days",
    fee: 0,
  },
  {
    id: "express",
    title: "Express Demo Delivery",
    subtitle: "Priority dispatch · 1–2 business days",
    fee: 14.99,
  },
];

const PAYMENT_OPTIONS = [
  {
    id: "card",
    title: "Demo Card (Mock)",
    subtitle: "Simulated card authorization for preview",
  },
  {
    id: "upi",
    title: "Demo Instant Pay (Mock)",
    subtitle: "Simulated wallet / UPI flow for preview",
  },
  {
    id: "cod",
    title: "Demo Cash on Delivery (Mock)",
    subtitle: "Simulated pay-on-arrival confirmation",
  },
];

function validateFullName(rawValue) {
  const cleaned = rawValue.trim().replace(/\s+/g, " ");
  if (!cleaned) {
    return "Please enter your full name (first and last name).";
  }
  if (!/^[A-Za-z][A-Za-z' -]*$/.test(cleaned)) {
    return "Full name can only contain letters, spaces, hyphens, or apostrophes.";
  }
  const parts = cleaned.split(" ").filter(Boolean);
  if (parts.length < 2) {
    return "Please enter both first name (min 2 chars) and last name (min 2 chars).";
  }
  const firstName = parts[0].replace(/[^A-Za-z]/g, "");
  const lastName = parts[parts.length - 1].replace(/[^A-Za-z]/g, "");
  if (firstName.length < 2) {
    return "First name must be at least 2 characters.";
  }
  if (lastName.length < 2) {
    return "Last name must be at least 2 characters.";
  }
  return "";
}

function validateEmail(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return "Please enter your email address.";
  }
  if (/\s/.test(trimmed)) {
    return "Email address cannot contain spaces.";
  }
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return "Please enter a valid email address (e.g., name@example.com).";
  }
  const [, domain] = trimmed.split("@");
  if (
    !domain ||
    domain.startsWith(".") ||
    domain.endsWith(".") ||
    domain.includes("..")
  ) {
    return "Please enter a valid email domain.";
  }
  return "";
}

function validateStreetAddress(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return `Please enter your street address (at least ${MIN_STREET_CHARS} characters).`;
  }
  if (trimmed.length < MIN_STREET_CHARS) {
    return `Street address must be at least ${MIN_STREET_CHARS} characters (${trimmed.length}/${MIN_STREET_CHARS}).`;
  }
  if (rawValue.length > MAX_STREET_CHARS) {
    return `Street address cannot exceed ${MAX_STREET_CHARS} characters.`;
  }
  return "";
}

function validateCity(rawValue) {
  const cleaned = rawValue.trim().replace(/\s+/g, " ");
  if (!cleaned) {
    return `Please enter your city name (at least ${MIN_CITY_CHARS} characters).`;
  }
  const lettersOnly = cleaned.replace(/[^A-Za-z]/g, "");
  if (lettersOnly.length < MIN_CITY_CHARS) {
    return `City name must be at least ${MIN_CITY_CHARS} characters (e.g., Bo, Goa, Leh).`;
  }
  if (!/^[A-Za-z][A-Za-z .'-]*$/.test(cleaned)) {
    return "City name can only contain letters, spaces, dots, hyphens, or apostrophes.";
  }
  return "";
}

function validatePostalCode(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return `Please enter a ${POSTAL_CODE_LENGTH}-digit postal code.`;
  }
  if (!/^\d{6}$/.test(trimmed)) {
    return `Postal code must contain exactly ${POSTAL_CODE_LENGTH} numbers (${trimmed.length}/${POSTAL_CODE_LENGTH}).`;
  }
  return "";
}

function validateDeliverySelection(value) {
  if (!value) {
    return "Please select a delivery method.";
  }
  return "";
}

function validatePaymentSelection(value) {
  if (!value) {
    return "Please select a demo payment method.";
  }
  return "";
}

export default function CheckoutPage({
  embedded = false,
  hideHero = false,
  onOrderSuccess,
  onContinueShopping,
  onBackToDashboard,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const reduxCartItems = useSelector(selectCartItems);
  const reduxCartSubtotal = useSelector(selectCartSubtotal);
  const reduxCartCount = useSelector(selectCartTotalCount);
  const lastPlacedOrderId = useSelector((state) => state.order.lastPlacedOrderId);

  const buyNowItem = location.state?.buyNowItem || null;
  const isBuyNowFlow = Boolean(buyNowItem);
  const checkoutItems = isBuyNowFlow ? [buyNowItem] : reduxCartItems;

  const checkoutSubtotal = isBuyNowFlow
    ? (buyNowItem.discountPercentage > 0
        ? buyNowItem.price * (1 - buyNowItem.discountPercentage / 100)
        : buyNowItem.price) * (buyNowItem.quantity || 1)
    : reduxCartSubtotal;

  const checkoutCount = isBuyNowFlow
    ? buyNowItem.quantity || 1
    : reduxCartCount;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");

  const [deliveryMethod, setDeliveryMethod] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(null);

  const [touched, setTouched] = useState({
    fullName: false,
    email: false,
    streetAddress: false,
    city: false,
    postalCode: false,
    deliveryMethod: false,
    paymentMethod: false,
  });

  const [popup, setPopup] = useState(null);

  useEffect(() => {
    if (!popup) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setPopup(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [popup]);

  const selectedDelivery =
    DELIVERY_OPTIONS.find((opt) => opt.id === deliveryMethod) || null;
  const selectedPayment =
    PAYMENT_OPTIONS.find((opt) => opt.id === paymentMethod) || null;

  const shippingCost =
    checkoutItems.length > 0 && selectedDelivery ? selectedDelivery.fee : 0;
  const orderTotal = checkoutSubtotal + shippingCost;

  const errors = {
    fullName: validateFullName(fullName),
    email: validateEmail(email),
    streetAddress: validateStreetAddress(streetAddress),
    city: validateCity(city),
    postalCode: validatePostalCode(postalCode),
    deliveryMethod: validateDeliverySelection(deliveryMethod),
    paymentMethod: validatePaymentSelection(paymentMethod),
  };

  const streetCharCount = streetAddress.length;
  const streetTrimmedLen = streetAddress.trim().length;
  const isStreetOverLimit = streetCharCount > MAX_STREET_CHARS;

  const handleGoBack = () => {
    if (embedded && typeof onBackToDashboard === "function") {
      onBackToDashboard();
      return;
    }
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/products");
    }
  };

  const handleBrowseAccessories = (e) => {
    if (embedded && typeof onContinueShopping === "function") {
      if (e) e.preventDefault();
      onContinueShopping();
    }
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setTouched({
      fullName: true,
      email: true,
      streetAddress: true,
      city: true,
      postalCode: true,
      deliveryMethod: true,
      paymentMethod: true,
    });

    const firstError =
      errors.fullName ||
      errors.email ||
      errors.streetAddress ||
      errors.city ||
      errors.postalCode ||
      errors.deliveryMethod ||
      errors.paymentMethod;

    if (firstError) {
      setPopup({
        type: "error",
        title: "Complete Required Fields",
        message: firstError,
      });
      return;
    }

    if (checkoutItems.length === 0) {
      setPopup({
        type: "error",
        title: "Your Cart Is Empty",
        message:
          "Please add at least one mobile accessory to your cart before placing a simulated order.",
      });
      return;
    }

    const cleanName = fullName.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim().toLowerCase();
    const cleanAddress = `${streetAddress.trim()}, ${city.trim()} - ${postalCode.trim()}`;

    const normalizedItems = checkoutItems.map((item) => {
      const unitPrice =
        item.discountPercentage > 0
          ? Number(
              (item.price * (1 - item.discountPercentage / 100)).toFixed(2)
            )
          : Number(item.price) || 0;
      return {
        id: item.id,
        title: item.title || item.name,
        brand: item.brand || "TechGear",
        price: unitPrice,
        quantity: Math.max(1, Number.parseInt(item.quantity, 10) || 1),
        thumbnail: item.thumbnail || item.image,
      };
    });

    dispatch(
      createDemoOrder({
        items: normalizedItems,
        customerName: cleanName,
        email: cleanEmail,
        shippingAddress: cleanAddress,
        shippingMethod: selectedDelivery.title,
        paymentMethod: selectedPayment.title,
        shippingCost,
      })
    );

    if (!isBuyNowFlow) {
      dispatch(clearCart());
    }

    setPopup({
      type: "success",
      title: "Simulated Order Placed",
      message: "Your demo order details have been recorded.",
      details: {
        customerName: cleanName,
        email: cleanEmail,
        destination: cleanAddress,
        deliveryLabel: selectedDelivery.title,
        paymentLabel: selectedPayment.title,
        total: orderTotal,
        itemCount: checkoutCount,
      },
    });
  };

  const activeOrderId = lastPlacedOrderId || popup?.details?.orderId;

  const handleContinueShoppingClick = () => {
    setPopup(null);
    if (embedded && typeof onContinueShopping === "function") {
      onContinueShopping(activeOrderId);
      return;
    }
    navigate("/products");
  };

  const handleTrackOrderStatusClick = () => {
    setPopup(null);
    if (embedded && typeof onOrderSuccess === "function") {
      onOrderSuccess(activeOrderId);
      return;
    }
    navigate("/dashboard");
  };

  return (
    <div
      className={
        embedded
          ? "w-full min-w-0"
          : "min-h-screen w-full bg-slate-50 dark:bg-slate-950"
      }
    >
      <style>{`
        @keyframes checkoutHeroMotion {
          0% {
            transform: scale(1.06) translate3d(-1.5%, -1%, 0);
          }
          50% {
            transform: scale(1.12) translate3d(1%, 1%, 0);
          }
          100% {
            transform: scale(1.08) translate3d(1.8%, -1.2%, 0);
          }
        }
        .checkout-hero-motion {
          animation: checkoutHeroMotion 18s ease-in-out infinite alternate;
          will-change: transform;
        }
      `}</style>

      {/* Top Hero Banner */}
      {!embedded && !hideHero && (
        <header className="relative w-full overflow-hidden border-0 shadow-none bg-slate-950 pt-24 sm:pt-28 pb-10 sm:pb-12">
          <div
            aria-hidden="true"
            style={{ backgroundImage: `url('${CHECKOUT_BG_URL}')` }}
            className="checkout-hero-motion pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-blue-950/70 to-slate-950/85"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-slate-950/85 to-transparent"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-blue-400/50 hover:border-blue-400 bg-slate-900/75 hover:bg-slate-900 text-blue-300 text-[11px] font-bold uppercase tracking-[0.14em] backdrop-blur-xs shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-200 cursor-default">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Express Demo Checkout</span>
              </span>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-white/15 hover:border-blue-400/70 bg-slate-900/75 hover:bg-slate-800 text-xs font-bold text-slate-200 hover:text-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-200 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                <Link
                  to="/products"
                  onClick={handleBrowseAccessories}
                  className="group inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-blue-400/40 hover:border-cyan-300 bg-blue-950/60 hover:bg-blue-900/80 text-xs font-bold text-cyan-200 hover:text-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/25 transition-all duration-200"
                >
                  <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                  <span>Back to Accessories</span>
                </Link>
              </div>
            </div>

            <h1 className="w-fit text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white drop-shadow-md hover:-translate-y-0.5 hover:drop-shadow-[0_12px_24px_rgba(59,130,246,0.4)] transition-all duration-200 cursor-default">
              Simulated{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                Checkout
              </span>
            </h1>

            <p className="max-w-2xl text-xs sm:text-sm text-slate-200/90 leading-relaxed">
              Simulated checkout flow for portfolio demonstration—no real payment is
              processed.
            </p>
          </div>
        </header>
      )}

      <main
        className={
          embedded
            ? "perspective-1400 max-w-7xl w-full min-w-0 mx-auto px-0 py-4 space-y-6"
            : "perspective-1400 max-w-7xl w-full min-w-0 mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8"
        }
      >
        {/* Simulation Notice Banner */}
        <div className="animate-fade-up card-3d min-w-0 rounded-2xl border border-amber-300/90 dark:border-amber-600/50 hover:border-amber-400 bg-amber-50/95 dark:bg-amber-950/35 px-4 sm:px-5 py-3.5 flex items-center gap-3 shadow-sm hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/15 transition-all duration-200">
          <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" />
          </span>
          <p className="text-xs sm:text-sm font-semibold text-amber-800 dark:text-amber-200 min-w-0">
            <strong className="font-extrabold">Simulation Notice:</strong>{" "}
            Payment options below are mock labels for demonstration purposes only.
          </p>
        </div>

        <form
          onSubmit={handlePlaceOrder}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-7 items-start min-w-0"
        >
          {/* Left Column: Customer Address + Delivery & Payment */}
          <div className="lg:col-span-7 min-w-0 space-y-6">
            {/* Customer & Delivery Address Card */}
            <section className="animate-fade-up card-3d group/card min-w-0 relative rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-blue-400/70 bg-white dark:bg-slate-900/95 p-4 sm:p-7 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/20 transition-all duration-300 space-y-5 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-blue-500/8 dark:bg-blue-500/15 blur-3xl"
              />

              <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/70 border border-blue-200/80 dark:border-blue-800/70 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0 shadow-2xs">
                  <MapPin className="w-4 h-4" />
                </span>
                <h2 className="text-base sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  Customer & Delivery Address
                </h2>
              </div>

              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group/field">
                    <User
                      className={`w-4 h-4 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                        touched.fullName && errors.fullName
                          ? "text-rose-500"
                          : "text-slate-400 group-hover/field:text-blue-500"
                      }`}
                    />
                    <input
                      id="checkout-name"
                      type="text"
                      value={fullName}
                      aria-invalid={touched.fullName && Boolean(errors.fullName)}
                      placeholder="First & Last Name (min 2 chars each)"
                      onChange={(e) => setFullName(e.target.value)}
                      onBlur={() =>
                        setTouched((prev) => ({ ...prev, fullName: true }))
                      }
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 transition-all duration-200 ${
                        touched.fullName && errors.fullName
                          ? "border-rose-500 focus:ring-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                          : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15 focus:ring-blue-500"
                      }`}
                    />
                  </div>
                  {touched.fullName && errors.fullName && (
                    <p
                      role="alert"
                      className="flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group/field">
                    <Mail
                      className={`w-4 h-4 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                        touched.email && errors.email
                          ? "text-rose-500"
                          : "text-slate-400 group-hover/field:text-blue-500"
                      }`}
                    />
                    <input
                      id="checkout-email"
                      type="email"
                      value={email}
                      aria-invalid={touched.email && Boolean(errors.email)}
                      placeholder="name@example.com"
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() =>
                        setTouched((prev) => ({ ...prev, email: true }))
                      }
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 transition-all duration-200 ${
                        touched.email && errors.email
                          ? "border-rose-500 focus:ring-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                          : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15 focus:ring-blue-500"
                      }`}
                    />
                  </div>
                  {touched.email && errors.email && (
                    <p
                      role="alert"
                      className="flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                {/* Street Address */}
                <div className="sm:col-span-2 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <label
                      htmlFor="checkout-street"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      Street Address <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] font-semibold text-slate-400">
                      Min {MIN_STREET_CHARS} · Max {MAX_STREET_CHARS} chars
                    </span>
                  </div>

                  <div className="relative group/field">
                    <Home
                      className={`w-4 h-4 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                        (touched.streetAddress && errors.streetAddress) ||
                        isStreetOverLimit
                          ? "text-rose-500"
                          : "text-slate-400 group-hover/field:text-blue-500"
                      }`}
                    />
                    <input
                      id="checkout-street"
                      type="text"
                      value={streetAddress}
                      aria-invalid={
                        (touched.streetAddress &&
                          Boolean(errors.streetAddress)) ||
                        isStreetOverLimit
                      }
                      aria-describedby="checkout-street-counter"
                      placeholder="House/Flat No., Street, Area (min 6 characters)"
                      onChange={(e) => setStreetAddress(e.target.value)}
                      onBlur={() =>
                        setTouched((prev) => ({ ...prev, streetAddress: true }))
                      }
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 transition-all duration-200 ${
                        (touched.streetAddress && errors.streetAddress) ||
                        isStreetOverLimit
                          ? "border-rose-500 focus:ring-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                          : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15 focus:ring-blue-500"
                      }`}
                    />
                  </div>

                  <div
                    id="checkout-street-counter"
                    className="flex items-center justify-between gap-2 flex-wrap text-[11px] font-semibold pt-0.5"
                  >
                    <span
                      className={
                        streetTrimmedLen < MIN_STREET_CHARS
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }
                    >
                      {streetTrimmedLen < MIN_STREET_CHARS
                        ? `${MIN_STREET_CHARS - streetTrimmedLen} more char${
                            MIN_STREET_CHARS - streetTrimmedLen === 1 ? "" : "s"
                          } needed`
                        : "Minimum street address length met"}
                    </span>
                    <span
                      className={`tabular-nums font-bold ${
                        isStreetOverLimit
                          ? "text-rose-600 dark:text-rose-400"
                          : streetCharCount >= MAX_STREET_CHARS - 20
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {streetCharCount} / {MAX_STREET_CHARS} characters
                    </span>
                  </div>

                  {touched.streetAddress && errors.streetAddress && (
                    <p
                      role="alert"
                      className="flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.streetAddress}</span>
                    </p>
                  )}
                </div>

                {/* City */}
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    City <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group/field">
                    <Building2
                      className={`w-4 h-4 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                        touched.city && errors.city
                          ? "text-rose-500"
                          : "text-slate-400 group-hover/field:text-blue-500"
                      }`}
                    />
                    <input
                      id="checkout-city"
                      type="text"
                      value={city}
                      aria-invalid={touched.city && Boolean(errors.city)}
                      placeholder="Enter city (min 2 chars, e.g., Goa, Leh)"
                      onChange={(e) => setCity(e.target.value)}
                      onBlur={() =>
                        setTouched((prev) => ({ ...prev, city: true }))
                      }
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 transition-all duration-200 ${
                        touched.city && errors.city
                          ? "border-rose-500 focus:ring-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                          : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15 focus:ring-blue-500"
                      }`}
                    />
                  </div>
                  {touched.city && errors.city && (
                    <p
                      role="alert"
                      className="flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.city}</span>
                    </p>
                  )}
                </div>

                {/* Postal Code */}
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor="checkout-postal"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Postal Code <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group/field">
                    <Hash
                      className={`w-4 h-4 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                        touched.postalCode && errors.postalCode
                          ? "text-rose-500"
                          : "text-slate-400 group-hover/field:text-blue-500"
                      }`}
                    />
                    <input
                      id="checkout-postal"
                      type="text"
                      inputMode="numeric"
                      maxLength={POSTAL_CODE_LENGTH}
                      value={postalCode}
                      aria-invalid={
                        touched.postalCode && Boolean(errors.postalCode)
                      }
                      placeholder="6-digit postal code (e.g., 403001)"
                      onChange={(e) => {
                        const digitsOnly = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, POSTAL_CODE_LENGTH);
                        setPostalCode(digitsOnly);
                      }}
                      onBlur={() =>
                        setTouched((prev) => ({ ...prev, postalCode: true }))
                      }
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 text-xs sm:text-sm text-slate-900 dark:text-white tabular-nums shadow-2xs hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 transition-all duration-200 ${
                        touched.postalCode && errors.postalCode
                          ? "border-rose-500 focus:ring-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                          : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15 focus:ring-blue-500"
                      }`}
                    />
                  </div>
                  {touched.postalCode && errors.postalCode && (
                    <p
                      role="alert"
                      className="flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.postalCode}</span>
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Delivery & Demo Payment Method Card */}
            <section className="animate-fade-up card-3d min-w-0 relative rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-blue-400/70 bg-white dark:bg-slate-900/95 p-4 sm:p-7 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/20 transition-all duration-300 space-y-6">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-cyan-50 dark:bg-cyan-950/70 border border-cyan-200/80 dark:border-cyan-800/70 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0 shadow-2xs">
                  <CreditCard className="w-4 h-4" />
                </span>
                <h2 className="text-base sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  Delivery & Demo Payment Method
                </h2>
              </div>

              {/* Delivery Options */}
              <div className="space-y-2 min-w-0">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Select Delivery Option <span className="text-rose-500">*</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {DELIVERY_OPTIONS.map((option) => {
                    const active = deliveryMethod === option.id;
                    const showErrorBorder =
                      touched.deliveryMethod && Boolean(errors.deliveryMethod);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setDeliveryMethod(option.id);
                          setTouched((prev) => ({
                            ...prev,
                            deliveryMethod: true,
                          }));
                        }}
                        className={`min-w-0 text-left rounded-2xl border p-3.5 sm:p-4 shadow-xs hover:-translate-y-1 hover:shadow-xl transition-all duration-200 cursor-pointer space-y-1.5 ${
                          active
                            ? "border-blue-600 dark:border-cyan-400 ring-2 ring-blue-500/25 bg-blue-50/50 dark:bg-blue-950/35 hover:shadow-blue-600/20"
                            : showErrorBorder
                            ? "border-rose-500 bg-rose-50/40 dark:bg-rose-950/20 hover:shadow-rose-600/15"
                            : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 hover:border-blue-400 hover:bg-white dark:hover:bg-slate-800 hover:shadow-blue-600/15"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white min-w-0">
                            {option.id === "express" ? (
                              <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                            ) : (
                              <Truck className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0" />
                            )}
                            <span className="truncate">{option.title}</span>
                          </span>
                          <span className="text-xs font-extrabold text-blue-600 dark:text-cyan-300 tabular-nums shrink-0">
                            {option.fee === 0
                              ? "FREE"
                              : formatCurrency(option.fee)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {option.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {touched.deliveryMethod && errors.deliveryMethod && (
                  <p
                    role="alert"
                    className="flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.deliveryMethod}</span>
                  </p>
                )}
              </div>

              {/* Payment Method Chips */}
              <div className="space-y-2 pt-1 min-w-0">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Select Demo Payment Method{" "}
                  <span className="text-rose-500">*</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PAYMENT_OPTIONS.map((pm) => {
                    const active = paymentMethod === pm.id;
                    const showErrorBorder =
                      touched.paymentMethod && Boolean(errors.paymentMethod);
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setPaymentMethod(pm.id);
                          setTouched((prev) => ({
                            ...prev,
                            paymentMethod: true,
                          }));
                        }}
                        className={`min-w-0 text-left rounded-2xl border p-3.5 shadow-2xs hover:-translate-y-1 hover:shadow-lg transition-all duration-200 cursor-pointer space-y-1 ${
                          active
                            ? "border-blue-600 dark:border-cyan-400 bg-blue-600 text-white shadow-md shadow-blue-600/25"
                            : showErrorBorder
                            ? "border-rose-500 bg-rose-50/40 dark:bg-rose-950/20 text-slate-800 dark:text-slate-200 hover:shadow-rose-600/15"
                            : "border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-800 dark:text-slate-200 hover:border-blue-400 hover:bg-white dark:hover:bg-slate-800 hover:shadow-blue-600/15"
                        }`}
                      >
                        <p className="text-xs font-extrabold">{pm.title}</p>
                        <p
                          className={`text-[11px] ${
                            active
                              ? "text-blue-100"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {pm.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {touched.paymentMethod && errors.paymentMethod && (
                  <p
                    role="alert"
                    className="flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.paymentMethod}</span>
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Order Summary Card */}
          <aside className="lg:col-span-5 min-w-0 lg:sticky lg:top-24 animate-fade-up card-3d relative rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-blue-400/70 bg-white dark:bg-slate-900/95 p-4 sm:p-6 xl:p-8 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/20 transition-all duration-300 space-y-5 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 w-60 h-60 rounded-full bg-cyan-500/10 dark:bg-cyan-400/15 blur-3xl"
            />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h2 className="text-base sm:text-lg xl:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 min-w-0">
                <ShoppingBag className="w-5 h-5 text-blue-600 dark:text-cyan-400 shrink-0" />
                <span className="truncate">Order Summary ({checkoutCount})</span>
              </h2>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200/80 dark:border-blue-800/70 text-[10px] sm:text-[11px] font-bold text-blue-700 dark:text-cyan-300 whitespace-nowrap shrink-0">
                {isBuyNowFlow ? "Buy Now · Demo" : "Demo Mode"}
              </span>
            </div>

            {checkoutItems.length === 0 ? (
              <div className="relative z-10 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center space-y-3">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  Your cart is currently empty.
                </p>
                <Link
                  to="/products"
                  onClick={handleBrowseAccessories}
                  className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all"
                >
                  <span>Browse Accessories</span>
                </Link>
              </div>
            ) : (
              <div className="relative z-10 space-y-3 divide-y divide-slate-200/80 dark:divide-slate-800 min-w-0">
                {checkoutItems.map((item) => {
                  const unitPrice =
                    item.discountPercentage > 0
                      ? item.price * (1 - item.discountPercentage / 100)
                      : item.price;
                  const lineTotal = unitPrice * (item.quantity || 1);
                  return (
                    <div
                      key={item.id}
                      className="pt-3 first:pt-0 flex items-center justify-between gap-2.5 min-w-0 rounded-xl p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1.5 flex items-center justify-center shrink-0">
                          <img
                            src={item.thumbnail || item.image}
                            alt={item.title || item.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                            {item.title || item.name}
                          </p>
                          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            Qty: {item.quantity || 1}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white tabular-nums shrink-0 whitespace-nowrap">
                        {formatCurrency(lineTotal)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Totals Breakdown */}
            <div className="relative z-10 pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5 text-xs sm:text-sm min-w-0">
              <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                <span>Subtotal</span>
                <span className="font-bold tabular-nums whitespace-nowrap shrink-0">
                  {formatCurrency(checkoutSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                <span>Shipping</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap shrink-0">
                  {!selectedDelivery
                    ? "Select delivery"
                    : shippingCost === 0
                    ? "FREE"
                    : formatCurrency(shippingCost)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 text-base sm:text-lg font-black text-slate-900 dark:text-white">
                <span>Total</span>
                <span className="tabular-nums whitespace-nowrap shrink-0">
                  {formatCurrency(orderTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="relative z-10 btn-3d w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 whitespace-nowrap shadow-lg shadow-blue-600/30 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/45 active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Place Simulated Order</span>
            </button>

            <div className="relative z-10 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Portfolio showcase only · Zero real charges</span>
            </div>
          </aside>
        </form>
      </main>

      {/* Centered Validation Error / Order Confirmation Popup */}
      {popup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-popup-title"
          onClick={() => setPopup(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`card-3d relative w-full max-w-md rounded-3xl border bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5 ${
              popup.type === "error"
                ? "border-rose-400/60 dark:border-rose-500/50 shadow-rose-950/35"
                : "border-blue-400/50 dark:border-cyan-400/40 shadow-blue-950/40"
            }`}
          >
            <button
              type="button"
              aria-label="Close popup notification"
              onClick={() => setPopup(null)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-500 flex items-center justify-center shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 absolute top-4 right-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {popup.type === "error" ? (
              <>
                <div className="flex flex-col items-center text-center space-y-3 pt-1">
                  <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 to-red-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/35">
                    <AlertCircle className="w-7 h-7" />
                  </span>
                  <h2
                    id="checkout-popup-title"
                    className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
                  >
                    {popup.title}
                  </h2>
                </div>

                <div className="rounded-2xl border border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 p-4 text-center text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300">
                  {popup.message}
                </div>

                <button
                  type="button"
                  onClick={() => setPopup(null)}
                  className="btn-3d w-full py-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold cursor-pointer"
                >
                  OK
                </button>
              </>
            ) : (
              <>
                <div className="flex flex-col items-center text-center space-y-2.5 pt-1">
                  <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/35">
                    <CheckCircle2 className="w-7 h-7" />
                  </span>
                  <h2
                    id="checkout-popup-title"
                    className="text-xl font-extrabold text-slate-900 dark:text-white"
                  >
                    {popup.title}
                  </h2>
                  {activeOrderId && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Order ID:{" "}
                      <strong className="text-blue-600 dark:text-cyan-300">
                        {activeOrderId}
                      </strong>
                    </p>
                  )}
                </div>

                {popup.details && (
                  <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 p-4 space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400 font-semibold">
                        Customer:
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {popup.details.customerName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400 font-semibold">
                        Address:
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white text-right">
                        {popup.details.destination}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400 font-semibold">
                        Delivery:
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {popup.details.deliveryLabel}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400 font-semibold">
                        Payment:
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {popup.details.paymentLabel}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400 font-semibold">
                        Total Paid (Demo):
                      </span>
                      <span className="font-extrabold text-blue-600 dark:text-cyan-300 tabular-nums">
                        {formatCurrency(popup.details.total)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={handleContinueShoppingClick}
                    className="btn-3d w-full sm:flex-1 py-3 px-4 rounded-full border border-slate-300 dark:border-slate-700 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-bold shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                  <button
                    type="button"
                    onClick={handleTrackOrderStatusClick}
                    className="btn-3d w-full sm:flex-1 py-3 px-4 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-lg hover:-translate-y-0.5 hover:shadow-xl transition-all cursor-pointer"
                  >
                    Track Order Status
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}