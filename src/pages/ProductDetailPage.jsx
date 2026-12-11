// src/pages/ProductDetailPage.jsx
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Star,
  Zap,
  MessageSquarePlus,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Cpu,
  ChevronDown,
  AlertCircle,
  X,
} from "lucide-react";
import {
  addProductReview,
  fetchProducts,
} from "../redux/productSlice";
import { addItem } from "../redux/cartSlice";
import {
  recordRecentlyViewed,
  toggleWishlistItem,
} from "../redux/userSlice";
import { pushToast } from "../redux/uiSlice";
import ProductCard from "../components/ProductCard";
import { formatCurrency, formatDate, formatRating } from "../utils/formatters";

const DETAIL_BG_URL = "/images/Image-9.png";
const MIN_REVIEW_CHARS = 2;
const MAX_REVIEW_CHARS = 300;

const RATING_OPTIONS = [
  { value: 5, label: "5.0 ★", summary: "Outstanding build & performance" },
  { value: 4, label: "4.0 ★", summary: "Great everyday accessory" },
  { value: 3, label: "3.0 ★", summary: "Decent for the price" },
  { value: 2, label: "2.0 ★", summary: "Below expectations" },
  { value: 1, label: "1.0 ★", summary: "Not recommended" },
];

function validateRatingSelection(ratingValue) {
  const num = Number(ratingValue);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    return "Please select a star rating before submitting your review.";
  }
  return "";
}

function validateReviewComment(rawText) {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return `Please enter a review comment (${MIN_REVIEW_CHARS}–${MAX_REVIEW_CHARS} characters).`;
  }
  if (trimmed.length < MIN_REVIEW_CHARS) {
    return `Review comment must be at least ${MIN_REVIEW_CHARS} characters (${trimmed.length}/${MIN_REVIEW_CHARS}).`;
  }
  if (rawText.length > MAX_REVIEW_CHARS) {
    return `Review comment exceeds the ${MAX_REVIEW_CHARS}-character limit (${rawText.length}/${MAX_REVIEW_CHARS}).`;
  }
  return "";
}

export default function ProductDetailPage({
  embedded = false,
  productId: propProductId,
  onBackToAccessories,
  onBuyNowCheckout,
}) {
  const { productId: routeProductId } = useParams();
  const productId = propProductId ?? routeProductId;
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { items: products, reviewsByProduct, status } = useSelector(
    (state) => state.products
  );
  const isSignedIn = useSelector((state) => Boolean(state.user?.isSignedIn));
  const wishlistIds = useSelector((state) => state.user.wishlistIds);
  const recentlyViewedIds = useSelector(
    (state) => state.user.recentlyViewedIds
  );
  const customerProfile = useSelector((state) => state.user.customerProfile);

  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [reviewRating, setReviewRating] = useState(null);
  const [ratingTouched, setRatingTouched] = useState(false);
  const [ratingError, setRatingError] = useState("");
  const [ratingDropdownOpen, setRatingDropdownOpen] = useState(false);

  const [reviewComment, setReviewComment] = useState("");
  const [reviewTouched, setReviewTouched] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [popup, setPopup] = useState(null);

  const ratingDropdownRef = useRef(null);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  const product = products.find((p) => String(p.id) === String(productId));

  useEffect(() => {
    if (!product) return;
    setSelectedImage(product.thumbnail || product.images?.[0] || "");
    setQuantity(1);

    const restoredReview = location.state?.pendingReview;
    if (restoredReview && (!restoredReview.productId || String(restoredReview.productId) === String(product.id))) {
      setReviewRating(restoredReview.rating ?? null);
      setReviewComment(restoredReview.comment ?? "");
      setRatingTouched(false);
      setRatingError("");
      setReviewTouched(false);
      setReviewError("");
    } else {
      setReviewRating(null);
      setRatingTouched(false);
      setRatingError("");
      setReviewComment("");
      setReviewTouched(false);
      setReviewError("");
    }

    setRatingDropdownOpen(false);
    dispatch(recordRecentlyViewed(product.id));
  }, [product, dispatch, location.state]);

  useEffect(() => {
    if (!ratingDropdownOpen) return;
    const handleClickOutside = (e) => {
      if (
        ratingDropdownRef.current &&
        !ratingDropdownRef.current.contains(e.target)
      ) {
        setRatingDropdownOpen(false);
        setRatingTouched(true);
        setRatingError(validateRatingSelection(reviewRating));
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setRatingDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [ratingDropdownOpen, reviewRating]);

  useEffect(() => {
    if (!popup) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setPopup(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [popup]);

  const handleBackAction = (e) => {
    if (embedded && typeof onBackToAccessories === "function") {
      if (e) e.preventDefault();
      onBackToAccessories();
    }
  };

  if (status === "loading" && products.length === 0) {
    return (
      <div
        className={
          embedded
            ? "w-full py-4"
            : "min-h-screen w-full bg-slate-50 dark:bg-slate-950 pt-28 pb-16"
        }
      >
        <main
          className={
            embedded
              ? "max-w-7xl mx-auto space-y-6"
              : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
          }
        >
          <div className="h-44 rounded-3xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-96 rounded-3xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        </main>
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className={
          embedded
            ? "w-full py-4"
            : "min-h-screen w-full bg-slate-50 dark:bg-slate-950 pt-28 pb-16"
        }
      >
        <main
          className={
            embedded
              ? "max-w-4xl mx-auto py-8"
              : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
          }
        >
          <div className="card-3d rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 text-center shadow-xl hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-300 space-y-4">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Accessory Not Found
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              The requested mobile accessory could not be located in the catalog.
            </p>
            <Link
              to="/products"
              onClick={handleBackAction}
              className="btn-3d inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-md hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5 transition-all duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Catalog</span>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const isWishlisted = wishlistIds.includes(product.id);
  const inStock = (product.stock ?? 0) > 0;
  const maxQty = Math.max(1, product.stock ?? 10);
  const discountedPrice =
    product.discountPercentage > 0
      ? product.price * (1 - product.discountPercentage / 100)
      : product.price;

  const gallery =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.thumbnail];

  const reviews = reviewsByProduct[product.id] || [];

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const recentItems = recentlyViewedIds
    .filter((id) => id !== product.id)
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 4);

  const selectedRatingOption =
    RATING_OPTIONS.find((opt) => opt.value === reviewRating) || null;

  const charCount = reviewComment.length;
  const trimmedLength = reviewComment.trim().length;
  const isOverLimit = charCount > MAX_REVIEW_CHARS;
  const showInlineRatingError = ratingTouched && Boolean(ratingError);
  const showInlineReviewError = reviewTouched && Boolean(reviewError);

  const handleSelectRating = (val) => {
    setReviewRating(val);
    setRatingTouched(true);
    setRatingError(validateRatingSelection(val));
    setRatingDropdownOpen(false);
  };

  const handleCommentChange = (e) => {
    const nextVal = e.target.value;
    setReviewComment(nextVal);
    if (reviewTouched || nextVal.length > MAX_REVIEW_CHARS) {
      setReviewError(validateReviewComment(nextVal));
    }
  };

  const handleCommentBlur = () => {
    setReviewTouched(true);
    setReviewError(validateReviewComment(reviewComment));
  };

  const handleAddToCart = () => {
    if (!inStock) return;
    dispatch(addItem({ ...product, quantity }));
    dispatch(
      pushToast({
        message: `Added ${quantity} × "${product.title}" to cart.`,
        type: "success",
      })
    );
  };

  const handleBuyNow = () => {
    if (!inStock) return;
    const buyNowPayload = {
      ...product,
      quantity,
    };

    if (embedded && typeof onBuyNowCheckout === "function") {
      dispatch(addItem(buyNowPayload));
      onBuyNowCheckout(buyNowPayload);
      return;
    }

    if (!isSignedIn) {
      dispatch(
        pushToast({
          message: "Please sign in first to buy accessories.",
          type: "info",
        })
      );
      navigate("/login", {
        state: {
          from: "/checkout",
          returnTo: location.pathname,
          buyNowItem: buyNowPayload,
        },
      });
      return;
    }

    navigate("/checkout", {
      state: {
        buyNowItem: buyNowPayload,
      },
    });
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    setRatingTouched(true);
    setReviewTouched(true);

    const ratingValidationMsg = validateRatingSelection(reviewRating);
    const commentValidationMsg = validateReviewComment(reviewComment);

    setRatingError(ratingValidationMsg);
    setReviewError(commentValidationMsg);

    if (ratingValidationMsg || commentValidationMsg) {
      setPopup({
        type: "error",
        title: ratingValidationMsg
          ? "Rating Required"
          : "Invalid Review Comment",
        message: ratingValidationMsg || commentValidationMsg,
      });
      return;
    }

    const cleanComment = reviewComment.trim();

    if (!isSignedIn) {
      dispatch(
        pushToast({
          message: "Please login to add a review.",
          type: "info",
        })
      );
      navigate("/login", {
        state: {
          postLoginPath: location.pathname,
          reviewAuthNotice: "Please login to add a review.",
          pendingReview: {
            productId: product.id,
            rating: reviewRating,
            comment: cleanComment,
          },
        },
      });
      return;
    }

    const authorName = customerProfile?.name || "Demo Customer";

    dispatch(
      addProductReview({
        productId: product.id,
        author: authorName,
        rating: reviewRating,
        comment: cleanComment,
      })
    );

    setReviewComment("");
    setReviewRating(null);
    setRatingTouched(false);
    setRatingError("");
    setReviewTouched(false);
    setReviewError("");
    setRatingDropdownOpen(false);

    dispatch(
      pushToast({
        message: "Submitted demo review (stored locally).",
        type: "success",
      })
    );

    setPopup({
      type: "success",
      title: "Review Submitted",
      message: `Your ${
        selectedRatingOption?.label || `${reviewRating}.0 ★`
      } review for "${product.title}" has been added.`,
    });
  };

  return (
    <div
      className={
        embedded
          ? "w-full rounded-3xl"
          : "min-h-screen w-full bg-slate-50 dark:bg-slate-950"
      }
    >
      <style>{`
        @keyframes detailHeroMotion {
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
        @keyframes detailFloat {
          0%, 100% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(0, -6px, 0);
          }
        }
        .detail-hero-motion {
          animation: detailHeroMotion 18s ease-in-out infinite alternate;
          will-change: transform;
        }
        .detail-float {
          animation: detailFloat 5s ease-in-out infinite;
          will-change: transform;
        }
      `}</style>

      {/* Top Hero Banner with Continuous Moving Background Image (Standalone mode) */}
      {!embedded && (
        <header className="relative w-full overflow-hidden border-0 shadow-none bg-slate-950 pt-24 sm:pt-28 pb-12 sm:pb-14">
          <div
            aria-hidden="true"
            style={{ backgroundImage: `url('${DETAIL_BG_URL}')` }}
            className="detail-hero-motion pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-75"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-blue-950/65 to-slate-950/85"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-slate-950/85 to-transparent"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-blue-400/50 hover:border-blue-400 bg-slate-900/75 hover:bg-slate-900 text-blue-300 text-[11px] font-bold uppercase tracking-[0.14em] backdrop-blur-xs shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-200 cursor-default">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{product.category || "Accessory Details"}</span>
              </span>

              <Link
                to="/products"
                onClick={handleBackAction}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-white/15 hover:border-blue-400/60 bg-slate-900/75 hover:bg-slate-800 text-xs font-bold text-slate-200 hover:text-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-200"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Accessories</span>
              </Link>
            </div>

            <h1 className="w-fit text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white drop-shadow-md hover:-translate-y-0.5 hover:drop-shadow-[0_12px_24px_rgba(59,130,246,0.4)] transition-all duration-200 cursor-default">
              {product.title}
            </h1>

            <p className="max-w-2xl text-xs sm:text-sm text-slate-200/90 leading-relaxed">
              {product.description}
            </p>
          </div>
        </header>
      )}

      <main
        className={
          embedded
            ? "perspective-1400 max-w-7xl mx-auto px-0 py-2 space-y-10"
            : "perspective-1400 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12"
        }
      >
        {/* Main Detail Card */}
        <section className="animate-fade-up card-3d group/card relative rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-blue-400/70 bg-white dark:bg-slate-900/95 p-6 sm:p-8 lg:p-10 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/20 transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/8 dark:bg-blue-500/15 group-hover/card:bg-blue-500/15 blur-3xl transition-colors duration-500"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-cyan-500/8 dark:bg-cyan-400/10 group-hover/card:bg-cyan-500/15 blur-3xl transition-colors duration-500"
          />

          {/* Gallery */}
          <div className="relative z-10 lg:col-span-5 space-y-4">
            <div className="group/img relative rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-400/70 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 dark:from-slate-800/80 dark:via-slate-900 dark:to-slate-800/50 p-6 sm:p-8 h-80 sm:h-96 flex items-center justify-center shadow-xs hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-300 overflow-hidden">
              {product.discountPercentage > 0 && (
                <span className="absolute top-3.5 left-3.5 z-10 px-3 py-1 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-[11px] font-extrabold uppercase tracking-wider shadow-md hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/35 transition-all duration-200">
                  Save {Math.round(product.discountPercentage)}%
                </span>
              )}

              <img
                src={selectedImage || product.thumbnail}
                alt={product.title}
                className="detail-float max-h-full w-full object-contain drop-shadow-[0_16px_24px_rgba(15,23,42,0.16)] group-hover/img:scale-105 group-hover/img:-translate-y-1 transition-all duration-300"
              />
            </div>

            {gallery.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto py-1">
                {gallery.map((imgUrl, idx) => {
                  const isSelected = selectedImage === imgUrl;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImage(imgUrl)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border p-2 bg-slate-50 dark:bg-slate-800/80 shrink-0 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-600/15 transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "border-blue-600 dark:border-cyan-400 ring-2 ring-blue-500/30 shadow-md -translate-y-0.5"
                          : "border-slate-200 dark:border-slate-700 hover:border-blue-400"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.title} view ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quick Trust Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-blue-400/70 bg-slate-50/80 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs hover:-translate-y-1 hover:shadow-md hover:shadow-blue-600/15 transition-all duration-200 cursor-default">
                <Truck className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0" />
                <span>Fast Dispatch</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-emerald-400/70 bg-slate-50/80 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs hover:-translate-y-1 hover:shadow-md hover:shadow-emerald-600/15 transition-all duration-200 cursor-default">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Verified Quality</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-cyan-400/70 bg-slate-50/80 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs hover:-translate-y-1 hover:shadow-md hover:shadow-cyan-600/15 transition-all duration-200 cursor-default">
                <Cpu className="w-4 h-4 text-cyan-600 dark:text-cyan-300 shrink-0" />
                <span>Mobile Ready</span>
              </div>
            </div>
          </div>

          {/* Info & Actions */}
          <div className="relative z-10 lg:col-span-7 space-y-5 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 hover:border-blue-400 dark:bg-blue-950/70 dark:text-cyan-300 dark:border-blue-800/70 font-bold shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-blue-600/15 transition-all duration-200 cursor-default">
                {product.category}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                Brand:{" "}
                <strong className="font-extrabold text-slate-800 dark:text-slate-100">
                  {product.brand}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 hover:border-amber-400 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 font-bold shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-amber-500/15 transition-all duration-200 cursor-default">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {formatRating(product.rating)}
              </span>
            </div>

            <h2 className="w-fit text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white hover:-translate-y-0.5 transition-transform duration-200">
              {product.title}
            </h2>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white tabular-nums">
                {formatCurrency(discountedPrice)}
              </span>
              {product.discountPercentage > 0 && (
                <>
                  <span className="text-base line-through text-slate-400 tabular-nums">
                    {formatCurrency(product.price)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 text-xs font-extrabold shadow-2xs">
                    Save {Math.round(product.discountPercentage)}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {product.description}
            </p>

            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  inStock
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              />
              <span className="text-slate-600 dark:text-slate-300">
                Availability:
              </span>
              <span
                className={
                  inStock
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }
              >
                {inStock ? `In Stock (${product.stock} units)` : "Out of Stock"}
              </span>
            </div>

            {/* Quantity + Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-2xl border border-slate-300 dark:border-slate-700 hover:border-blue-400/70 bg-slate-50 dark:bg-slate-800/90 p-1 shadow-xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/15 transition-all duration-200">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 active:scale-95 transition-all cursor-pointer"
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  aria-label="Increase quantity"
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 active:scale-95 transition-all cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock}
                className="btn-3d inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:bg-slate-300 text-white text-sm font-extrabold shadow-lg shadow-blue-600/25 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/40 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!inStock}
                className="btn-3d inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-700/60 hover:border-blue-400/50 disabled:bg-slate-300 text-white text-sm font-bold shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/35 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Buy Now</span>
              </button>

              <button
                type="button"
                onClick={() => dispatch(toggleWishlistItem(product.id))}
                className={`inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl border text-sm font-bold shadow-xs hover:-translate-y-1 hover:shadow-lg transition-all duration-200 cursor-pointer ${
                  isWishlisted
                    ? "border-rose-500 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 hover:shadow-rose-600/20"
                    : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-rose-400 hover:text-rose-600 hover:shadow-rose-600/15"
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`}
                />
                <span>{isWishlisted ? "Wishlisted" : "Wishlist"}</span>
              </button>
            </div>

            {/* Technical Specifications */}
            {product.specs && (
              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
                <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
                  Technical Specifications
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {Object.entries(product.specs).map(([key, val]) => (
                    <div
                      key={key}
                      className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-500/70 dark:hover:border-cyan-400/70 shadow-2xs hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-600/15 transition-all duration-200"
                    >
                      <dt className="font-semibold text-slate-500 dark:text-slate-400">
                        {key}
                      </dt>
                      <dd className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">
                        {val}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </section>

        {/* Customer Reviews & Review Form */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 card-3d rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-blue-400/70 bg-white dark:bg-slate-900/95 p-6 sm:p-7 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-300 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Customer Reviews ({reviews.length})
            </h2>

            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No demo reviews submitted for this item yet. Add one on the
                right.
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 hover:border-blue-400/60 bg-slate-50/80 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800/70 shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-blue-600/10 transition-all duration-200 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {rev.author}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-semibold">
                        {formatDate(rev.createdAt)} · ⭐ {rev.rating}/5
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 break-words">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            noValidate
            className="lg:col-span-5 card-3d rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-blue-400/70 bg-white dark:bg-slate-900/95 p-6 sm:p-7 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-300 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
              <span>Write a Demo Review</span>
            </h2>

            {/* Rating Selector Dropdown with Validation */}
            <div ref={ratingDropdownRef} className="relative space-y-1.5">
              <label
                id="review-rating-label"
                className="block text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Rating <span className="text-rose-500">*</span>
              </label>

              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={ratingDropdownOpen}
                aria-invalid={showInlineRatingError}
                aria-labelledby="review-rating-label"
                onClick={() => setRatingDropdownOpen((prev) => !prev)}
                className={`w-full px-4 py-2.5 rounded-2xl border bg-slate-50/90 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-800 text-sm text-slate-900 dark:text-white flex items-center justify-between gap-3 shadow-2xs hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 transition-all duration-200 cursor-pointer ${
                  showInlineRatingError
                    ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                    : ratingDropdownOpen
                    ? "border-blue-500 dark:border-cyan-400 ring-2 ring-blue-500/25 shadow-md"
                    : "border-slate-300 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/15"
                }`}
              >
                {selectedRatingOption ? (
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-600 dark:text-amber-300 text-xs font-extrabold shrink-0">
                      {selectedRatingOption.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
                      {selectedRatingOption.summary}
                    </span>
                  </span>
                ) : (
                  <span className="text-xs sm:text-sm font-medium text-slate-400 dark:text-slate-500">
                    Select a star rating (1–5)
                  </span>
                )}

                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    showInlineRatingError
                      ? "text-rose-500"
                      : ratingDropdownOpen
                      ? "rotate-180 text-blue-600 dark:text-cyan-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                />
              </button>

              {ratingDropdownOpen && (
                <ul
                  role="listbox"
                  aria-labelledby="review-rating-label"
                  className="animate-fade-up absolute left-0 right-0 z-30 mt-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shadow-2xl shadow-slate-950/20 dark:shadow-black/50 divide-y divide-slate-100 dark:divide-slate-800"
                >
                  {RATING_OPTIONS.map((option) => {
                    const isSelected = option.value === reviewRating;
                    return (
                      <li
                        key={option.value}
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelectRating(option.value)}
                        className={`first:rounded-t-xl last:rounded-b-xl px-3 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm transition-all duration-150 cursor-pointer ${
                          isSelected
                            ? "bg-blue-50/90 dark:bg-blue-950/60 text-blue-700 dark:text-cyan-300 font-bold"
                            : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:pl-4"
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-0.5">
                              {Array.from({ length: 5 }).map((_, idx) => (
                                <Star
                                  key={idx}
                                  className={`w-3.5 h-3.5 ${
                                    idx < option.value
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-slate-300 dark:text-slate-600"
                                  }`}
                                />
                              ))}
                            </span>
                            <span className="font-extrabold">
                              {option.label}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {option.summary}
                          </p>
                        </div>

                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            isSelected
                              ? "bg-blue-600 dark:bg-cyan-400 ring-4 ring-blue-500/20"
                              : "bg-slate-200 dark:bg-slate-700"
                          }`}
                        />
                      </li>
                    );
                  })}
                </ul>
              )}

              {showInlineRatingError && (
                <p
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{ratingError}</span>
                </p>
              )}
            </div>

            {/* Review Comment + Limits + Live Counter + Red Inline Error */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="review-comment-textarea"
                  className="block text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Review Comment <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] font-semibold text-slate-400">
                  Min {MIN_REVIEW_CHARS} · Max {MAX_REVIEW_CHARS} chars
                </span>
              </div>

              <textarea
                id="review-comment-textarea"
                rows="3"
                value={reviewComment}
                aria-invalid={showInlineReviewError || isOverLimit}
                aria-describedby="review-comment-meta"
                onChange={handleCommentChange}
                onBlur={handleCommentBlur}
                placeholder={`Write ${MIN_REVIEW_CHARS}–${MAX_REVIEW_CHARS} characters about build quality, fit, or everyday use...`}
                className={`w-full px-3.5 py-2.5 rounded-2xl border bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 transition-all duration-200 ${
                  showInlineReviewError || isOverLimit
                    ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500 hover:border-rose-500 hover:shadow-rose-600/15"
                    : "border-slate-300 dark:border-slate-700 hover:border-blue-400 hover:shadow-blue-600/10 focus:border-blue-500 focus:ring-blue-500"
                }`}
              />

              {/* Live Character Counter Under Textarea */}
              <div
                id="review-comment-meta"
                className="flex items-center justify-between gap-2 text-[11px] font-semibold pt-0.5"
              >
                <span
                  className={
                    trimmedLength < MIN_REVIEW_CHARS
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-emerald-600 dark:text-emerald-400"
                  }
                >
                  {trimmedLength < MIN_REVIEW_CHARS
                    ? `${MIN_REVIEW_CHARS - trimmedLength} more char${
                        MIN_REVIEW_CHARS - trimmedLength === 1 ? "" : "s"
                      } needed`
                    : "Minimum length met"}
                </span>

                <span
                  className={`tabular-nums font-bold ${
                    isOverLimit
                      ? "text-rose-600 dark:text-rose-400"
                      : charCount >= MAX_REVIEW_CHARS - 30
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {charCount} / {MAX_REVIEW_CHARS} characters
                </span>
              </div>

              {/* Red Inline Error */}
              {showInlineReviewError && (
                <p
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{reviewError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn-3d w-full py-3 px-4 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/35 active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              Submit Demo Review
            </button>
          </form>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Related Accessories in {product.category}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {recentItems.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Recently Viewed Accessories
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentItems.map((item) => (
                <ProductCard key={`recent-${item.id}`} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Centered Popup Notification */}
      {popup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-popup-title"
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
              aria-label="Close notification popup"
              onClick={() => setPopup(null)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 text-slate-500 dark:text-slate-400 flex items-center justify-center shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 absolute top-4 right-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <span
                className={`w-14 h-14 rounded-2xl text-white flex items-center justify-center shadow-lg ${
                  popup.type === "error"
                    ? "bg-gradient-to-br from-rose-600 to-red-500 shadow-rose-600/35"
                    : "bg-gradient-to-br from-blue-600 to-cyan-500 shadow-blue-600/35"
                }`}
              >
                {popup.type === "error" ? (
                  <AlertCircle className="w-7 h-7" />
                ) : (
                  <CheckCircle2 className="w-7 h-7" />
                )}
              </span>
              <h2
                id="review-popup-title"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
              >
                {popup.title}
              </h2>
            </div>

            <div
              className={`rounded-2xl border p-4 text-center text-xs sm:text-sm font-semibold ${
                popup.type === "error"
                  ? "border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300"
                  : "border-blue-200/90 dark:border-blue-800/70 bg-blue-50/80 dark:bg-blue-950/40 text-blue-800 dark:text-cyan-200"
              }`}
            >
              {popup.message}
            </div>

            <button
              type="button"
              onClick={() => setPopup(null)}
              className={`btn-3d w-full py-3 rounded-full text-white text-sm font-bold cursor-pointer ${
                popup.type === "error"
                  ? "bg-rose-600 hover:bg-rose-500"
                  : "bg-blue-600 hover:bg-blue-500"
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