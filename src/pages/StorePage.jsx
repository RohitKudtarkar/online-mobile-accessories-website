import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../redux/productSlice";
import { addItem, removeItem } from "../redux/slice";
import { toggleWishlist } from "../redux/portalSlice";
import ProductModal from "../components/ProductModal";

export default function StorePage({ onOpenCart }) {
  const dispatch = useDispatch();

  const { items: products, status, error } = useSelector(
    (state) => state.products
  );
  const cartItems = useSelector((state) => state.cart.items);
  const wishlistIds = useSelector((state) => state.portal.wishlistIds);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("ALL");
  const [sortBy, setSortBy] = useState("featured");
  const [activeProduct, setActiveProduct] = useState(null);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  const brands = useMemo(() => {
    const unique = new Set(
      products.map((item) => (item.brand || "TechGear").trim())
    );
    return ["ALL", ...Array.from(unique)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((item) => {
      const brandName = (item.brand || "TechGear").trim();
      const matchesBrand =
        selectedBrand === "ALL" || brandName === selectedBrand;
      const matchesSearch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        brandName.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q);
      return matchesBrand && matchesSearch;
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    } else if (sortBy === "rating-desc") {
      sorted.sort(
        (a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0)
      );
    }
    return sorted;
  }, [products, searchQuery, selectedBrand, sortBy]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 shadow-xl border border-indigo-500/20">
        <div className="max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
            ⚡ Live API Catalog · Fast Tech Essentials
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Upgrade Your Everyday Setup with Smart Mobile Accessories
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Explore wireless chargers, MagSafe gear, audio wearables, smart
            speakers, cases, and studio mounts—complete with instant cart
            controls and demo promo codes.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href="#catalog-section"
              className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              Explore Accessories ({products.length})
            </a>
            <button
              type="button"
              onClick={onOpenCart}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Open Cart Drawer
            </button>
          </div>
        </div>

        {/* Highlight Badges */}
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <p className="text-slate-400">Catalog Source</p>
            <p className="font-bold text-white text-sm mt-0.5">
              {products.length} Accessories Loaded
            </p>
          </div>
          <div>
            <p className="text-slate-400">Promo Codes</p>
            <p className="font-bold text-emerald-400 text-sm mt-0.5">
              GEAR10 · CHARGE15
            </p>
          </div>
          <div>
            <p className="text-slate-400">Cart Persistence</p>
            <p className="font-bold text-white text-sm mt-0.5">
              Synced Local Storage
            </p>
          </div>
          <div>
            <p className="text-slate-400">Portals Included</p>
            <p className="font-bold text-sky-300 text-sm mt-0.5">
              Buyer & Admin Views
            </p>
          </div>
        </div>
      </section>

      {/* Search, Brand Filter & Sort Controls */}
      <section
        id="catalog-section"
        className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-6">
            <label htmlFor="accessory-search" className="sr-only">
              Search mobile accessories
            </label>
            <input
              id="accessory-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by accessory name, brand, or feature..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Brand Select */}
          <div className="md:col-span-3">
            <label htmlFor="brand-filter" className="sr-only">
              Filter by brand
            </label>
            <select
              id="brand-filter"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand === "ALL" ? "All Brands" : brand}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Select */}
          <div className="md:col-span-3">
            <label htmlFor="sort-products" className="sr-only">
              Sort accessories
            </label>
            <select
              id="sort-products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Rating: Highest First</option>
            </select>
          </div>
        </div>

        {/* Active Filter Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Showing{" "}
            <strong className="text-slate-800 dark:text-slate-200">
              {filteredProducts.length}
            </strong>{" "}
            of {products.length} mobile accessories
          </span>
          {(searchQuery || selectedBrand !== "ALL" || sortBy !== "featured") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedBrand("ALL");
                setSortBy("featured");
              }}
              className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </section>

      {/* Error State */}
      {status === "failed" && error && (
        <div className="p-5 rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-sm">Could not refresh live API</p>
            <p className="text-xs opacity-90 mt-0.5">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(fetchProducts())}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
          >
            Retry Fetch
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {status === "loading" && products.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 animate-pulse"
            >
              <div className="h-44 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
          <p className="text-3xl mb-2">🔍</p>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            No matching mobile accessories found
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Try clearing your search term or switching the brand filter.
          </p>
        </div>
      ) : (
        /* Product Grid */
        <section
          aria-label="Mobile Accessories Catalog"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {filteredProducts.map((item) => {
            const isInCart = cartItems.some((c) => c.id === item.id);
            const isSaved = wishlistIds.includes(item.id);

            return (
              <article
                key={item.id}
                className="group rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col"
              >
                {/* Image & Quick Actions */}
                <div className="relative bg-slate-100/80 dark:bg-slate-800/70 p-4 h-48 flex items-center justify-center overflow-hidden">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    loading="lazy"
                    onClick={() => setActiveProduct(item)}
                    className="h-40 w-full object-contain group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                  />

                  <button
                    type="button"
                    onClick={() => dispatch(toggleWishlist(item.id))}
                    aria-label={
                      isSaved
                        ? `Remove ${item.title} from wishlist`
                        : `Save ${item.title} to wishlist`
                    }
                    className={`absolute top-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center text-sm shadow-xs transition-colors cursor-pointer ${
                      isSaved
                        ? "bg-rose-500 border-rose-500 text-white"
                        : "bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-500"
                    }`}
                  >
                    {isSaved ? "♥" : "♡"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveProduct(item)}
                    className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/75 hover:bg-slate-900 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                  >
                    Quick View
                  </button>
                </div>

                {/* Card Content */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400 truncate">
                        {item.brand || "TechGear"}
                      </span>
                      <span className="text-amber-600 dark:text-amber-400 font-semibold shrink-0">
                        ⭐ {Number(item.rating || 0).toFixed(2)}
                      </span>
                    </div>

                    <h2
                      onClick={() => setActiveProduct(item)}
                      title={item.title}
                      className="font-bold text-base text-slate-900 dark:text-white line-clamp-1 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                    >
                      {item.title}
                    </h2>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                        ${Number(item.price || 0).toFixed(2)}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.stock ?? 25} in stock
                      </span>
                    </div>

                    {isInCart ? (
                      <button
                        type="button"
                        onClick={() => dispatch(removeItem(item.id))}
                        className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Remove From Cart
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => dispatch(addItem(item))}
                        className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs hover:shadow-md transition-all cursor-pointer"
                      >
                        Add To Cart
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Product Details Quick-View Modal */}
      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </main>
  );
}