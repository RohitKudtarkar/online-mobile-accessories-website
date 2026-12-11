import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ShoppingBag,
  Heart,
  GitCompare,
  Star,
  Sparkles,
  Shield,
  Zap,
  Headphones,
  BatteryCharging,
  Cable,
  Scan,
  Smartphone,
  Layers,
  Check,
} from "lucide-react";
import { addItem } from "../redux/cartSlice";
import { toggleWishlistItem, toggleCompareItem } from "../redux/userSlice";
import { pushToast, setCartDrawerOpen } from "../redux/uiSlice";
import { formatCurrency } from "../utils/formatters";

const CATEGORY_ICONS = {
  "Phone Cases": Shield,
  "Chargers and Adapters": Zap,
  "Headphones and Earbuds": Headphones,
  "Power Banks": BatteryCharging,
  "USB Cables": Cable,
  "Screen Protectors": Scan,
  "Mobile Stands": Smartphone,
  "Other Mobile Accessories": Layers,
};

function HoverActionBadge({ label, children, className = "" }) {
  return (
    <div className="relative group/tip shrink-0">
      {children}
      <div
        role="tooltip"
        className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 z-30 whitespace-nowrap rounded-xl border border-slate-700/90 bg-slate-950/95 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-xl shadow-slate-950/40 backdrop-blur-md opacity-0 translate-y-1.5 scale-95 transition-all duration-200 ease-out group-hover/tip:opacity-100 group-hover/tip:translate-y-0 group-hover/tip:scale-100 ${className}`}
      >
        <span>{label}</span>
        <span
          aria-hidden="true"
          className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-[5px] border-transparent border-t-slate-950/95"
        />
      </div>
    </div>
  );
}

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const wishlistIds = useSelector((state) => state.user?.wishlistIds || []);
  const compareIds = useSelector((state) => state.user?.compareIds || []);

  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const stockCount = Number(product.stock ?? 10);
  const isOutOfStock = stockCount <= 0;
  const isLowStock = stockCount > 0 && stockCount <= 3;

  const CategoryIcon = CATEGORY_ICONS[product.category] || Sparkles;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    dispatch(addItem({ ...product, quantity: 1 }));
    dispatch(
      pushToast({
        title: "Added to Cart",
        message: `${product.title} added to your shopping bag.`,
        type: "success",
      })
    );
    dispatch(setCartDrawerOpen(true));
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlistItem(product.id));
    dispatch(
      pushToast({
        title: isWishlisted ? "Removed from Wishlist" : "Saved to Wishlist",
        message: product.title,
        type: "info",
      })
    );
  };

  const handleToggleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleCompareItem(product.id));
  };

  return (
    <article className="card-3d group relative h-full rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/95 hover:border-blue-500/75 dark:hover:border-blue-400/75 shadow-sm hover:shadow-2xl hover:shadow-blue-600/15 flex flex-col justify-between overflow-visible">
      {/* Top Row: Category Badge & Quick Action Icons */}
      <div className="p-4 pb-0 flex items-center justify-between gap-2 z-20">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50/90 dark:bg-blue-950/70 border border-blue-200/80 dark:border-blue-800/60 hover:border-blue-400 dark:hover:border-blue-400 hover:bg-blue-100/80 dark:hover:bg-blue-900/60 text-[11px] font-semibold text-blue-700 dark:text-blue-300 shadow-xs hover:shadow-md hover:shadow-blue-500/20 hover:-translate-y-0.5 transition-all duration-200 truncate cursor-default">
          <CategoryIcon className="w-3 h-3 shrink-0" />
          <span className="truncate">{product.category}</span>
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          <HoverActionBadge
            label={isCompared ? "In Compare List (Click to remove)" : "Compare Specs"}
          >
            <button
              type="button"
              onClick={handleToggleCompare}
              aria-label={isCompared ? "Remove from compare" : "Add to compare"}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-200 hover:-translate-y-1 hover:scale-105 active:scale-95 cursor-pointer ${
                isCompared
                  ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/35"
                  : "bg-white/95 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 shadow-xs hover:shadow-lg hover:shadow-blue-500/20"
              }`}
            >
              {isCompared ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <GitCompare className="w-3.5 h-3.5" />
              )}
            </button>
          </HoverActionBadge>

          <HoverActionBadge
            label={isWishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
          >
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={
                isWishlisted ? "Remove from wishlist" : "Add to wishlist"
              }
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-200 hover:-translate-y-1 hover:scale-105 active:scale-95 cursor-pointer ${
                isWishlisted
                  ? "bg-rose-50 dark:bg-rose-950/70 border-rose-300 dark:border-rose-700 text-rose-500 shadow-md shadow-rose-500/25"
                  : "bg-white/95 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:border-rose-300 hover:text-rose-500 shadow-xs hover:shadow-lg hover:shadow-rose-500/20"
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isWishlisted ? "fill-current scale-110" : ""
                }`}
              />
            </button>
          </HoverActionBadge>
        </div>
      </div>

      {/* Subtle 3D Z-Pop Product Stage */}
      <Link
        to={`/products/${product.id}`}
        className="preserve-3d relative mx-4 mt-3 h-44 rounded-2xl bg-gradient-to-b from-slate-50 via-slate-100/70 to-slate-100 dark:from-slate-800/70 dark:via-slate-800/50 dark:to-slate-900 border border-slate-100 dark:border-slate-800/80 group-hover:border-blue-200/80 dark:group-hover:border-blue-800/60 flex items-center justify-center p-5 overflow-hidden transition-colors duration-300"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 w-24 h-2.5 rounded-full bg-slate-900/15 dark:bg-black/45 blur-md transition-all duration-300 group-hover:w-28 group-hover:opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-28 h-28 rounded-full bg-blue-500/0 group-hover:bg-blue-500/10 dark:group-hover:bg-blue-400/15 blur-2xl transition-all duration-500"
        />
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="hover-pop-z relative z-10 max-h-full max-w-full object-contain drop-shadow-[0_12px_18px_rgba(15,23,42,0.14)] dark:drop-shadow-[0_14px_22px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-out"
        />
      </Link>

      {/* Product Info & Footer */}
      <div className="p-4 pt-3.5 flex-1 flex flex-col justify-between gap-3.5">
        <div className="space-y-2">
          {/* Rating + Framed Stock Status Row (with visible hover, lift & shadow) */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-amber-300/80 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 hover:border-amber-400 text-amber-600 dark:text-amber-400 font-bold tabular-nums shadow-xs hover:shadow-md hover:shadow-amber-500/25 hover:-translate-y-1 hover:scale-105 transition-all duration-200 cursor-default">
              <Star className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>{Number(product.rating || 4.5).toFixed(1)}</span>
            </span>

            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 hover:border-rose-400 text-rose-600 dark:text-rose-400 text-[11px] font-semibold shadow-xs hover:shadow-md hover:shadow-rose-500/25 hover:-translate-y-1 hover:scale-105 transition-all duration-200 cursor-default">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                <span>Out of Stock</span>
              </span>
            ) : isLowStock ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 hover:border-amber-400 text-amber-600 dark:text-amber-400 text-[11px] font-semibold shadow-xs hover:shadow-md hover:shadow-amber-500/25 hover:-translate-y-1 hover:scale-105 transition-all duration-200 cursor-default">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span>Only {stockCount} left</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-300/90 dark:border-emerald-700/80 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/60 hover:border-emerald-400 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold shadow-xs hover:shadow-md hover:shadow-emerald-500/25 hover:-translate-y-1 hover:scale-105 transition-all duration-200 cursor-default">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>In Stock</span>
              </span>
            )}
          </div>

          {/* Accessory Title & Description */}
          <Link to={`/products/${product.id}`} className="block space-y-1">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 hover:-translate-y-0.5 transition-all duration-200 line-clamp-1">
              {product.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          </Link>
        </div>

        {/* Bottom Bordered Price Box + 3D Add CTA */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
          <div className="px-3 py-1.5 rounded-2xl border border-blue-200/90 dark:border-blue-800/70 bg-blue-50/70 dark:bg-blue-950/40 hover:bg-blue-100/70 dark:hover:bg-blue-900/50 hover:border-blue-400 dark:hover:border-blue-400 shadow-xs hover:shadow-md hover:shadow-blue-500/20 hover:-translate-y-1 hover:scale-[1.03] transition-all duration-200 cursor-default">
            <span className="block text-[9px] font-bold uppercase tracking-wider text-blue-600/85 dark:text-blue-400/85 leading-3">
              Price
            </span>
            <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tabular-nums leading-5">
              {formatCurrency(product.price)}
            </span>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className={`btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
              isOutOfStock
                ? "bg-slate-200 dark:bg-slate-800 text-slate-400 shadow-none cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-500 text-white"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isOutOfStock ? "Sold Out" : "Add"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}