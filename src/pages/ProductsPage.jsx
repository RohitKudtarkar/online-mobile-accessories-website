// src/pages/ProductsPage.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  SlidersHorizontal,
  Scale,
  Sparkles,
  RotateCcw,
  ChevronDown,
  Check,
  Tag,
  Award,
  ArrowUpDown,
  Star,
  Layers,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";
import { fetchProducts } from "../redux/productSlice";
import ProductCard from "../components/ProductCard";
import ProductSkeleton from "../components/ProductSkeleton";

const PAGE_STEP = 8;

const SORT_OPTIONS = [
  { value: "featured", label: "Sort: Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Rating: Highest First" },
  { value: "discount-desc", label: "Biggest Discount" },
];

const RATING_OPTIONS = [
  { value: 0, label: "All Ratings" },
  { value: 3, label: "3.0+ Stars" },
  { value: 4, label: "4.0+ Stars" },
  { value: 4.5, label: "4.5+ Stars" },
];

function FilterDropdown({
  value,
  options,
  onChange,
  ariaLabel,
  icon: LeadingIcon,
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption =
    options.find((opt) => String(opt.value) === String(value)) || options[0];

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative ${open ? "z-50" : "z-20"}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`group/dd w-full flex items-center justify-between gap-2.5 rounded-2xl border bg-gradient-to-b from-white to-slate-50/90 dark:from-slate-800/95 dark:to-slate-900/95 text-left text-slate-900 dark:text-white shadow-xs hover:shadow-lg hover:shadow-blue-600/15 hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 cursor-pointer ${
          compact ? "px-3.5 py-2 text-xs sm:text-sm" : "px-3.5 py-2.5 text-sm"
        } ${
          open
            ? "border-blue-500 ring-2 ring-blue-500/25 shadow-lg shadow-blue-600/20 -translate-y-0.5"
            : "border-slate-300/90 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-400"
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {LeadingIcon && (
            <LeadingIcon
              className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                open
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-slate-400 group-hover/dd:text-blue-500"
              }`}
            />
          )}
          <span className="font-semibold truncate">
            {selectedOption?.label}
          </span>
        </span>

        <ChevronDown
          className={`w-4 h-4 shrink-0 text-slate-400 group-hover/dd:text-blue-500 transition-transform duration-200 ${
            open ? "rotate-180 text-blue-600 dark:text-blue-400" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="animate-fade-up absolute left-0 right-0 mt-2 z-50 rounded-2xl border border-blue-500/40 dark:border-blue-400/40 bg-white dark:bg-slate-900 p-1.5 shadow-2xl shadow-slate-950/25 dark:shadow-black/75 max-h-64 overflow-y-auto"
        >
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <button
                key={String(opt.value)}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-semibold transition-all duration-150 hover:translate-x-0.5 cursor-pointer ${
                  isSelected
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                    : "text-slate-700 dark:text-slate-200 hover:bg-blue-50/90 dark:hover:bg-blue-950/60 hover:text-blue-600 dark:hover:text-blue-300"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const { items: products, categories, status, error } = useSelector(
    (state) => state.products
  );
  const compareIds = useSelector((state) => state.user?.compareIds || []);
  const showBackToAdmin = Boolean(location.state?.fromAdmin);

  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "ALL";

  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState("ALL");
  const [maxPrice, setMaxPrice] = useState(600);
  const [minRating, setMinRating] = useState(0);
  const [stockOnly, setStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("featured");
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  useEffect(() => {
    const qParam = searchParams.get("search");
    const catParam = searchParams.get("category");
    if (qParam !== null) setSearch(qParam);
    if (catParam !== null) setSelectedCategory(catParam);
  }, [searchParams]);

  const categoryOptions = useMemo(
    () => [
      { value: "ALL", label: "All Categories" },
      ...categories.map((cat) => ({ value: cat, label: cat })),
    ],
    [categories]
  );

  const brandOptions = useMemo(() => {
    const set = new Set(products.map((p) => p.brand || "TechGear"));
    return [
      { value: "ALL", label: "All Brands" },
      ...Array.from(set).map((brand) => ({ value: brand, label: brand })),
    ];
  }, [products]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();

    const matches = products.filter((item) => {
      const catMatch =
        selectedCategory === "ALL" || item.category === selectedCategory;
      const brandMatch =
        selectedBrand === "ALL" || (item.brand || "TechGear") === selectedBrand;
      const priceMatch = Number(item.price || 0) <= Number(maxPrice || 600);
      const ratingMatch = Number(item.rating || 0) >= Number(minRating || 0);
      const stockMatch = !stockOnly || (item.stock ?? 0) > 0;
      const searchMatch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.brand?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q);

      return (
        catMatch &&
        brandMatch &&
        priceMatch &&
        ratingMatch &&
        stockMatch &&
        searchMatch
      );
    });

    const sorted = [...matches];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    } else if (sortBy === "rating-desc") {
      sorted.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
    } else if (sortBy === "discount-desc") {
      sorted.sort(
        (a, b) =>
          (Number(b.discountPercentage) || 0) -
          (Number(a.discountPercentage) || 0)
      );
    }
    return sorted;
  }, [
    products,
    search,
    selectedCategory,
    selectedBrand,
    maxPrice,
    minRating,
    stockOnly,
    sortBy,
  ]);

  const visibleProducts = filteredList.slice(0, visibleCount);

  const resetAllFilters = () => {
    setSearch("");
    setSelectedCategory("ALL");
    setSelectedBrand("ALL");
    setMaxPrice(600);
    setMinRating(0);
    setStockOnly(false);
    setSortBy("featured");
    setVisibleCount(PAGE_STEP);
    setSearchParams({});
  };

  return (
    <div className="perspective-1400 pb-14">
      {/* Half-Page Hero Banner Featuring hero-4.png */}
      <section className="relative min-h-[340px] sm:min-h-[380px] bg-slate-900 text-white pt-28 sm:pt-32 pb-16 sm:pb-20 flex items-end overflow-hidden">
        <img
          src="/images/Image-4.png"
          alt="Curated mobile accessories collection including headphones, chargers, cables, cases, stand, and power bank"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-85 animate-ken-burns"
        />

        {/* Balanced Scrim for Crisp Text & Clear Accessory Showcase */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/55 to-slate-900/25" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/45" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="animate-fade-up inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-blue-300/45 bg-blue-600/30 hover:bg-blue-600/45 hover:border-blue-200/80 text-blue-100 text-[11px] font-bold uppercase tracking-[0.14em] backdrop-blur-md shadow-md hover:shadow-xl hover:shadow-blue-500/35 hover:-translate-y-1 transition-all duration-200 cursor-default">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                <span>Full Storefront</span>
              </span>

              {showBackToAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 hover:border-blue-400/60 bg-slate-950/85 hover:bg-slate-900 text-sm font-bold text-white shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span>Back to Admin Dashboard</span>
                </Link>
              )}
            </div>

            <h1 className="animate-rise-hero text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white drop-shadow-xs">
              Mobile Accessories{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-200">
                Catalog
              </span>
            </h1>

            <p className="animate-fade-up-delay-1 text-xs sm:text-sm lg:text-base text-slate-200 leading-relaxed">
              Filter by category, brand, price, rating, and stock availability
            </p>
          </div>

          <div className="animate-fade-up-delay-2 flex flex-wrap items-center gap-3">
            <div className="card-3d inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border border-white/20 hover:border-cyan-300/60 bg-slate-950/65 backdrop-blur-md text-xs shadow-lg hover:shadow-cyan-500/20">
              <Layers className="w-4 h-4 text-cyan-300 shrink-0" />
              <div>
                <span className="block font-extrabold text-white tabular-nums">
                  {products.length || 14} Items
                </span>
                <span className="block text-[10px] text-slate-300">
                  {categories.length || 8} Collections
                </span>
              </div>
            </div>

            <div className="card-3d inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border border-white/20 hover:border-cyan-300/60 bg-slate-950/65 backdrop-blur-md text-xs shadow-lg hover:shadow-cyan-500/20">
              <ShieldCheck className="w-4 h-4 text-cyan-300 shrink-0" />
              <div>
                <span className="block font-extrabold text-white">
                  Live Spec Filter
                </span>
                <span className="block text-[10px] text-slate-300">
                  Instant Search & Sort
                </span>
              </div>
            </div>

            {compareIds.length > 0 && (
              <Link
                to="/compare"
                className="btn-3d inline-flex items-center gap-2 px-5 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold"
              >
                <Scale className="w-4 h-4" />
                <span>Compare Selected ({compareIds.length}/3)</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Main Catalog Content overlapping the Hero bottom edge in 3D */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 space-y-6">
        {/* Filter Toolbar */}
        <section className="card-3d relative z-30 rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/65 dark:hover:border-blue-400/65 bg-white/98 dark:bg-slate-900/98 backdrop-blur-xl p-4 sm:p-6 shadow-xl hover:shadow-2xl hover:shadow-blue-600/15 space-y-4 overflow-visible">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="relative group/search">
              <Search className="w-4 h-4 text-slate-400 group-hover/search:text-blue-500 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(PAGE_STEP);
                }}
                placeholder="Search accessories..."
                aria-label="Search accessories by name"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl border border-slate-300/90 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800/90 text-sm text-slate-900 dark:text-white shadow-2xs hover:border-blue-400 hover:shadow-lg hover:shadow-blue-600/15 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
              />
            </div>

            <FilterDropdown
              ariaLabel="Filter by category"
              value={selectedCategory}
              options={categoryOptions}
              icon={Tag}
              onChange={(val) => {
                setSelectedCategory(val);
                setVisibleCount(PAGE_STEP);
              }}
            />

            <FilterDropdown
              ariaLabel="Filter by brand"
              value={selectedBrand}
              options={brandOptions}
              icon={Award}
              onChange={(val) => {
                setSelectedBrand(val);
                setVisibleCount(PAGE_STEP);
              }}
            />

            <FilterDropdown
              ariaLabel="Sort products"
              value={sortBy}
              options={SORT_OPTIONS}
              icon={ArrowUpDown}
              onChange={(val) => setSortBy(val)}
            />
          </div>

          {/* Price, Rating & Stock Row */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center text-xs sm:text-sm">
            <div className="px-4 py-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 hover:border-blue-400/80 hover:shadow-lg hover:shadow-blue-600/15 hover:-translate-y-1 transition-all duration-200">
              <label
                htmlFor="max-price-range"
                className="flex items-center justify-between text-slate-600 dark:text-slate-300 mb-1.5"
              >
                <span className="font-semibold">Max Price</span>
                <span className="px-2.5 py-0.5 rounded-full border border-blue-300/80 dark:border-blue-700/70 bg-blue-50 dark:bg-blue-950/60 hover:border-blue-400 hover:shadow-md hover:shadow-blue-500/20 hover:-translate-y-0.5 hover:scale-105 font-extrabold text-blue-700 dark:text-cyan-300 tabular-nums transition-all duration-200">
                  ${maxPrice}
                </span>
              </label>
              <input
                id="max-price-range"
                type="range"
                min="10"
                max="600"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block font-semibold text-slate-600 dark:text-slate-300">
                Minimum Rating
              </span>
              <FilterDropdown
                compact
                ariaLabel="Minimum Rating"
                value={minRating}
                options={RATING_OPTIONS}
                icon={Star}
                onChange={(val) => setMinRating(Number(val))}
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1 sm:pt-5">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-400 hover:shadow-md hover:shadow-blue-600/15 hover:-translate-y-1 hover:scale-[1.02] text-slate-700 dark:text-slate-300 transition-all duration-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stockOnly}
                  onChange={(e) => setStockOnly(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span className="font-semibold">In-stock only</span>
              </label>

              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/75 dark:bg-blue-950/45 hover:bg-blue-600 hover:text-white hover:border-blue-600 text-xs font-bold text-blue-600 dark:text-blue-400 shadow-xs hover:shadow-lg hover:shadow-blue-600/30 hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </section>

        <div className="relative z-10 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200/90 dark:border-slate-800 hover:border-blue-400/70 bg-white dark:bg-slate-900 text-xs text-slate-500 dark:text-slate-400 shadow-xs hover:shadow-md hover:shadow-blue-600/15 hover:-translate-y-0.5 transition-all duration-200 cursor-default">
          <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>
            Showing{" "}
            <strong className="text-slate-900 dark:text-white">
              {visibleProducts.length}
            </strong>{" "}
            of{" "}
            <strong className="text-slate-900 dark:text-white">
              {filteredList.length}
            </strong>{" "}
            matching accessories
          </span>
        </div>

        {/* Grid / States */}
        {status === "loading" && products.length === 0 ? (
          <ProductSkeleton count={8} />
        ) : status === "failed" && products.length === 0 ? (
          <div className="card-3d rounded-2xl border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 p-6 space-y-3 shadow-sm hover:shadow-xl">
            <p className="font-bold text-rose-900 dark:text-rose-200">
              Could not load mobile accessories
            </p>
            <p className="text-xs text-rose-700 dark:text-rose-300">{error}</p>
            <button
              type="button"
              onClick={() => dispatch(fetchProducts())}
              className="btn-3d px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="card-3d rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center space-y-3 shadow-xs hover:shadow-xl">
            <p className="text-base font-bold text-slate-900 dark:text-white">
              No accessories match your current filters
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Widen your price range, lower the rating filter, or clear search.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="btn-3d px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="relative z-10 animate-fade-up grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {visibleProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>

            {visibleCount < filteredList.length && (
              <div className="pt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_STEP)}
                  className="btn-3d px-6 py-3 rounded-full border border-blue-300/80 dark:border-blue-700/70 bg-white dark:bg-slate-900 hover:bg-blue-600 hover:text-white hover:border-blue-600 text-sm font-bold text-slate-900 dark:text-white cursor-pointer"
                >
                  Load More Accessories ({filteredList.length - visibleCount}{" "}
                  remaining)
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
