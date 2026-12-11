// src/pages/CartPage.jsx
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Tag,
  Percent,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import {
  clearCart,
  decreaseQuantity,
  increaseQuantity,
  removeItem,
  selectCartItems,
  selectCartSubtotal,
} from "../redux/cartSlice";
import {
  applyCouponCode,
  clearAppliedCoupon,
} from "../redux/orderSlice";
import { pushToast } from "../redux/uiSlice";
import { formatCurrency } from "../utils/formatters";

const CART_BG_URL = "/images/Image-10.png";

function formatCouponOfferLabel(coupon) {
  if (coupon?.label) return coupon.label;
  if (coupon?.discountAmount) {
    return `$${Number(coupon.discountAmount).toFixed(2)} OFF`;
  }
  return `${Number(coupon?.discountPercent || 0)}% OFF`;
}

function calculateCouponDiscountAmount(coupon, subtotal) {
  if (!coupon || subtotal <= 0) return 0;
  const minOrder = Number(coupon.minOrder ?? coupon.minSubtotal ?? 0) || 0;
  if (minOrder > 0 && subtotal < minOrder) return 0;

  let amount = 0;
  if (coupon.discountAmount) {
    amount = Number(coupon.discountAmount) || 0;
  } else {
    amount = (subtotal * (Number(coupon.discountPercent) || 0)) / 100;
    if (coupon.maxDiscount && Number(coupon.maxDiscount) > 0) {
      amount = Math.min(amount, Number(coupon.maxDiscount));
    }
  }

  return Number(Math.max(0, Math.min(subtotal, amount)).toFixed(2));
}

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const { coupons = [], appliedCouponCode } = useSelector((state) => state.order);
  const storeSettings = useSelector((state) => state.ui?.storeSettings || {});
  const isSignedIn = useSelector((state) => Boolean(state.user?.isSignedIn));

  const [couponInput, setCouponInput] = useState(appliedCouponCode || "");
  const [couponMsg, setCouponMsg] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setCouponInput(appliedCouponCode || "");
  }, [appliedCouponCode]);

  useEffect(() => {
    if (!deleteTarget) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setDeleteTarget(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [deleteTarget]);

  const activeCoupons = coupons.filter((c) => c && c.active !== false);
  const activeCoupon =
    activeCoupons.find(
      (c) =>
        String(c.code || "").toUpperCase() ===
        String(appliedCouponCode || "").toUpperCase()
    ) || null;

  const activeMinOrder =
    Number(activeCoupon?.minOrder ?? activeCoupon?.minSubtotal ?? 0) || 0;

  useEffect(() => {
    if (activeCoupon && activeMinOrder > 0 && subtotal < activeMinOrder) {
      dispatch(clearAppliedCoupon());
      setCouponMsg({
        type: "error",
        text: `Coupon ${activeCoupon.code} requires a minimum order of ${formatCurrency(
          activeMinOrder
        )}.`,
      });
    }
  }, [activeCoupon, activeMinOrder, subtotal, dispatch]);

  const discount = activeCoupon
    ? calculateCouponDiscountAmount(activeCoupon, subtotal)
    : 0;

  const freeShippingThreshold = Number(storeSettings.freeShippingThreshold || 75);
  const standardShippingFee = Number(storeSettings.standardShippingFee || 6.99);
  const shipping =
    items.length === 0
      ? 0
      : subtotal >= freeShippingThreshold
      ? 0
      : standardShippingFee;

  const finalTotal = Number(
    Math.max(0, subtotal - discount + shipping).toFixed(2)
  );
  const totalQty = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  const applyCodeValue = (rawCode) => {
    const cleaned = String(rawCode ?? couponInput)
      .trim()
      .toUpperCase();
    setCouponInput(cleaned);

    if (!cleaned) {
      dispatch(clearAppliedCoupon());
      setCouponMsg({ type: "info", text: "Coupon cleared." });
      return;
    }

    const found = activeCoupons.find(
      (c) => String(c.code || "").toUpperCase() === cleaned
    );

    if (!found) {
      setCouponMsg({
        type: "error",
        text: `Invalid or inactive code "${cleaned}".`,
      });
      return;
    }

    const minOrder = Number(found.minOrder ?? found.minSubtotal ?? 0) || 0;
    if (minOrder > 0 && subtotal < minOrder) {
      setCouponMsg({
        type: "error",
        text: `Minimum order of ${formatCurrency(minOrder)} required for ${
          found.code
        }.`,
      });
      return;
    }

    dispatch(applyCouponCode(found.code));
    setCouponMsg({
      type: "success",
      text: `Applied ${found.code} (${formatCouponOfferLabel(found)}).`,
    });
    if (typeof pushToast === "function") {
      dispatch(
        pushToast({
          message: `Applied coupon ${found.code}.`,
          type: "success",
        })
      );
    }
  };

  const handleApply = (e) => {
    e.preventDefault();
    applyCodeValue(couponInput);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === "clear-all") {
      dispatch(clearCart());
      dispatch(clearAppliedCoupon());
      setCouponMsg(null);
      if (typeof pushToast === "function") {
        dispatch(
          pushToast({
            message: "Cleared all items from your cart.",
            type: "info",
          })
        );
      }
    } else if (deleteTarget.item) {
      dispatch(removeItem(deleteTarget.item.id));
      if (typeof pushToast === "function") {
        dispatch(
          pushToast({
            message: `Removed "${deleteTarget.item.title}" from cart.`,
            type: "info",
          })
        );
      }
    }

    setDeleteTarget(null);
  };

  const handleCheckout = () => {
    if (items.length === 0) return;

    if (!isSignedIn) {
      if (typeof pushToast === "function") {
        dispatch(
          pushToast({
            message:
              "Please sign in first to open checkout in your customer dashboard.",
            type: "info",
          })
        );
      }
      navigate("/login", {
        state: {
          postLoginPath: "/customer",
          openCheckout: true,
          returnTo: location.pathname,
        },
      });
      return;
    }

    navigate("/customer", { state: { openCheckout: true } });
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 pb-16">
      <style>{`
        @keyframes cartHeroDrift {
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
        .cart-hero-drift {
          animation: cartHeroDrift 18s ease-in-out infinite alternate;
          will-change: transform;
        }
        .cart-offers-scroll::-webkit-scrollbar {
          height: 6px;
        }
        .cart-offers-scroll::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.55);
          border-radius: 9999px;
        }
      `}</style>

      {/* Hero Header */}
      <header className="relative w-full overflow-hidden bg-slate-950 pt-24 sm:pt-28 pb-12 sm:pb-14">
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url('${CART_BG_URL}')` }}
          className="cart-hero-drift pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-blue-950/70 to-slate-950/85"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-blue-400/50 hover:border-cyan-300 bg-slate-900/80 hover:bg-slate-900 text-cyan-300 text-[11px] font-bold uppercase tracking-[0.14em] shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/25 transition-all duration-200 cursor-default">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Shopping Bag & Offers</span>
            </span>

            <h1 className="w-fit text-3xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow-md hover:-translate-y-0.5 hover:drop-shadow-[0_12px_24px_rgba(59,130,246,0.45)] transition-all duration-200 cursor-default">
              Shopping{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                Cart ({totalQty})
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-200/90">
              {subtotal >= freeShippingThreshold
                ? `Free shipping unlocked on orders ${formatCurrency(
                    freeShippingThreshold
                  )} and above.`
                : `Add ${formatCurrency(
                    Math.max(0, freeShippingThreshold - subtotal)
                  )} more to unlock free shipping.`}
            </p>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-white/20 hover:border-cyan-400/70 bg-slate-900/80 hover:bg-slate-800 text-xs sm:text-sm font-bold text-white shadow-md hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/25 transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {items.length === 0 ? (
          <div className="max-w-xl mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 bg-white dark:bg-slate-900 p-8 sm:p-10 text-center space-y-5 shadow-lg hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-300">
            <p className="text-xl font-extrabold text-slate-900 dark:text-white">
              Your shopping cart is empty
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Add mobile accessories from the catalog to calculate totals and
              checkout.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-sm font-extrabold shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/40 transition-all duration-200"
            >
              <span>Browse Accessories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items & Clear Button */}
            <div className="lg:col-span-7 space-y-4">
              {items.map((item) => {
                const unitPrice = Number(item.price) || 0;
                const qty = Number(item.quantity) || 1;

                return (
                  <div
                    key={item.id}
                    className="group/item rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white hover:bg-blue-50/30 dark:bg-slate-900/95 dark:hover:bg-slate-800/75 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Link
                        to={`/products/${item.id}`}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-slate-200/90 dark:border-slate-800 group-hover/item:border-blue-400 dark:group-hover/item:border-cyan-400 bg-slate-50 dark:bg-slate-800/80 p-2 flex items-center justify-center shrink-0 shadow-xs group-hover/item:-translate-y-0.5 group-hover/item:scale-105 group-hover/item:shadow-lg group-hover/item:shadow-blue-600/20 transition-all duration-200"
                      >
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover/item:scale-105"
                        />
                      </Link>
                      <div className="min-w-0 space-y-1">
                        {item.brand && (
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider">
                            {item.brand}
                          </span>
                        )}
                        <Link
                          to={`/products/${item.id}`}
                          className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white group-hover/item:text-blue-600 dark:group-hover/item:text-cyan-300 truncate block transition-colors"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatCurrency(unitPrice)} each
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                      <div className="inline-flex items-center rounded-2xl border border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-cyan-400 bg-slate-50 dark:bg-slate-800 p-1 shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-blue-600/15 transition-all duration-200">
                        <button
                          type="button"
                          onClick={() => dispatch(decreaseQuantity(item.id))}
                          aria-label={`Decrease quantity of ${item.title}`}
                          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white dark:hover:bg-cyan-500 dark:hover:text-slate-950 active:scale-95 transition-all duration-150 cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-3 text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => dispatch(increaseQuantity(item.id))}
                          aria-label={`Increase quantity of ${item.title}`}
                          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white dark:hover:bg-cyan-500 dark:hover:text-slate-950 active:scale-95 transition-all duration-150 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-right min-w-20">
                        <p className="font-black text-sm sm:text-base text-slate-900 dark:text-white tabular-nums">
                          {formatCurrency(unitPrice * qty)}
                        </p>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: "item", item })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200/90 dark:border-rose-800/70 hover:border-rose-500 bg-rose-50/80 hover:bg-rose-600 dark:bg-rose-950/40 dark:hover:bg-rose-600 text-xs font-bold text-rose-600 hover:text-white dark:text-rose-400 dark:hover:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose-600/30 mt-1 transition-all duration-200 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => setDeleteTarget({ type: "clear-all" })}
                className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 hover:border-rose-400 bg-white dark:bg-slate-900 text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose-600/15 transition-all duration-200 cursor-pointer"
              >
                Clear Entire Cart
              </button>
            </div>

            {/* Order Summary, Coupon Input + Admin Offers Below Input, & Checkout */}
            <aside className="lg:col-span-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900/95 p-6 shadow-lg hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-200 space-y-5 lg:sticky lg:top-24">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Order Summary
                </h2>
                <span className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-cyan-300 text-xs font-bold">
                  {totalQty} item{totalQty === 1 ? "" : "s"}
                </span>
              </div>

              {/* Coupon Code Input Box */}
              <div className="rounded-2xl border border-blue-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/45 p-3.5 space-y-3 shadow-2xs hover:shadow-md transition-all duration-200">
                <form onSubmit={handleApply} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-4 h-4 text-blue-600 dark:text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) =>
                        setCouponInput(e.target.value.toUpperCase())
                      }
                      placeholder="Promo code (e.g. GEAR10)"
                      className="w-full pl-10 pr-3 py-2.5 rounded-full border border-slate-200/90 dark:border-slate-700 hover:border-blue-400 dark:hover:border-cyan-400 bg-white dark:bg-slate-900 text-xs sm:text-sm font-bold text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full border border-blue-200/90 dark:border-blue-800/70 bg-white hover:bg-blue-600 dark:bg-slate-900 dark:hover:bg-blue-500 hover:border-blue-600 text-blue-700 hover:text-white dark:text-cyan-300 dark:hover:text-white text-xs font-extrabold shadow-2xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/25 transition-all duration-200 cursor-pointer shrink-0"
                  >
                    Apply
                  </button>
                </form>

                {couponMsg && (
                  <p
                    className={`flex items-center gap-1.5 text-xs font-bold ${
                      couponMsg.type === "error"
                        ? "text-rose-600 dark:text-rose-400"
                        : couponMsg.type === "info"
                        ? "text-slate-600 dark:text-slate-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {couponMsg.type === "error" ? (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{couponMsg.text}</span>
                  </p>
                )}

                {/* Coupons Added by Admin Shown Below Coupon Input Box */}
                {activeCoupons.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        <Percent className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                        <span>
                          Available Offers ({activeCoupons.length})
                        </span>
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Tap to apply
                      </span>
                    </div>

                    <div className="cart-offers-scroll flex items-stretch gap-2.5 overflow-x-auto pt-2.5 pb-2 px-0.5">
                      {activeCoupons.map((coupon) => {
                        const isSelected =
                          activeCoupon &&
                          String(activeCoupon.code).toUpperCase() ===
                            String(coupon.code).toUpperCase();
                        const minOrder =
                          Number(
                            coupon.minOrder ?? coupon.minSubtotal ?? 0
                          ) || 0;

                        return (
                          <button
                            key={coupon.id || coupon.code}
                            type="button"
                            onClick={() => applyCodeValue(coupon.code)}
                            className={`min-w-[195px] text-left rounded-2xl border px-3.5 py-2.5 transition-all duration-200 cursor-pointer shrink-0 shadow-2xs hover:-translate-y-1 hover:shadow-lg ${
                              isSelected
                                ? "border-blue-600 dark:border-cyan-400 bg-blue-50/90 dark:bg-blue-950/60 ring-2 ring-blue-500/25 shadow-md"
                                : "border-slate-200/90 dark:border-slate-700 hover:border-blue-400 dark:hover:border-cyan-400 bg-white dark:bg-slate-900 hover:shadow-blue-600/15"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5 text-xs font-extrabold">
                              <span className="text-blue-600 dark:text-cyan-300">
                                {coupon.code}
                              </span>
                              <span className="text-slate-400">•</span>
                              <span className="text-slate-900 dark:text-white truncate">
                                {formatCouponOfferLabel(coupon)}
                              </span>
                            </div>
                            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1 truncate">
                              {minOrder > 0
                                ? `Min order ${formatCurrency(minOrder)}`
                                : coupon.description || "Admin store offer"}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2 text-sm border-t border-slate-100 dark:border-slate-800 pt-4">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Discount ({activeCoupon?.code})</span>
                    <span className="tabular-nums">
                      -{formatCurrency(discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Estimated Shipping</span>
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                    {shipping === 0 ? "FREE" : formatCurrency(shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-base sm:text-lg font-extrabold text-slate-900 dark:text-white pt-2.5 border-t border-slate-200 dark:border-slate-800">
                  <span>Final Total</span>
                  <span className="text-blue-700 dark:text-cyan-300 tabular-nums">
                    {formatCurrency(finalTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-sm font-extrabold shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/40 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2 shadow-2xs hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200">
                  <Truck className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 shrink-0" />
                  <span>Fast Dispatch</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2 shadow-2xs hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Protected Checkout</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Cancel / Confirm Popup for Deleting Cart Item or Clearing Cart */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-confirm-modal-title"
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-rose-400/60 dark:border-rose-500/50 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5"
          >
            <button
              type="button"
              aria-label="Close confirmation dialog"
              onClick={() => setDeleteTarget(null)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-500 flex items-center justify-center shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 absolute top-4 right-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 to-red-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/35">
                <Trash2 className="w-7 h-7" />
              </span>
              <h2
                id="cart-confirm-modal-title"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
              >
                {deleteTarget.type === "clear-all"
                  ? "Clear Entire Cart?"
                  : "Remove Item from Cart?"}
              </h2>
            </div>

            <div className="rounded-2xl border border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 p-4 text-center text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300">
              {deleteTarget.type === "clear-all" ? (
                <>
                  Are you sure you want to remove all{" "}
                  <strong className="font-extrabold">{totalQty}</strong>{" "}
                  item{totalQty === 1 ? "" : "s"} from your shopping cart?
                </>
              ) : (
                <>
                  Are you sure you want to remove{" "}
                  <strong className="font-extrabold">
                    {deleteTarget.item?.title}
                  </strong>{" "}
                  from your shopping cart?
                </>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-3 rounded-full border border-slate-300 dark:border-slate-700 hover:border-slate-400 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-3 rounded-full bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white text-sm font-bold shadow-lg shadow-rose-600/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-rose-600/40 transition-all duration-200 cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}