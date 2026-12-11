// src/components/CartDrawer.jsx
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  X,
  Plus,
  Minus,
  Trash2,
  Tag,
  Percent,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import {
  addItem,
  clearCart,
  decreaseQuantity,
  increaseQuantity,
  removeItem,
  selectCartItems,
  selectCartSubtotal,
  selectCartTotalCount,
} from "../redux/cartSlice";
import {
  applyCouponCode,
  clearAppliedCoupon,
} from "../redux/orderSlice";
import { pushToast, setCartDrawerOpen } from "../redux/uiSlice";
import { formatCurrency } from "../utils/formatters";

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

export default function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const isOpen = useSelector((state) => state.ui.cartDrawerOpen);
  const items = useSelector(selectCartItems);
  const totalCount = useSelector(selectCartTotalCount);
  const subtotal = useSelector(selectCartSubtotal);
  const { coupons = [], appliedCouponCode } = useSelector((state) => state.order);
  const storeSettings = useSelector((state) => state.ui?.storeSettings || {});
  const isSignedIn = useSelector((state) => Boolean(state.user?.isSignedIn));
  const catalogProducts = useSelector(
    (state) => state.products?.items || state.products?.products || []
  );

  const [couponInput, setCouponInput] = useState(appliedCouponCode || "");
  const [couponMsg, setCouponMsg] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setCouponInput(appliedCouponCode || "");
  }, [appliedCouponCode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (deleteTarget) {
          setDeleteTarget(null);
        } else {
          dispatch(setCartDrawerOpen(false));
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, deleteTarget, dispatch]);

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

  if (!isOpen) return null;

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

  const inCartIds = new Set(items.map((item) => item.id));
  const suggestedAccessories = Array.isArray(catalogProducts)
    ? catalogProducts.filter((prod) => prod && !inCartIds.has(prod.id)).slice(0, 4)
    : [];

  const closeDrawer = () => {
    setDeleteTarget(null);
    dispatch(setCartDrawerOpen(false));
  };

  const triggerDashboardView = (viewName) => {
    closeDrawer();
    if (isSignedIn) {
      try {
        window.dispatchEvent(
          new CustomEvent("storefront-dashboard-view", { detail: { view: viewName } })
        );
      } catch {
        // Ignore custom event errors
      }
      navigate("/customer", {
        state: {
          dashboardView: viewName,
          openCheckout: viewName === "checkout",
          _ts: Date.now(),
        },
      });
    } else if (viewName === "browse") {
      navigate("/products");
    } else if (viewName === "cart") {
      navigate("/cart");
    } else {
      navigate("/login", {
        state: {
          postLoginPath: "/customer",
          dashboardView: "checkout",
          openCheckout: true,
          returnTo: location.pathname,
        },
      });
    }
  };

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

  const handleCouponSubmit = (e) => {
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
      closeDrawer();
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
          dashboardView: "checkout",
          openCheckout: true,
          returnTo: location.pathname,
        },
      });
      return;
    }
    triggerDashboardView("checkout");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <style>{`
        .drawer-offers-scroll::-webkit-scrollbar {
          height: 5px;
        }
        .drawer-offers-scroll::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.55);
          border-radius: 9999px;
        }
      `}</style>

      <div
        onClick={closeDrawer}
        aria-hidden="true"
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-[1px]"
      />

      <aside
        aria-label="Shopping Cart Drawer"
        className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full"
      >
        <div className="px-5 py-4 border-b border-slate-200/90 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white flex items-center justify-center shadow-md shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/40 transition-all duration-200 cursor-pointer">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Shopping Cart ({totalCount})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Free shipping over {formatCurrency(freeShippingThreshold)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="w-8 h-8 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-400 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-300 flex items-center justify-center shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/30 space-y-3">
              <p className="font-extrabold text-sm text-slate-900 dark:text-white">
                Your cart is empty
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Browse mobile accessories to add chargers, cases, or earbuds.
              </p>
              <button
                type="button"
                onClick={() => triggerDashboardView("browse")}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-extrabold shadow-md shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <>
              {items.map((item) => {
                const unitPrice = Number(item.price) || 0;
                const qty = Number(item.quantity) || 1;

                return (
                  <div
                    key={item.id}
                    className="group/item flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white hover:bg-blue-50/30 dark:bg-slate-800/40 dark:hover:bg-slate-800/75 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200"
                  >
                    <Link
                      to={`/products/${item.id}`}
                      onClick={closeDrawer}
                      className="w-14 h-14 rounded-xl border border-slate-200/90 dark:border-slate-700 group-hover/item:border-blue-400 dark:group-hover/item:border-cyan-400 bg-slate-50 dark:bg-slate-900 p-1.5 flex items-center justify-center shrink-0 shadow-2xs group-hover/item:-translate-y-0.5 group-hover/item:scale-105 group-hover/item:shadow-lg group-hover/item:shadow-blue-600/20 transition-all duration-200"
                    >
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover/item:scale-105"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/products/${item.id}`}
                        onClick={closeDrawer}
                        className="text-sm font-extrabold text-slate-900 dark:text-white group-hover/item:text-blue-600 dark:group-hover/item:text-cyan-300 truncate block transition-colors"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        {formatCurrency(unitPrice)} each
                      </p>

                      <div className="mt-2 flex items-center gap-2">
                        <div className="inline-flex items-center rounded-xl border border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-cyan-400 bg-slate-50 dark:bg-slate-900 p-0.5 shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-blue-600/15 transition-all duration-200">
                          <button
                            type="button"
                            onClick={() => dispatch(decreaseQuantity(item.id))}
                            aria-label={`Decrease quantity of ${item.title}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white dark:hover:bg-cyan-500 dark:hover:text-slate-950 active:scale-95 transition-all duration-150 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-extrabold text-slate-900 dark:text-white tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => dispatch(increaseQuantity(item.id))}
                            aria-label={`Increase quantity of ${item.title}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white dark:hover:bg-cyan-500 dark:hover:text-slate-950 active:scale-95 transition-all duration-150 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: "item", item })}
                          aria-label={`Remove ${item.title}`}
                          className="p-2 rounded-xl border border-rose-200/90 dark:border-rose-800/70 hover:border-rose-500 bg-rose-50/80 hover:bg-rose-600 dark:bg-rose-950/40 dark:hover:bg-rose-600 text-rose-600 hover:text-white dark:text-rose-400 dark:hover:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose-600/30 transition-all duration-200 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right font-extrabold text-sm text-slate-900 dark:text-white shrink-0 tabular-nums">
                      {formatCurrency(unitPrice * qty)}
                    </div>
                  </div>
                );
              })}

              <div className="p-3.5 rounded-2xl border border-blue-200/80 dark:border-slate-800 hover:border-blue-400/70 bg-slate-50/90 dark:bg-slate-800/45 space-y-3 shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-blue-600/10 transition-all duration-200">
                <form
                  onSubmit={handleCouponSubmit}
                  className="flex items-center gap-2"
                >
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) =>
                        setCouponInput(e.target.value.toUpperCase())
                      }
                      placeholder="Coupon code (GEAR10, CHARGE15)"
                      className="w-full pl-8 pr-2.5 py-2 rounded-full border border-slate-200/90 dark:border-slate-700 hover:border-blue-400 dark:hover:border-cyan-400 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-full border border-blue-200/90 dark:border-blue-800/70 bg-white hover:bg-blue-600 dark:bg-slate-900 dark:hover:bg-blue-500 hover:border-blue-600 text-blue-700 hover:text-white dark:text-cyan-300 dark:hover:text-white text-xs font-extrabold shadow-2xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/25 transition-all duration-200 cursor-pointer shrink-0"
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

                {activeCoupons.length > 0 && (
                  <div className="space-y-1.5 pt-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        <Percent className="w-3 h-3 text-blue-600 dark:text-cyan-400" />
                        <span>
                          Available Offers ({activeCoupons.length})
                        </span>
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        Tap to apply
                      </span>
                    </div>

                    <div className="drawer-offers-scroll flex items-stretch gap-2 overflow-x-auto pt-2.5 pb-1.5 px-0.5">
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
                            className={`min-w-[178px] text-left rounded-2xl border px-3 py-2 transition-all duration-200 cursor-pointer shrink-0 shadow-2xs hover:-translate-y-1 hover:shadow-md ${
                              isSelected
                                ? "border-blue-600 dark:border-cyan-400 bg-blue-50/90 dark:bg-blue-950/60 ring-2 ring-blue-500/25 shadow-sm"
                                : "border-slate-200/90 dark:border-slate-700 hover:border-blue-400 dark:hover:border-cyan-400 bg-white dark:bg-slate-900 hover:bg-blue-50/40 dark:hover:bg-slate-800 hover:shadow-blue-600/15"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 text-[11px] font-extrabold">
                              <span className="text-blue-600 dark:text-cyan-300">
                                {coupon.code}
                              </span>
                              <span className="text-slate-400">•</span>
                              <span className="text-slate-900 dark:text-white truncate">
                                {formatCouponOfferLabel(coupon)}
                              </span>
                            </div>
                            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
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

              {suggestedAccessories.length > 0 && (
                <div className="p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-400/70 bg-white dark:bg-slate-800/35 space-y-2.5 shadow-2xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/10 transition-all duration-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                      <span>Accessories You Might Like</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => triggerDashboardView("browse")}
                      className="text-[10px] font-bold text-blue-600 dark:text-cyan-400 hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>

                  <div className="space-y-2">
                    {suggestedAccessories.map((acc) => (
                      <div
                        key={acc.id}
                        className="flex items-center justify-between gap-2.5 p-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-400 dark:hover:border-cyan-400 bg-slate-50/80 hover:bg-blue-50/60 dark:bg-slate-900/70 dark:hover:bg-slate-800 shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-blue-600/15 transition-all duration-200"
                      >
                        <Link
                          to={`/products/${acc.id}`}
                          onClick={closeDrawer}
                          className="flex items-center gap-2.5 min-w-0 flex-1"
                        >
                          <img
                            src={acc.thumbnail}
                            alt={acc.title}
                            className="w-10 h-10 rounded-lg object-contain bg-white dark:bg-slate-800 p-1 border border-slate-200/70 dark:border-slate-700 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {acc.title}
                            </p>
                            <p className="text-[11px] font-extrabold text-blue-600 dark:text-cyan-300 tabular-nums">
                              {formatCurrency(acc.price)}
                            </p>
                          </div>
                        </Link>

                        <button
                          type="button"
                          onClick={() => {
                            dispatch(addItem({ ...acc, quantity: 1 }));
                            if (typeof pushToast === "function") {
                              dispatch(
                                pushToast({
                                  message: `Added "${acc.title}" to cart.`,
                                  type: "success",
                                })
                              );
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800/70 bg-white hover:bg-blue-600 dark:bg-slate-800 dark:hover:bg-blue-500 text-blue-700 hover:text-white dark:text-cyan-300 dark:hover:text-white text-[11px] font-extrabold shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer shrink-0"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900 space-y-3">
            <div className="space-y-1.5 text-xs sm:text-sm">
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
              <div className="flex justify-between text-base font-extrabold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-800">
                <span>Total</span>
                <span className="text-blue-700 dark:text-cyan-300 tabular-nums">
                  {formatCurrency(finalTotal)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget({ type: "clear-all" })}
                className="py-2.5 px-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-rose-400 bg-white dark:bg-slate-800 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
              >
                Clear Cart
              </button>

              <button
                type="button"
                onClick={handleCheckout}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/35 transition-all duration-200 cursor-pointer"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => triggerDashboardView("cart")}
                className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl border border-blue-200 dark:border-blue-800/70 bg-blue-50/90 hover:bg-blue-600 dark:bg-blue-950/60 dark:hover:bg-blue-500 text-blue-700 hover:text-white dark:text-cyan-300 dark:hover:text-white text-xs font-extrabold shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-blue-600/25 transition-all duration-200 cursor-pointer"
              >
                Open Full Cart Page
              </button>
              <button
                type="button"
                onClick={() => triggerDashboardView("browse")}
                className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl border border-cyan-300/80 dark:border-cyan-700/70 bg-cyan-50/80 hover:bg-cyan-600 dark:bg-slate-800 dark:hover:bg-cyan-500 text-cyan-800 hover:text-white dark:text-cyan-300 dark:hover:text-white text-xs font-extrabold shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-cyan-600/25 transition-all duration-200 cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>

      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-confirm-modal-title"
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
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
                id="drawer-confirm-modal-title"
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
                  <strong className="font-extrabold">{totalCount}</strong>{" "}
                  item{totalCount === 1 ? "" : "s"} from your shopping cart?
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