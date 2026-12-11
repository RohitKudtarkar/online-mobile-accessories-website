import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  ShoppingCart,
  Star,
  Trash2,
  Sparkles,
  CheckCircle2,
  X,
  Plus,
  GitCompare,
} from "lucide-react";
import { fetchProducts } from "../redux/productSlice";
import { addItem } from "../redux/cartSlice";
import { pushToast } from "../redux/uiSlice";
import { formatCurrency } from "../utils/formatters";

// Place image_33e1c0.jpg at public/images/Image-14.png (or swap for a static ES import)
const COMPARE_HERO_BG_URL = "/images/Image-14.png";

export default function ComparePage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const { items: products = [], status } = useSelector(
    (state) => state.products || {}
  );
  const reduxCompareIds = useSelector(
    (state) =>
      state.products?.compareIds ||
      state.user?.compareIds ||
      state.ui?.compareIds ||
      []
  );

  const [dismissedIds, setDismissedIds] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (status === "idle" && typeof fetchProducts === "function") {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  useEffect(() => {
    if (!deleteTarget) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setDeleteTarget(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [deleteTarget]);

  const queryIds = useMemo(() => {
    const raw = searchParams.get("ids");
    if (!raw) return [];
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [searchParams]);

  const activeIds = useMemo(() => {
    const sourceIds =
      queryIds.length > 0
        ? queryIds
        : Array.isArray(reduxCompareIds) && reduxCompareIds.length > 0
          ? reduxCompareIds.map((id) => String(id))
          : [];
    return sourceIds.filter((id) => !dismissedIds.includes(String(id)));
  }, [queryIds, reduxCompareIds, dismissedIds]);

  const comparedProducts = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) return [];
    if (activeIds.length === 0) return [];
    return activeIds
      .map((id) => products.find((p) => String(p.id) === String(id)))
      .filter(Boolean);
  }, [products, activeIds]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === "clear-all") {
      const allCurrentIds = comparedProducts.map((p) => String(p.id));
      setDismissedIds((prev) =>
        Array.from(new Set([...prev, ...allCurrentIds]))
      );
      if (searchParams.get("ids")) {
        setSearchParams({}, { replace: true });
      }
      dispatch(
        pushToast({
          message: "Cleared all items from comparison.",
          type: "info",
        })
      );
    } else if (deleteTarget.item) {
      const targetId = String(deleteTarget.item.id);
      setDismissedIds((prev) =>
        prev.includes(targetId) ? prev : [...prev, targetId]
      );
      if (queryIds.length > 0) {
        const nextIds = queryIds.filter((id) => String(id) !== targetId);
        if (nextIds.length > 0) {
          setSearchParams({ ids: nextIds.join(",") }, { replace: true });
        } else {
          setSearchParams({}, { replace: true });
        }
      }
      dispatch(
        pushToast({
          message: `Removed "${deleteTarget.item.title}" from comparison.`,
          type: "info",
        })
      );
    }

    setDeleteTarget(null);
  };

  const specRows = [
    {
      key: "preview",
      label: "Preview",
      render: (item) => (
        <Link
          to={`/products/${item.id}`}
          className="group/img w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border border-slate-200/90 dark:border-slate-700 hover:border-blue-500 dark:hover:border-cyan-400 bg-slate-50/90 dark:bg-slate-800/80 p-3 flex items-center justify-center shadow-xs hover:-translate-y-1 hover:scale-105 hover:shadow-lg hover:shadow-blue-600/20 transition-all duration-200"
        >
          <img
            src={item.thumbnail}
            alt={item.title}
            className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover/img:scale-105"
          />
        </Link>
      ),
    },
    {
      key: "price",
      label: "Price",
      render: (item) => (
        <span className="inline-flex items-center px-3 py-1 rounded-xl border border-blue-200/80 dark:border-blue-800/70 bg-blue-50/70 dark:bg-blue-950/50 text-sm sm:text-base font-black text-blue-700 dark:text-cyan-300 tabular-nums shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          {formatCurrency(item.price)}
        </span>
      ),
    },
    {
      key: "brand",
      label: "Brand",
      render: (item) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200 shadow-2xs hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200">
          {item.brand || "Standard"}
        </span>
      ),
    },
    {
      key: "category",
      label: "Category",
      render: (item) => (
        <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
          {item.category || "Mobile Accessories"}
        </span>
      ),
    },
    {
      key: "rating",
      label: "Rating",
      render: (item) => (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-200/90 dark:border-amber-800/60 bg-amber-50/90 dark:bg-amber-950/40 text-xs sm:text-sm font-extrabold text-amber-700 dark:text-amber-300 tabular-nums shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          <span>{Number(item.rating || 0).toFixed(2)}</span>
        </span>
      ),
    },
    {
      key: "availability",
      label: "Availability",
      render: (item) => {
        const stockCount = Number(item.stock ?? 0);
        return stockCount > 0 ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-200/90 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/40 text-xs font-bold text-emerald-700 dark:text-emerald-300 tabular-nums shadow-2xs hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{stockCount} units in stock</span>
          </span>
        ) : (
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 text-xs font-bold text-rose-600 dark:text-rose-400">
            Out of stock
          </span>
        );
      },
    },
    {
      key: "action",
      label: "Action",
      render: (item) => (
        <button
          type="button"
          onClick={() => {
            dispatch(addItem({ ...item, quantity: 1 }));
            dispatch(
              pushToast({
                message: `Added "${item.title}" to cart.`,
                type: "success",
              })
            );
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/40 active:translate-y-0 transition-all duration-200 cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Add to Cart</span>
        </button>
      ),
    },
  ];

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 pb-16">
      <style>{`
        @keyframes compareHeroDrift {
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
        .compare-hero-drift {
          animation: compareHeroDrift 18s ease-in-out infinite alternate;
          will-change: transform;
        }
      `}</style>

      {/* Hero Header with Top Clearance Below Fixed Navbar */}
      <header className="relative w-full overflow-hidden bg-slate-950 pt-24 sm:pt-28 pb-12 sm:pb-14">
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url('${COMPARE_HERO_BG_URL}')` }}
          className="compare-hero-drift pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-blue-950/65 to-slate-950/80"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-blue-400/50 hover:border-cyan-300 bg-slate-900/80 hover:bg-slate-900 text-cyan-300 text-[11px] font-bold uppercase tracking-[0.14em] shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/25 transition-all duration-200 cursor-default">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Side-by-Side Spec Matrix</span>
            </span>

            <h1 className="w-fit text-3xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow-md hover:-translate-y-0.5 hover:drop-shadow-[0_12px_24px_rgba(59,130,246,0.45)] transition-all duration-200 cursor-default">
              Compare{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                Mobile Accessories
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-200/90">
              {comparedProducts.length > 0
                ? `Comparing ${comparedProducts.length} selected accessory${comparedProducts.length === 1 ? "" : "ies"
                } across price, rating, brand, and stock availability.`
                : "Select accessories from the catalog to compare features side by side."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-white/20 hover:border-cyan-400/70 bg-slate-900/80 hover:bg-slate-800 text-xs sm:text-sm font-bold text-white shadow-md hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/25 transition-all duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Accessories</span>
            </Link>

            {comparedProducts.length > 0 && (
              <button
                type="button"
                onClick={() => setDeleteTarget({ type: "clear-all" })}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-rose-400/50 hover:border-rose-400 bg-rose-950/60 hover:bg-rose-600 text-xs sm:text-sm font-extrabold text-rose-200 hover:text-white shadow-md hover:-translate-y-0.5 hover:shadow-xl hover:shadow-rose-600/30 transition-all duration-200 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear Comparison</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {comparedProducts.length === 0 ? (
          <div className="group max-w-xl mx-auto rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-8 sm:p-10 text-center space-y-5 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-300">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/70 group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-cyan-500 hover:bg-gradient-to-br hover:from-blue-600 hover:to-cyan-500 text-blue-600 dark:text-cyan-400 group-hover:text-white hover:text-white flex items-center justify-center shadow-sm group-hover:-translate-y-1 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-blue-600/30 transition-all duration-200 cursor-pointer">
              <GitCompare className="w-7 h-7" />
            </div>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white">
              No accessories selected for comparison
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Click the compare icon on any accessory card in the catalog to compare
              specifications side by side.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-sm font-extrabold shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/40 transition-all duration-200"
            >
              <Plus className="w-4 h-4" />
              <span>Browse Accessories to Compare</span>
            </Link>
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900/95 shadow-xl hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/20 transition-all duration-300 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="bg-gradient-to-r from-blue-50/90 via-slate-50/95 to-cyan-50/80 dark:from-slate-800/90 dark:via-slate-900 dark:to-blue-950/40 border-b border-slate-200/90 dark:border-slate-800">
                    <th className="w-44 sm:w-52 px-6 py-5 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Feature
                    </th>
                    {comparedProducts.map((item) => (
                      <th
                        key={item.id}
                        className="px-6 py-5 align-middle min-w-[230px]"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <Link
                            to={`/products/${item.id}`}
                            className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-300 transition-colors line-clamp-1"
                          >
                            {item.title}
                          </Link>

                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ type: "item", item })
                            }
                            aria-label={`Remove ${item.title} from comparison`}
                            title={`Remove ${item.title}`}
                            className="w-8 h-8 rounded-xl border border-rose-200/90 dark:border-rose-800/70 hover:border-rose-500 bg-rose-50/80 hover:bg-rose-600 dark:bg-rose-950/40 dark:hover:bg-rose-600 text-rose-600 hover:text-white dark:text-rose-400 dark:hover:text-white flex items-center justify-center shrink-0 shadow-2xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose-600/30 transition-all duration-200 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {specRows.map((row, rowIdx) => {
                    const isEvenRow = rowIdx % 2 === 1;
                    return (
                      <tr
                        key={row.key}
                        className={`transition-colors duration-200 hover:bg-blue-50/55 dark:hover:bg-blue-950/25 ${isEvenRow
                            ? "bg-slate-50/80 dark:bg-slate-800/35"
                            : "bg-white dark:bg-slate-900"
                          }`}
                      >
                        <td className="px-6 py-5 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {row.label}
                        </td>
                        {comparedProducts.map((item) => (
                          <td
                            key={`${row.key}-${item.id}`}
                            className="px-6 py-5 align-middle"
                          >
                            {row.render(item)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Cancel / Confirm Popup for Deleting Product or Clearing Comparison */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-confirm-modal-title"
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
                id="compare-confirm-modal-title"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
              >
                {deleteTarget.type === "clear-all"
                  ? "Clear Entire Comparison?"
                  : "Remove From Comparison?"}
              </h2>
            </div>

            <div className="rounded-2xl border border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 p-4 text-center text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300">
              {deleteTarget.type === "clear-all" ? (
                <>
                  Are you sure you want to remove all{" "}
                  <strong className="font-extrabold">
                    {comparedProducts.length}
                  </strong>{" "}
                  item{comparedProducts.length === 1 ? "" : "s"} from your
                  comparison list?
                </>
              ) : (
                <>
                  Are you sure you want to remove{" "}
                  <strong className="font-extrabold">
                    {deleteTarget.item?.title}
                  </strong>{" "}
                  from your comparison list?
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
