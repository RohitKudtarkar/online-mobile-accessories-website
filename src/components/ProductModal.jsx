import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addItem, removeItem } from "../redux/slice";
import { toggleWishlist } from "../redux/portalSlice";

export default function ProductModal({ product, onClose }) {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);
  const wishlistIds = useSelector((state) => state.portal.wishlistIds);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const inCart = cartItems.some((item) => item.id === product.id);
  const isWishlisted = wishlistIds.includes(product.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {product.brand || "TechGear"} · Accessory Details
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product modal"
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 p-4 flex items-center justify-center border border-slate-200/70 dark:border-slate-700">
            <img
              src={product.thumbnail}
              alt={product.title}
              className="w-full h-56 object-contain"
            />
          </div>

          <div className="space-y-4">
            <div>
              <h2
                id="modal-product-title"
                className="text-xl font-bold text-slate-900 dark:text-white"
              >
                {product.title}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-semibold">
                  ⭐ {Number(product.rating || 0).toFixed(2)}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                  Stock: {product.stock ?? 25} units
                </span>
              </div>
            </div>

            <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
              ${Number(product.price || 0).toFixed(2)}
            </p>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {product.description ||
                "Precision mobile accessory designed for reliable daily compatibility and clean desk or travel setup."}
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              {inCart ? (
                <button
                  type="button"
                  onClick={() => dispatch(removeItem(product.id))}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Remove From Cart
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => dispatch(addItem(product))}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Add To Cart
                </button>
              )}

              <button
                type="button"
                onClick={() => dispatch(toggleWishlist(product.id))}
                className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                  isWishlisted
                    ? "border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400"
                    : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {isWishlisted ? "♥ Saved" : "♡ Save"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}