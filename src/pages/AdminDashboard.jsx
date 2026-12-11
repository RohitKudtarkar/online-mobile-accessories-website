// src/pages/AdminDashboard.jsx
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Layers,
  Boxes,
  Tag,
  MessageSquare,
  BarChart3,
  Settings,
  RefreshCw,
  Sparkles,
  DollarSign,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Plus,
  Trash2,
  Edit3,
  Save,
  X,
  AlertCircle,
  Upload,
  ChevronDown,
  Check,
  Mail,
  Star,
  TrendingUp,
} from "lucide-react";
import DashboardLayout from "../layouts/DashboardLayout";
import {
  addCategory,
  addProduct,
  deleteCategory,
  deleteProduct,
  fetchProducts,
  renameCategory,
  updateProduct,
} from "../redux/productSlice";
import * as orderSliceModule from "../redux/orderSlice";
import { addCoupon, updateCoupon, deleteCoupon } from "../redux/orderSlice";
import { pushToast } from "../redux/uiSlice";
import { formatCurrency, formatDate } from "../utils/formatters";

const ADMIN_TABS = [
  { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
  { id: "products", label: "Product Management", icon: Package },
  { id: "orders", label: "Order Management", icon: ShoppingBag },
  { id: "customers", label: "Customers", icon: Users },
  { id: "categories", label: "Categories", icon: Layers },
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "coupons", label: "Coupons", icon: Tag },
  { id: "reviews", label: "Reviews", icon: MessageSquare },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Store Settings", icon: Settings },
];

const ORDER_STATUS_OPTIONS = orderSliceModule.ORDER_STAGES || [
  "Order Placed",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const DEFAULT_ACCESSORY_THUMBNAIL =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="20" fill="#eff6ff"/>
      <rect x="28" y="16" width="40" height="64" rx="8" fill="#2563eb"/>
      <circle cx="48" cy="68" r="3" fill="#bae6fd"/>
      <rect x="34" y="24" width="28" height="36" rx="4" fill="#dbeafe"/>
    </svg>`
  );

const INITIAL_DEMO_COUPONS = [
  { id: "CPN-1", code: "TECH15", discountPercent: 15, minOrder: 50, active: true },
  { id: "CPN-2", code: "MAGSAFE10", discountPercent: 10, minOrder: 75, active: true },
];

const INITIAL_DEMO_REVIEWS = [
  {
    id: "REV-101",
    customer: "Abc Abc",
    product: "Apple Airpods",
    rating: 5,
    comment: "Crisp sound and seamless pairing in demo checkout.",
  },
  {
    id: "REV-102",
    customer: "Lmn Lmn",
    product: "Apple MagSafe Battery Pack",
    rating: 4,
    comment: "Compact snap-on charging bank with reliable magnetic hold.",
  },
];

function normalizeSpaces(val) {
  return String(val || "")
    .trim()
    .replace(/\s+/g, " ");
}

function formatCouponDiscount(discountPercent) {
  const num = Number(discountPercent);
  return `${Number.isNaN(num) ? 0 : num}% OFF`;
}

function getOrderDotColor(status, isActive) {
  if (isActive) return "bg-white";
  if (status === "Delivered") return "bg-emerald-500";
  if (status === "Cancelled") return "bg-rose-500";
  if (status === "Shipped" || status === "Out for Delivery") return "bg-cyan-500";
  return "bg-blue-600";
}

function validateNewProductForm(form, validCategories = []) {
  const errors = {};
  const title = normalizeSpaces(form.title);
  if (title.length < 2) {
    errors.title = "Product title must be at least 2 characters long.";
  } else if (title.length > 80) {
    errors.title = "Product title must be 80 characters or fewer.";
  }

  const brand = normalizeSpaces(form.brand);
  if (brand.length < 2) {
    errors.brand = "Brand name must be at least 2 characters long.";
  } else if (brand.length > 40) {
    errors.brand = "Brand name must be 40 characters or fewer.";
  }

  const category = String(form.category || "").trim();
  const validSet = new Set(validCategories);
  if (!category || !validSet.has(category)) {
    errors.category = "Please select a valid category from the dropdown list.";
  }

  const rawPrice = String(form.price ?? "").trim();
  const numPrice = Number(rawPrice);
  if (!rawPrice || Number.isNaN(numPrice) || numPrice <= 0) {
    errors.price = "Please enter a valid price greater than $0.00.";
  }

  const rawStock = String(form.stock ?? "").trim();
  const numStock = Number(rawStock);
  if (
    rawStock === "" ||
    Number.isNaN(numStock) ||
    !Number.isInteger(numStock) ||
    numStock < 0
  ) {
    errors.stock = "Please enter a valid whole number (0 or more) for stock.";
  }

  return errors;
}

function validateCategoryName(rawName, existingNames = [], ignoreName = "") {
  const cleaned = normalizeSpaces(rawName);
  if (cleaned.length < 2) {
    return "Category name must be at least 2 characters long.";
  }
  if (cleaned.length > 45) {
    return "Category name must be 45 characters or fewer.";
  }
  const duplicate = existingNames.some(
    (name) =>
      name.toLowerCase() === cleaned.toLowerCase() &&
      name.toLowerCase() !== String(ignoreName || "").toLowerCase()
  );
  if (duplicate) {
    return `Category "${cleaned}" already exists.`;
  }
  return "";
}

function validateCouponFields(form, existingCoupons = [], ignoreId = "") {
  const errors = {};
  const code = String(form.code || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");

  if (code.length < 3) {
    errors.code = "Coupon code must be at least 3 characters long.";
  } else if (code.length > 20) {
    errors.code = "Coupon code must be 20 characters or fewer.";
  } else if (!/^[A-Z0-9_-]+$/.test(code)) {
    errors.code =
      "Coupon code can only contain letters, numbers, hyphens, and underscores.";
  } else if (
    existingCoupons.some(
      (c) => c.id !== ignoreId && String(c.code || "").toUpperCase() === code
    )
  ) {
    errors.code = `Coupon code "${code}" already exists.`;
  }

  const rawDiscount = String(form.discountPercent ?? "").trim();
  const numDiscount = Number(rawDiscount);
  if (!rawDiscount || Number.isNaN(numDiscount) || numDiscount <= 0) {
    errors.discountPercent = "Enter a valid discount percentage greater than 0%.";
  } else if (numDiscount > 100) {
    errors.discountPercent = "Discount percentage must not exceed 100%.";
  }

  const rawMin = String(form.minOrder ?? "").trim();
  const numMin = Number(rawMin);
  if (rawMin === "" || Number.isNaN(numMin) || numMin < 0) {
    errors.minOrder =
      "Please enter a minimum order amount (0 or any positive number).";
  }

  return errors;
}

function validateStoreSettingsForm(config) {
  const errors = {};
  const cleanedName = normalizeSpaces(config.storeName);
  if (cleanedName.length < 2) {
    errors.storeName = "Store name must be at least 2 characters long.";
  } else if (cleanedName.length > 80) {
    errors.storeName = "Store name must be 80 characters or fewer.";
  }

  const rawThreshold = String(config.lowStockThreshold ?? "").trim();
  const numThreshold = Number(rawThreshold);
  if (
    rawThreshold === "" ||
    Number.isNaN(numThreshold) ||
    !Number.isInteger(numThreshold) ||
    numThreshold < 1 ||
    numThreshold > 100
  ) {
    errors.lowStockThreshold =
      "Low-stock alert threshold must be a whole number from 1 to 100.";
  }

  return errors;
}

function OrderStatusDropdown({ orderId, status, onSelectStatus }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  return (
    <div ref={dropdownRef} className={`relative ${open ? "z-40" : "z-10"}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Change status for order ${orderId}`}
        onClick={() => setOpen((prev) => !prev)}
        className={`min-w-[172px] px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-between gap-2.5 shadow-2xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/15 focus:outline-none focus:ring-2 transition-all duration-200 cursor-pointer ${open
          ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 text-blue-900 dark:text-cyan-200 ring-2 ring-blue-500/25 shadow-lg"
          : status === "Delivered"
            ? "border-emerald-300/90 dark:border-emerald-800/70 hover:border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300"
            : status === "Cancelled"
              ? "border-rose-300/90 dark:border-rose-800/70 hover:border-rose-500 bg-rose-50/60 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300"
              : "border-slate-300 dark:border-slate-700 hover:border-blue-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${getOrderDotColor(
              status,
              false
            )}`}
          />
          <span className="truncate">{status}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${open ? "rotate-180 text-blue-600 dark:text-cyan-400" : ""
            }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={`Order status options for ${orderId}`}
          className="absolute right-0 z-50 mt-2 w-52 rounded-2xl border-2 border-blue-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-2xl shadow-blue-950/25 space-y-1"
        >
          {ORDER_STATUS_OPTIONS.map((stage) => {
            const isSelected = stage === status;
            return (
              <button
                key={stage}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onSelectStatus(stage);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between gap-2 transition-all duration-200 cursor-pointer ${isSelected
                  ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md shadow-blue-600/20"
                  : "text-slate-800 dark:text-slate-200 hover:bg-blue-50/90 dark:hover:bg-slate-800 hover:-translate-y-0.5 hover:shadow-xs"
                  }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${getOrderDotColor(
                      stage,
                      isSelected
                    )}`}
                  />
                  <span className="truncate">{stage}</span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const dispatch = useDispatch();

  const {
    items: products = [],
    categories: reduxCategories = [],
    reviewsByProduct = {},
    status = "idle",
  } = useSelector((state) => state.products || {});
  const { orders = [], coupons: reduxCoupons = [] } = useSelector(
    (state) => state.order || {}
  );
  const userState = useSelector((state) => state.user || {});

  const [activeTab, setActiveTab] = useState("overview");
  const [isSyncing, setIsSyncing] = useState(false);
  const [orderStatusOverrides, setOrderStatusOverrides] = useState({});
  const [popup, setPopup] = useState(null);

  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const categoryDropdownRef = useRef(null);

  const [newProductForm, setNewProductForm] = useState({
    title: "",
    brand: "",
    category: "",
    price: "",
    stock: "",
    thumbnail: "",
    uploadedFileName: "",
  });
  const [newProductTouched, setNewProductTouched] = useState({});
  const [newProductErrors, setNewProductErrors] = useState({});

  const [editingProductId, setEditingProductId] = useState(null);
  const [editProductForm, setEditProductForm] = useState({
    id: "",
    title: "",
    brand: "",
    price: "",
    stock: "",
  });
  const [pendingProductDelete, setPendingProductDelete] = useState(null);

  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryTouched, setNewCategoryTouched] = useState(false);
  const [newCategoryError, setNewCategoryError] = useState("");
  const [editingCategoryOriginalName, setEditingCategoryOriginalName] =
    useState(null);
  const [editCategoryName, setEditCategoryName] = useState("");
  const [editCategoryTouched, setEditCategoryTouched] = useState(false);
  const [editCategoryError, setEditCategoryError] = useState("");
  const [pendingCategoryDelete, setPendingCategoryDelete] = useState(null);

  const [newCouponForm, setNewCouponForm] = useState({
    code: "",
    discountPercent: "",
    minOrder: "",
  });
  const [newCouponTouched, setNewCouponTouched] = useState({});
  const [newCouponErrors, setNewCouponErrors] = useState({});

  const [editingCouponId, setEditingCouponId] = useState(null);
  const [editingOriginalCoupon, setEditingOriginalCoupon] = useState(null);
  const [editCouponForm, setEditCouponForm] = useState({
    id: "",
    code: "",
    discountPercent: "",
    minOrder: "",
  });
  const [editCouponTouched, setEditCouponTouched] = useState({});
  const [editCouponErrors, setEditCouponErrors] = useState({});
  const [pendingCouponDelete, setPendingCouponDelete] = useState(null);

  const [deletedCouponCodes, setDeletedCouponCodes] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("oma_deleted_coupons_v1") || "[]"
      );
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [couponOverrides, setCouponOverrides] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("oma_coupon_overrides_v1") || "{}"
      );
      return saved && typeof saved === "object" ? saved : {};
    } catch {
      return {};
    }
  });

  const [isEditingStoreSettings, setIsEditingStoreSettings] = useState(false);
  const [storeConfig, setStoreConfig] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("oma_store_settings_v1") || "null"
      );
      return {
        storeName: saved?.storeName || "Online Mobile Accessories Website",
        supportEmail: saved?.supportEmail || "support@mobileaccessories.demo",
        lowStockThreshold: Number(saved?.lowStockThreshold ?? 15),
      };
    } catch {
      return {
        storeName: "Online Mobile Accessories Website",
        supportEmail: "support@mobileaccessories.demo",
        lowStockThreshold: 15,
      };
    }
  });
  const [storeSettingsTouched, setStoreSettingsTouched] = useState({});
  const [storeSettingsErrors, setStoreSettingsErrors] = useState({});

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  useEffect(() => {
    if (
      !pendingProductDelete &&
      !pendingCategoryDelete &&
      !pendingCouponDelete &&
      !popup
    ) {
      return;
    }
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (pendingCouponDelete) setPendingCouponDelete(null);
        else if (pendingCategoryDelete) setPendingCategoryDelete(null);
        else if (pendingProductDelete) setPendingProductDelete(null);
        else if (popup) setPopup(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [pendingProductDelete, pendingCategoryDelete, pendingCouponDelete, popup]);

  useEffect(() => {
    if (!isCategoryMenuOpen) return;
    const handleOutsideClick = (e) => {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(e.target)
      ) {
        setIsCategoryMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setIsCategoryMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isCategoryMenuOpen]);

  const managedProducts = Array.from(
    new Map(products.map((p) => [p.id, p])).values()
  );

  const normalizedOrders = orders.map((order) => ({
    ...order,
    status: orderStatusOverrides[order.id] || order.status || "Order Placed",
  }));

  const demoRevenue = normalizedOrders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const activeEmail = userState.isSignedIn
    ? String(userState.customerProfile?.email || "").trim().toLowerCase()
    : "";

  const customersMap = new Map();

  const upsertCustomer = ({ email, name, addressesCount = 0, addOrder = false }) => {
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail) return;

    const existing = customersMap.get(cleanEmail) || {
      id: `cust-${cleanEmail}`,
      name: normalizeSpaces(name) || cleanEmail.split("@")[0],
      email: cleanEmail,
      ordersCount: 0,
      addressesCount: 0,
      active: false,
    };

    if (name && normalizeSpaces(name).toLowerCase() !== "demo customer") {
      existing.name = normalizeSpaces(name);
    }
    if (addressesCount > existing.addressesCount) {
      existing.addressesCount = addressesCount;
    }
    if (addOrder) {
      existing.ordersCount += 1;
    }
    if (activeEmail && cleanEmail === activeEmail) {
      existing.active = true;
    }

    customersMap.set(cleanEmail, existing);
  };

  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key) continue;

      if (key.startsWith("storefront_user_activity_")) {
        const emailFromKey = key.replace("storefront_user_activity_", "").trim().toLowerCase();
        const parsed = JSON.parse(localStorage.getItem(key) || "{}");
        const savedAddresses = Array.isArray(parsed?.addresses) ? parsed.addresses.length : 0;
        const savedName = parsed?.profile?.name || parsed?.customerProfile?.name || "";
        upsertCustomer({
          email: emailFromKey,
          name: savedName,
          addressesCount: savedAddresses,
        });
      }
    }

    ["oma_users_v1", "oma_registered_users", "storefront_users"].forEach((storageKey) => {
      const rawList = localStorage.getItem(storageKey);
      const parsedList = rawList ? JSON.parse(rawList) : null;
      if (Array.isArray(parsedList)) {
        parsedList.forEach((u) => {
          upsertCustomer({
            email: u?.email,
            name: u?.name || u?.fullName,
            addressesCount: Array.isArray(u?.addresses) ? u.addresses.length : 0,
          });
        });
      }
    });
  } catch {
    // Ignore malformed localStorage entries
  }

  normalizedOrders.forEach((order) => {
    const orderEmail =
      order.customerEmail || order.userEmail || order.email || order.customer?.email || "";
    const orderName =
      order.customerName || order.customer?.name || "";
    upsertCustomer({
      email: orderEmail,
      name: orderName,
      addOrder: true,
    });
  });

  if (userState.isSignedIn && userState.customerProfile?.email) {
    upsertCustomer({
      email: userState.customerProfile.email,
      name: userState.customerProfile.name,
      addressesCount: Array.isArray(userState.addresses) ? userState.addresses.length : 0,
    });
  }

  const demoCustomers = Array.from(customersMap.values());

  const productTitleById = new Map(
    managedProducts.map((p) => [String(p.id), p.title || p.name || "Accessory"])
  );

  const dynamicReviews = Object.entries(reviewsByProduct || {}).flatMap(
    ([productId, list]) => {
      if (!Array.isArray(list)) return [];
      const matchedTitle =
        productTitleById.get(String(productId)) || `Product #${productId}`;
      return list.map((rev, idx) => ({
        id: rev.id || `dyn-rev-${productId}-${idx}`,
        customer: rev.author || rev.customer || "Demo Buyer",
        product: rev.productTitle || rev.product || matchedTitle,
        rating: Number(rev.rating) || 5,
        comment: rev.comment || "",
        createdAt: rev.createdAt || "",
      }));
    }
  );

  const reviews = [...dynamicReviews, ...INITIAL_DEMO_REVIEWS];

  const averageReviewRating = reviews.length
    ? (
      reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
      reviews.length
    ).toFixed(1)
    : "0.0";

  const lowStockThresholdNum = Number(storeConfig.lowStockThreshold || 15);
  const lowStockItems = managedProducts
    .filter((p) => Number(p.stock ?? 20) <= lowStockThresholdNum)
    .slice(0, 6);
  const healthyStockCount = managedProducts.filter(
    (p) => Number(p.stock ?? 0) > lowStockThresholdNum
  ).length;

  const categoryStatsMap = new Map();
  reduxCategories.forEach((catName) => {
    if (!catName) return;
    categoryStatsMap.set(catName, {
      name: catName,
      count: 0,
      totalStock: 0,
    });
  });

  managedProducts.forEach((p) => {
    const cat = p.category || "Other Mobile Accessories";
    const existing = categoryStatsMap.get(cat) || {
      name: cat,
      count: 0,
      totalStock: 0,
    };
    existing.count += 1;
    existing.totalStock += Number(p.stock ?? 0);
    categoryStatsMap.set(cat, existing);
  });

  const categoriesSummary = Array.from(categoryStatsMap.values());
  const existingCategoryNames = categoriesSummary.map((c) => c.name);

  const coupons = Array.from(
    new Map(
      [...reduxCoupons, ...INITIAL_DEMO_COUPONS].map((c) => {
        const cleanCode = String(c.code || "")
          .trim()
          .toUpperCase();
        const override = couponOverrides[cleanCode];
        const discountPct = Number(
          override?.discountPercent ?? c.discountPercent ?? 10
        );
        const minOrderVal = Number(override?.minOrder ?? c.minOrder ?? 0);

        return [
          cleanCode,
          {
            id: `CPN-${cleanCode}`,
            code: cleanCode,
            discountPercent: Number.isNaN(discountPct) ? 10 : discountPct,
            minOrder: Number.isNaN(minOrderVal) ? 0 : minOrderVal,
            active: c.active !== false,
          },
        ];
      })
    ).values()
  ).filter((c) => !deletedCouponCodes.includes(c.code));

  const handleSyncCatalog = async () => {
    setIsSyncing(true);
    try {
      await dispatch(fetchProducts());
      dispatch(
        pushToast({
          message: "Synced catalog items from demo store API.",
          type: "success",
        })
      );
    } finally {
      setTimeout(() => setIsSyncing(false), 350);
    }
  };

  const handleAddCategorySubmit = (e) => {
    e.preventDefault();
    setNewCategoryTouched(true);
    const errMsg = validateCategoryName(
      newCategoryName,
      existingCategoryNames
    );
    setNewCategoryError(errMsg);

    if (errMsg) {
      setPopup({
        type: "error",
        title: "Invalid Category Name",
        message: errMsg,
      });
      return;
    }

    const cleaned = normalizeSpaces(newCategoryName);
    dispatch(addCategory(cleaned));
    setNewCategoryName("");
    setNewCategoryTouched(false);
    setNewCategoryError("");
    setIsAddingCategory(false);

    dispatch(
      pushToast({
        message: `Added category "${cleaned}".`,
        type: "success",
      })
    );
    setPopup({
      type: "success",
      title: "Category Added",
      message: `"${cleaned}" has been added to your categories.`,
    });
  };

  const handleStartEditCategory = (catObj) => {
    setEditingCategoryOriginalName(catObj.name);
    setEditCategoryName(catObj.name);
    setEditCategoryTouched(false);
    setEditCategoryError("");
  };

  const handleSaveCategoryEdit = (e) => {
    e.preventDefault();
    if (!editingCategoryOriginalName) return;

    const oldName = editingCategoryOriginalName;
    const cleanedNext = normalizeSpaces(editCategoryName);
    setEditCategoryTouched(true);

    const errMsg = validateCategoryName(
      cleanedNext,
      existingCategoryNames,
      oldName
    );
    setEditCategoryError(errMsg);

    if (errMsg) {
      setPopup({
        type: "error",
        title: "Invalid Category Name",
        message: errMsg,
      });
      return;
    }

    if (cleanedNext === normalizeSpaces(oldName)) {
      setPopup({
        type: "info",
        title: "No Changes Made",
        message: "No changes were made to this category name.",
      });
      return;
    }

    dispatch(renameCategory({ oldName, newName: cleanedNext }));
    setEditingCategoryOriginalName(null);
    setEditCategoryTouched(false);
    setEditCategoryError("");

    dispatch(
      pushToast({
        message: `Renamed category to "${cleanedNext}".`,
        type: "success",
      })
    );
    setPopup({
      type: "success",
      title: "Category Updated",
      message: `Category has been updated to "${cleanedNext}".`,
    });
  };

  const handleConfirmDeleteCategory = () => {
    if (!pendingCategoryDelete) return;
    const targetName = pendingCategoryDelete.name;

    dispatch(deleteCategory(targetName));
    if (editingCategoryOriginalName === targetName) {
      setEditingCategoryOriginalName(null);
    }
    setPendingCategoryDelete(null);

    dispatch(
      pushToast({
        message: `Deleted category "${targetName}".`,
        type: "info",
      })
    );
    setPopup({
      type: "success",
      title: "Category Deleted",
      message: `"${targetName}" has been removed from your categories.`,
    });
  };

  const handleThumbnailFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setNewProductForm((prev) => ({
          ...prev,
          thumbnail: reader.result,
          uploadedFileName: file.name,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    setNewProductTouched({
      title: true,
      brand: true,
      category: true,
      price: true,
      stock: true,
    });

    const errors = validateNewProductForm(
      newProductForm,
      existingCategoryNames
    );
    setNewProductErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      setPopup({
        type: "error",
        title: "Product Validation Failed",
        message: `${firstError} (${Object.keys(errors).length} field${Object.keys(errors).length > 1 ? "s" : ""
          } need attention.)`,
      });
      return;
    }

    const title = normalizeSpaces(newProductForm.title);
    const brand = normalizeSpaces(newProductForm.brand);
    const category = newProductForm.category.trim();
    const price = Number(newProductForm.price);
    const stock = Number(newProductForm.stock);
    const thumb = newProductForm.thumbnail.trim() || DEFAULT_ACCESSORY_THUMBNAIL;

    dispatch(
      addProduct({
        title,
        brand,
        category,
        price,
        stock,
        thumbnail: thumb,
      })
    );

    setNewProductForm({
      title: "",
      brand: "",
      category: "",
      price: "",
      stock: "",
      thumbnail: "",
      uploadedFileName: "",
    });
    setNewProductTouched({});
    setNewProductErrors({});
    setIsCategoryMenuOpen(false);
    setIsAddingProduct(false);

    dispatch(
      pushToast({
        message: `Added "${title}" to the demo catalog.`,
        type: "success",
      })
    );
    setPopup({
      type: "success",
      title: "Product Created",
      message: `"${title}" has been added to ${category}.`,
    });
  };

  const handleStartEditProduct = (item) => {
    setEditingProductId(item.id);
    setEditProductForm({
      id: item.id,
      title: item.title || "",
      brand: item.brand || "",
      price: String(Number(item.price) || 0),
      stock: String(Number(item.stock ?? 0)),
    });
  };

  const handleSaveProductEdit = (e) => {
    e.preventDefault();
    if (!editingProductId) return;

    const currentItem = managedProducts.find((p) => p.id === editingProductId);
    const nextTitle = normalizeSpaces(editProductForm.title);
    const nextBrand = normalizeSpaces(editProductForm.brand);
    const nextPrice = Number(editProductForm.price);
    const nextStock = Number(editProductForm.stock);

    if (
      nextTitle.length < 2 ||
      Number.isNaN(nextPrice) ||
      nextPrice < 0 ||
      Number.isNaN(nextStock) ||
      nextStock < 0
    ) {
      dispatch(
        pushToast({
          message: "Please enter a valid product title, price, and stock.",
          type: "warning",
        })
      );
      return;
    }

    if (
      currentItem &&
      nextTitle === (currentItem.title || "").trim() &&
      nextBrand === (currentItem.brand || "").trim() &&
      nextPrice === Number(currentItem.price || 0) &&
      nextStock === Number(currentItem.stock ?? 0)
    ) {
      dispatch(
        pushToast({
          message: "No changes made to product details.",
          type: "info",
        })
      );
      return;
    }

    dispatch(
      updateProduct({
        id: editingProductId,
        title: nextTitle,
        brand: nextBrand,
        price: nextPrice,
        stock: Math.floor(nextStock),
      })
    );
    setEditingProductId(null);
    dispatch(
      pushToast({
        message: `Updated "${nextTitle}".`,
        type: "success",
      })
    );
  };

  const handleConfirmDeleteProduct = () => {
    if (!pendingProductDelete) return;
    const target = pendingProductDelete;
    dispatch(deleteProduct(target.id));
    if (editingProductId === target.id) {
      setEditingProductId(null);
    }
    setPendingProductDelete(null);
    dispatch(
      pushToast({
        message: `Deleted "${target.title}" from admin catalog.`,
        type: "info",
      })
    );
  };

  const handleAddCouponSubmit = (e) => {
    e.preventDefault();
    setNewCouponTouched({
      code: true,
      discountPercent: true,
      minOrder: true,
    });

    const errors = validateCouponFields(newCouponForm, coupons);
    setNewCouponErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      setPopup({
        type: "error",
        title: "Coupon Validation Failed",
        message: `${firstError} (${Object.keys(errors).length} field${Object.keys(errors).length > 1 ? "s" : ""
          } need attention.)`,
      });
      return;
    }

    const discountPercent = Number(newCouponForm.discountPercent);
    const minOrder = Number(newCouponForm.minOrder);
    const cleanCode = String(newCouponForm.code || "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");

    dispatch(
      addCoupon({
        code: cleanCode,
        discountPercent,
        minOrder,
        description: `${discountPercent}% off demo order (min ${formatCurrency(
          minOrder
        )})`,
        active: true,
      })
    );

    setDeletedCouponCodes((prev) => {
      const next = prev.filter((code) => code !== cleanCode);
      try {
        localStorage.setItem("oma_deleted_coupons_v1", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    setCouponOverrides((prev) => {
      const next = {
        ...prev,
        [cleanCode]: { discountPercent, minOrder },
      };
      try {
        localStorage.setItem("oma_coupon_overrides_v1", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    setNewCouponForm({
      code: "",
      discountPercent: "",
      minOrder: "",
    });
    setNewCouponTouched({});
    setNewCouponErrors({});

    dispatch(
      pushToast({
        message: `Added promo coupon "${cleanCode}".`,
        type: "success",
      })
    );
    setPopup({
      type: "success",
      title: "Coupon Added",
      message: `Promo coupon "${cleanCode}" (${formatCouponDiscount(
        discountPercent
      )}) is now active.`,
    });
  };

  const handleStartEditCoupon = (cpn) => {
    setEditingCouponId(cpn.id);
    const snapshot = {
      id: cpn.id,
      code: cpn.code || "",
      discountPercent: String(Number(cpn.discountPercent ?? 0)),
      minOrder: String(Number(cpn.minOrder ?? 0)),
    };
    setEditingOriginalCoupon(snapshot);
    setEditCouponForm(snapshot);
    setEditCouponTouched({});
    setEditCouponErrors({});
  };

  const handleSaveCouponEdit = (e) => {
    e.preventDefault();
    if (!editingCouponId) return;

    setEditCouponTouched({
      code: true,
      discountPercent: true,
      minOrder: true,
    });

    const errors = validateCouponFields(editCouponForm, coupons, editingCouponId);
    setEditCouponErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      setPopup({
        type: "error",
        title: "Invalid Coupon Details",
        message: `${firstError} (${Object.keys(errors).length} field${Object.keys(errors).length > 1 ? "s" : ""
          } need attention.)`,
      });
      return;
    }

    const updatedFields = {
      code: String(editCouponForm.code || "")
        .trim()
        .toUpperCase()
        .replace(/\s+/g, ""),
      discountPercent: Number(editCouponForm.discountPercent),
      minOrder: Number(editCouponForm.minOrder),
    };

    const orig = editingOriginalCoupon || {};
    const oldCode = String(orig.code || "")
      .trim()
      .toUpperCase();

    const hasNoChanges =
      updatedFields.code === oldCode &&
      updatedFields.discountPercent === Number(orig.discountPercent ?? 0) &&
      updatedFields.minOrder === Number(orig.minOrder ?? 0);

    if (hasNoChanges) {
      setPopup({
        type: "info",
        title: "No Changes Made",
        message: "No changes were made to this coupon.",
      });
      return;
    }

    dispatch(
      updateCoupon({
        oldCode,
        code: updatedFields.code,
        discountPercent: updatedFields.discountPercent,
        minOrder: updatedFields.minOrder,
        description: `${updatedFields.discountPercent
          }% off demo order (min ${formatCurrency(updatedFields.minOrder)})`,
        active: true,
      })
    );

    setCouponOverrides((prev) => {
      const next = { ...prev };
      if (oldCode && oldCode !== updatedFields.code) {
        delete next[oldCode];
      }
      next[updatedFields.code] = {
        discountPercent: updatedFields.discountPercent,
        minOrder: updatedFields.minOrder,
      };
      try {
        localStorage.setItem("oma_coupon_overrides_v1", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    setDeletedCouponCodes((prev) => {
      let next = prev.filter((code) => code !== updatedFields.code);
      if (oldCode && oldCode !== updatedFields.code && !next.includes(oldCode)) {
        next = [...next, oldCode];
      }
      try {
        localStorage.setItem("oma_deleted_coupons_v1", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    setEditingCouponId(null);
    setEditingOriginalCoupon(null);
    setEditCouponTouched({});
    setEditCouponErrors({});

    dispatch(
      pushToast({
        message: `Updated coupon "${updatedFields.code}".`,
        type: "success",
      })
    );
    setPopup({
      type: "success",
      title: "Coupon Updated",
      message: `Promo coupon "${updatedFields.code}" has been updated.`,
    });
  };

  const handleConfirmDeleteCoupon = () => {
    if (!pendingCouponDelete) return;
    const target = pendingCouponDelete;
    const targetCode = String(target.code || "")
      .trim()
      .toUpperCase();

    dispatch(deleteCoupon(targetCode));

    setDeletedCouponCodes((prev) => {
      const next = prev.includes(targetCode) ? prev : [...prev, targetCode];
      try {
        localStorage.setItem("oma_deleted_coupons_v1", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    if (editingCouponId === target.id) {
      setEditingCouponId(null);
      setEditingOriginalCoupon(null);
    }
    setPendingCouponDelete(null);

    dispatch(
      pushToast({
        message: `Deleted coupon "${targetCode}".`,
        type: "info",
      })
    );
    setPopup({
      type: "success",
      title: "Coupon Deleted",
      message: `Promo coupon "${targetCode}" has been removed.`,
    });
  };

  const handleUpdateOrderStatus = (orderId, nextStatus) => {
    setOrderStatusOverrides((prev) => ({ ...prev, [orderId]: nextStatus }));
    if (typeof orderSliceModule.updateOrderStatus === "function") {
      dispatch(
        orderSliceModule.updateOrderStatus({ orderId, status: nextStatus })
      );
    }
    dispatch(
      pushToast({
        message: `Order ${orderId} updated to "${nextStatus}".`,
        type: "success",
      })
    );
  };

  const handleCancelStoreSettings = () => {
    setIsEditingStoreSettings(false);
    setStoreSettingsErrors({});
    setStoreSettingsTouched({
      storeName: false,
      lowStockThreshold: false,
    });
    setStoreConfig((prev) => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("oma_store_settings_v1") || "null"
        );
        return {
          ...prev,
          storeName: saved?.storeName || prev.storeName,
          supportEmail: saved?.supportEmail || prev.supportEmail,
          lowStockThreshold: Number(
            saved?.lowStockThreshold ?? prev.lowStockThreshold
          ),
        };
      } catch {
        return prev;
      }
    });
  };

  const handleSaveStoreSettings = (e) => {
    e.preventDefault();
    setStoreSettingsTouched({
      storeName: true,
      lowStockThreshold: true,
    });

    const errors = validateStoreSettingsForm(storeConfig);
    setStoreSettingsErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      setPopup({
        type: "error",
        title: "Store Settings Validation Failed",
        message: `${firstError} (${Object.keys(errors).length} field${Object.keys(errors).length > 1 ? "s" : ""
          } need attention.)`,
      });
      return;
    }

    const cleanedStoreName = normalizeSpaces(storeConfig.storeName);
    const thresholdNum = Number(storeConfig.lowStockThreshold);

    let previousConfig = storeConfig;
    try {
      const saved = JSON.parse(
        localStorage.getItem("oma_store_settings_v1") || "null"
      );
      if (saved) {
        previousConfig = { ...storeConfig, ...saved };
      }
    } catch {
      // Ignore storage errors
    }

    const hasChanges =
      normalizeSpaces(previousConfig.storeName) !== cleanedStoreName ||
      Number(previousConfig.lowStockThreshold) !== thresholdNum;

    setIsEditingStoreSettings(false);
    setStoreSettingsErrors({});

    if (!hasChanges) {
      setPopup({
        type: "info",
        title: "No Changes Made",
        message: "No changes made to store settings.",
      });
      return;
    }

    const updatedConfig = {
      ...storeConfig,
      storeName: cleanedStoreName,
      lowStockThreshold: thresholdNum,
    };

    setStoreConfig(updatedConfig);

    try {
      localStorage.setItem(
        "oma_store_settings_v1",
        JSON.stringify(updatedConfig)
      );
      window.dispatchEvent(
        new CustomEvent("storefront-settings-updated", {
          detail: updatedConfig,
        })
      );
    } catch {
      // Ignore storage errors in restricted environments
    }

    dispatch(
      pushToast({
        message: "Saved demo store settings.",
        type: "success",
      })
    );
    setPopup({
      type: "success",
      title: "Store Settings Saved",
      message: `"${cleanedStoreName}" settings (low-stock threshold: ${thresholdNum}) have been saved.`,
    });
  };

  const sidebarNav = (
    <div className="space-y-5">
      <div className="pb-4 border-b border-slate-100 dark:border-slate-800 space-y-1">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
          Admin Workspace (Demo)
        </p>
        <p className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
          Demo Admin
        </p>
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
          Catalog & Order Manager (Demo)
        </p>
      </div>

      <nav aria-label="Admin Dashboard Navigation" className="space-y-1">
        {ADMIN_TABS.map((tab) => {
          const IconComponent = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${active
                ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md shadow-blue-600/25 -translate-y-0.5"
                : "text-slate-700 hover:bg-slate-100 hover:translate-x-0.5 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
            >
              <IconComponent className="w-4 h-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="rounded-xl bg-white dark:bg-slate-800/70 px-3 py-2.5 flex items-center gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>LocalStorage demo active</span>
        </div>
      </div>
    </div>
  );

  return (
    <DashboardLayout sidebar={sidebarNav}>
      <style>{`
        @keyframes adminGradientDrift {
          0% {
            transform: scale(1.04) translate3d(-1.5%, -1%, 0);
          }
          50% {
            transform: scale(1.1) translate3d(1.5%, 1%, 0);
          }
          100% {
            transform: scale(1.06) translate3d(1%, -1.5%, 0);
          }
        }
        .admin-gradient-drift {
          animation: adminGradientDrift 16s ease-in-out infinite alternate;
          will-change: transform;
        }
      `}</style>

      {/* Top Gradient Showcase Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-indigo-700 to-cyan-600 text-white p-6 sm:p-8 shadow-xl shadow-blue-700/20 border border-blue-400/35 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-700/30 transition-all duration-300">
        <div
          aria-hidden="true"
          className="admin-gradient-drift pointer-events-none absolute -inset-6 bg-[radial-gradient(circle_at_18%_22%,rgba(255,255,255,0.22),transparent_45%),radial-gradient(circle_at_85%_78%,rgba(34,211,238,0.38),transparent_50%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-blue-900/35 via-transparent to-cyan-800/30"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 hover:border-white/60 text-white text-[11px] font-bold uppercase tracking-[0.14em] backdrop-blur-xs shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-950/30 transition-all duration-200 cursor-default">
              <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
              <span>Admin Workspace · Demo </span>
            </span>

            <h1 className="w-fit text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-xs hover:-translate-y-0.5 hover:drop-shadow-[0_10px_18px_rgba(15,23,42,0.28)] transition-all duration-200 cursor-default">
              Admin Dashboard{" "}
              <span className="text-cyan-200">Overview</span>
            </h1>

            <p className="text-xs sm:text-sm text-blue-50/95 max-w-2xl leading-relaxed">
              Simulated storefront metrics, low-stock alerts, and recent orders
              persisted in localStorage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={handleSyncCatalog}
              className="btn-3d inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-blue-50 text-blue-800 text-xs sm:text-sm font-extrabold shadow-lg shadow-blue-950/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-950/35 transition-all duration-200 cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`}
              />
              <span>Sync API Catalog</span>
            </button>

            <Link
              to="/products"
              state={{ fromAdmin: true }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs sm:text-sm font-bold backdrop-blur-xs hover:-translate-y-0.5 transition-all duration-200"
            >
              <span>Storefront</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="group/kpi card-3d min-h-[136px] rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 p-5 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Demo Revenue
                </p>
                <p className="text-3xl font-black text-slate-900 dark:text-white mt-1.5 tabular-nums">
                  {formatCurrency(demoRevenue)}
                </p>
              </div>
              <span className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/70 group-hover/kpi:bg-blue-600 text-blue-600 dark:text-cyan-400 group-hover/kpi:text-white flex items-center justify-center shrink-0 group-hover/kpi:scale-110 transition-all duration-200 shadow-2xs">
                <DollarSign className="w-5 h-5" />
              </span>
            </div>

            <div className="group/kpi card-3d min-h-[136px] rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 p-5 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Total Orders
                </p>
                <p className="text-3xl font-black text-slate-900 dark:text-white mt-1.5 tabular-nums">
                  {normalizedOrders.length}
                </p>
              </div>
              <span className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 group-hover/kpi:bg-indigo-600 text-indigo-600 dark:text-indigo-300 group-hover/kpi:text-white flex items-center justify-center shrink-0 group-hover/kpi:scale-110 transition-all duration-200 shadow-2xs">
                <ShoppingBag className="w-5 h-5" />
              </span>
            </div>

            <div className="group/kpi card-3d min-h-[136px] rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 p-5 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Demo Customers
                </p>
                <p className="text-3xl font-black text-slate-900 dark:text-white mt-1.5 tabular-nums">
                  {demoCustomers.length}
                </p>
              </div>
              <span className="w-11 h-11 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 group-hover/kpi:bg-cyan-600 text-cyan-700 dark:text-cyan-300 group-hover/kpi:text-white flex items-center justify-center shrink-0 group-hover/kpi:scale-110 transition-all duration-200 shadow-2xs">
                <Users className="w-5 h-5" />
              </span>
            </div>

            <div className="group/kpi card-3d min-h-[136px] rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 p-5 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Catalog Products
                </p>
                <p className="text-3xl font-black text-slate-900 dark:text-white mt-1.5 tabular-nums">
                  {managedProducts.length}
                </p>
              </div>
              <span className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/70 group-hover/kpi:bg-blue-600 text-blue-600 dark:text-cyan-400 group-hover/kpi:text-white flex items-center justify-center shrink-0 group-hover/kpi:scale-110 transition-all duration-200 shadow-2xs">
                <Package className="w-5 h-5" />
              </span>
            </div>
          </div>

          <div className="card-3d rounded-3xl border-2 border-amber-200/90 dark:border-amber-800/60 hover:border-amber-400 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-200">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-amber-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </span>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  Low-Stock Inventory Alerts ({lowStockItems.length})
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("inventory")}
                className="px-3.5 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800/70 hover:border-blue-600 dark:hover:border-cyan-400 bg-white hover:bg-blue-600 hover:text-white dark:bg-slate-900 dark:hover:bg-cyan-500 dark:hover:text-slate-950 text-xs font-bold text-blue-600 dark:text-cyan-400 shadow-xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/20 transition-all duration-200 cursor-pointer"
              >
                Manage Inventory →
              </button>
            </div>

            {lowStockItems.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All catalog items are currently above the low-stock threshold.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {lowStockItems.map((item) => (
                  <div
                    key={item.id}
                    className="group/alert rounded-2xl border border-amber-300/80 dark:border-amber-700/60 hover:border-amber-500 bg-white dark:bg-amber-950/30 px-4 py-3 flex items-center justify-between gap-3 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
                  >
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white hover:bg-amber-100 dark:bg-slate-900 dark:hover:bg-amber-900/60 border border-amber-200 hover:border-amber-400 dark:border-amber-800 text-[11px] font-extrabold text-amber-700 dark:text-amber-300 shrink-0 tabular-nums shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-amber-500/20 transition-all duration-200 cursor-default">
                      {Number(item.stock ?? 0)} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Product Management Tab */}
      {activeTab === "products" && (
        <div className="rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-5 shadow-md hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between sm:flex-nowrap gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Product Management ({managedProducts.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Add new products, edit product details, or delete items from the demo
                catalog.
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setNewProductErrors({});
                  setNewProductTouched({});
                  setIsCategoryMenuOpen(false);
                  setIsAddingProduct((prev) => !prev);
                }}
                className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 dark:border-blue-800/70 hover:border-blue-500 bg-white hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-blue-900/70 text-blue-700 dark:text-cyan-300 text-xs font-bold whitespace-nowrap shrink-0 shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>{isAddingProduct ? "Close Form" : "Add New Product"}</span>
              </button>

              <Link
                to="/products"
                state={{ fromAdmin: true }}
                className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-500/40 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold whitespace-nowrap shrink-0 shadow-sm shadow-blue-600/20 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/30 transition-all duration-200"
              >
                <span>View Storefront Catalog</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>
          </div>

          {isAddingProduct && (
            <form
              onSubmit={handleCreateProduct}
              noValidate
              className="relative z-30 rounded-3xl border-2 border-blue-200/90 dark:border-blue-800/70 hover:border-blue-500/80 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 shadow-md hover:shadow-xl hover:shadow-blue-600/10 transition-all duration-200"
            >
              <div className="flex items-center justify-between pb-3 border-b border-blue-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-700 dark:text-cyan-300 flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Add New Catalog Product
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsCategoryMenuOpen(false);
                    setIsAddingProduct(false);
                  }}
                  aria-label="Close add product form"
                  className="w-8 h-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-500 flex items-center justify-center shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="new-prod-title"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Product Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="new-prod-title"
                    type="text"
                    value={newProductForm.title}
                    placeholder="Enter product title"
                    aria-invalid={Boolean(
                      newProductTouched.title && newProductErrors.title
                    )}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewProductForm((p) => ({ ...p, title: val }));
                      if (newProductTouched.title) {
                        setNewProductErrors(
                          validateNewProductForm(
                            { ...newProductForm, title: val },
                            existingCategoryNames
                          )
                        );
                      }
                    }}
                    onBlur={() => {
                      setNewProductTouched((t) => ({ ...t, title: true }));
                      setNewProductErrors(
                        validateNewProductForm(
                          newProductForm,
                          existingCategoryNames
                        )
                      );
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 transition-all duration-200 ${newProductTouched.title && newProductErrors.title
                      ? "border-rose-500 hover:border-rose-500 focus:ring-rose-500"
                      : "border-slate-300 dark:border-slate-700 hover:border-blue-500 focus:ring-blue-500"
                      }`}
                  />
                  {newProductTouched.title && newProductErrors.title && (
                    <p
                      role="alert"
                      className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{newProductErrors.title}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-prod-brand"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Brand <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="new-prod-brand"
                    type="text"
                    value={newProductForm.brand}
                    placeholder="Enter brand name"
                    aria-invalid={Boolean(
                      newProductTouched.brand && newProductErrors.brand
                    )}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewProductForm((p) => ({ ...p, brand: val }));
                      if (newProductTouched.brand) {
                        setNewProductErrors(
                          validateNewProductForm(
                            { ...newProductForm, brand: val },
                            existingCategoryNames
                          )
                        );
                      }
                    }}
                    onBlur={() => {
                      setNewProductTouched((t) => ({ ...t, brand: true }));
                      setNewProductErrors(
                        validateNewProductForm(
                          newProductForm,
                          existingCategoryNames
                        )
                      );
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 transition-all duration-200 ${newProductTouched.brand && newProductErrors.brand
                      ? "border-rose-500 hover:border-rose-500 focus:ring-rose-500"
                      : "border-slate-300 dark:border-slate-700 hover:border-blue-500 focus:ring-blue-500"
                      }`}
                  />
                  {newProductTouched.brand && newProductErrors.brand && (
                    <p
                      role="alert"
                      className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{newProductErrors.brand}</span>
                    </p>
                  )}
                </div>

                <div
                  ref={categoryDropdownRef}
                  className={`relative space-y-1.5 ${isCategoryMenuOpen ? "z-50" : "z-20"
                    }`}
                >
                  <label
                    id="new-prod-category-label"
                    htmlFor="new-prod-category-trigger"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Category <span className="text-rose-500">*</span>
                  </label>

                  <button
                    id="new-prod-category-trigger"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={isCategoryMenuOpen}
                    aria-invalid={Boolean(
                      newProductTouched.category && newProductErrors.category
                    )}
                    aria-labelledby="new-prod-category-label new-prod-category-trigger"
                    onClick={() => setIsCategoryMenuOpen((open) => !open)}
                    onBlur={() => {
                      if (!isCategoryMenuOpen) {
                        setNewProductTouched((t) => ({
                          ...t,
                          category: true,
                        }));
                        setNewProductErrors(
                          validateNewProductForm(
                            newProductForm,
                            existingCategoryNames
                          )
                        );
                      }
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2.5 shadow-2xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/15 focus:outline-none focus:ring-2 transition-all duration-200 cursor-pointer ${isCategoryMenuOpen
                      ? "border-blue-600 ring-2 ring-blue-500/25 shadow-lg shadow-blue-600/15"
                      : newProductTouched.category && newProductErrors.category
                        ? "border-rose-500 hover:border-rose-500 focus:ring-rose-500"
                        : "border-slate-300 dark:border-slate-700 hover:border-blue-500 focus:ring-blue-500"
                      }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                        <Layers className="w-3.5 h-3.5" />
                      </span>
                      <span
                        className={`truncate ${newProductForm.category
                          ? "text-slate-900 dark:text-white"
                          : "text-slate-400 dark:text-slate-400 font-normal"
                          }`}
                      >
                        {newProductForm.category || "Select a category"}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${isCategoryMenuOpen ? "rotate-180 text-blue-600" : ""
                        }`}
                    />
                  </button>

                  {isCategoryMenuOpen && (
                    <div
                      role="listbox"
                      aria-labelledby="new-prod-category-label"
                      className="absolute left-0 right-0 z-50 mt-2 rounded-2xl border-2 border-blue-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shadow-2xl shadow-blue-950/25 space-y-1 max-h-60 overflow-y-auto"
                    >
                      {existingCategoryNames.map((catName) => {
                        const isSelected = newProductForm.category === catName;
                        return (
                          <button
                            key={catName}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              const nextForm = {
                                ...newProductForm,
                                category: catName,
                              };
                              setNewProductForm(nextForm);
                              setNewProductTouched((t) => ({
                                ...t,
                                category: true,
                              }));
                              setNewProductErrors(
                                validateNewProductForm(
                                  nextForm,
                                  existingCategoryNames
                                )
                              );
                              setIsCategoryMenuOpen(false);
                            }}
                            className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-2.5 transition-all duration-200 cursor-pointer ${isSelected
                              ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md shadow-blue-600/20"
                              : "text-slate-800 dark:text-slate-200 hover:bg-blue-50/90 dark:hover:bg-slate-800 hover:-translate-y-0.5 hover:shadow-sm"
                              }`}
                          >
                            <span className="text-xs font-extrabold truncate">
                              {catName}
                            </span>
                            {isSelected && (
                              <Check className="w-4 h-4 shrink-0 text-white" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {newProductTouched.category && newProductErrors.category && (
                    <p
                      role="alert"
                      className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{newProductErrors.category}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-prod-price"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Price ($) <span className="text-rose-500">*</span>
                  </label>
                  <div
                    className={`flex items-center rounded-xl border bg-white dark:bg-slate-800 shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus-within:ring-2 transition-all duration-200 ${newProductTouched.price && newProductErrors.price
                      ? "border-rose-500 hover:border-rose-500 focus-within:ring-rose-500"
                      : "border-slate-300 dark:border-slate-700 hover:border-blue-500 focus-within:ring-blue-500"
                      }`}
                  >
                    <span className="pl-3.5 pr-2 text-xs sm:text-sm font-extrabold text-blue-700 dark:text-cyan-300 select-none">
                      $
                    </span>
                    <input
                      id="new-prod-price"
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={newProductForm.price}
                      placeholder="Enter price"
                      aria-invalid={Boolean(
                        newProductTouched.price && newProductErrors.price
                      )}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewProductForm((p) => ({ ...p, price: val }));
                        if (newProductTouched.price) {
                          setNewProductErrors(
                            validateNewProductForm(
                              { ...newProductForm, price: val },
                              existingCategoryNames
                            )
                          );
                        }
                      }}
                      onBlur={() => {
                        setNewProductTouched((t) => ({ ...t, price: true }));
                        setNewProductErrors(
                          validateNewProductForm(
                            newProductForm,
                            existingCategoryNames
                          )
                        );
                      }}
                      className="w-full pr-3.5 py-2.5 bg-transparent text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  {newProductTouched.price && newProductErrors.price && (
                    <p
                      role="alert"
                      className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{newProductErrors.price}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-prod-stock"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Stock Quantity <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="new-prod-stock"
                    type="number"
                    min="0"
                    step="1"
                    value={newProductForm.stock}
                    placeholder="Enter stock quantity"
                    aria-invalid={Boolean(
                      newProductTouched.stock && newProductErrors.stock
                    )}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewProductForm((p) => ({ ...p, stock: val }));
                      if (newProductTouched.stock) {
                        setNewProductErrors(
                          validateNewProductForm(
                            { ...newProductForm, stock: val },
                            existingCategoryNames
                          )
                        );
                      }
                    }}
                    onBlur={() => {
                      setNewProductTouched((t) => ({ ...t, stock: true }));
                      setNewProductErrors(
                        validateNewProductForm(
                          newProductForm,
                          existingCategoryNames
                        )
                      );
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 transition-all duration-200 ${newProductTouched.stock && newProductErrors.stock
                      ? "border-rose-500 hover:border-rose-500 focus:ring-rose-500"
                      : "border-slate-300 dark:border-slate-700 hover:border-blue-500 focus:ring-blue-500"
                      }`}
                  />
                  {newProductTouched.stock && newProductErrors.stock && (
                    <p
                      role="alert"
                      className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{newProductErrors.stock}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-prod-thumb"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Thumbnail Image (Optional)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="new-prod-thumb"
                      type="text"
                      value={
                        newProductForm.uploadedFileName
                          ? newProductForm.uploadedFileName
                          : newProductForm.thumbnail
                      }
                      onChange={(e) =>
                        setNewProductForm((p) => ({
                          ...p,
                          thumbnail: e.target.value,
                          uploadedFileName: "",
                        }))
                      }
                      placeholder="Enter image URL or pick file"
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-blue-500 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                    />
                    <label
                      htmlFor="new-prod-thumb-file"
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-blue-200 dark:border-blue-800/70 hover:border-blue-500 bg-white hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-blue-900/70 text-blue-700 dark:text-cyan-300 text-xs font-bold shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Browse</span>
                    </label>
                    <input
                      id="new-prod-thumb-file"
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailFileChange}
                      className="sr-only"
                    />
                  </div>
                </div>
              </div>

              {newProductForm.thumbnail && (
                <div className="flex items-center gap-3 pt-1">
                  <img
                    src={newProductForm.thumbnail}
                    alt="Selected product thumbnail preview"
                    className="w-12 h-12 rounded-xl object-contain border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 shadow-2xs"
                  />
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
                    {newProductForm.uploadedFileName || "Custom image selected"}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-blue-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsCategoryMenuOpen(false);
                    setIsAddingProduct(false);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-slate-400 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-sm hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Product</span>
                </button>
              </div>
            </form>
          )}

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {managedProducts.map((item) => {
              const stockVal = Number(item.stock ?? 0);
              const isLow = stockVal <= lowStockThresholdNum;
              const isEditingThis = editingProductId === item.id;

              return (
                <div
                  key={item.id}
                  className="group/prod rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800/80 p-4 space-y-3.5 shadow-xs hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200"
                >
                  {isEditingThis ? (
                    <form onSubmit={handleSaveProductEdit} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                          Edit Product
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label
                            htmlFor={`prod-title-${item.id}`}
                            className="block text-[11px] font-bold mb-1"
                          >
                            Product Title
                          </label>
                          <input
                            id={`prod-title-${item.id}`}
                            type="text"
                            value={editProductForm.title}
                            onChange={(e) =>
                              setEditProductForm((p) => ({
                                ...p,
                                title: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`prod-brand-${item.id}`}
                            className="block text-[11px] font-bold mb-1"
                          >
                            Brand
                          </label>
                          <input
                            id={`prod-brand-${item.id}`}
                            type="text"
                            value={editProductForm.brand}
                            onChange={(e) =>
                              setEditProductForm((p) => ({
                                ...p,
                                brand: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`prod-price-${item.id}`}
                            className="block text-[11px] font-bold mb-1"
                          >
                            Price ($)
                          </label>
                          <input
                            id={`prod-price-${item.id}`}
                            type="number"
                            step="0.01"
                            min="0"
                            value={editProductForm.price}
                            onChange={(e) =>
                              setEditProductForm((p) => ({
                                ...p,
                                price: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`prod-stock-${item.id}`}
                            className="block text-[11px] font-bold mb-1"
                          >
                            Stock
                          </label>
                          <input
                            id={`prod-stock-${item.id}`}
                            type="number"
                            min="0"
                            value={editProductForm.stock}
                            onChange={(e) =>
                              setEditProductForm((p) => ({
                                ...p,
                                stock: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingProductId(null)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                        <button
                          type="submit"
                          className="btn-3d inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-sm hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-13 h-13 rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 p-1.5 flex items-center justify-center shrink-0 shadow-2xs group-hover/prod:scale-105 group-hover/prod:shadow-md transition-all duration-200">
                            <img
                              src={item.thumbnail}
                              alt={item.title}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                              {item.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="font-semibold text-slate-500 dark:text-slate-400">
                                {item.brand || "Accessory"}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full font-bold tabular-nums ${isLow
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                                  : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                  }`}
                              >
                                Stock: {stockVal}
                              </span>
                            </div>
                          </div>
                        </div>

                        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800/60 text-xs sm:text-sm font-extrabold text-blue-700 dark:text-cyan-300 tabular-nums shrink-0">
                          {formatCurrency(item.price)}
                        </span>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => handleStartEditProduct(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingProductDelete(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800/70 hover:border-rose-400 bg-white dark:bg-slate-800 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Management Tab */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs p-5 sm:p-6 shadow-md">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Order Management ({normalizedOrders.length})
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Update simulated fulfillment stages across customer orders.
            </p>
          </div>

          {normalizedOrders.map((order) => (
            <div
              key={order.id}
              className="relative rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-white dark:bg-blue-950/70 border border-blue-200/80 dark:border-blue-800/70 text-blue-700 dark:text-cyan-300 text-xs font-extrabold">
                      {order.id}
                    </span>
                    <p className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                      {order.customerName || "Demo Customer"}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDate(order.createdAt)} · Total:{" "}
                    <strong className="text-blue-700 dark:text-cyan-300 tabular-nums">
                      {formatCurrency(order.total)}
                    </strong>
                  </p>
                </div>

                <OrderStatusDropdown
                  orderId={order.id}
                  status={order.status}
                  onSelectStatus={(nextStatus) =>
                    handleUpdateOrderStatus(order.id, nextStatus)
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Customers Tab */}
      {activeTab === "customers" && (
        <div className="card-3d rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-5 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Demo Customers ({demoCustomers.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Inspect active demo customer profiles and simulated storefront
                activity.
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-blue-50 dark:bg-blue-950/70 dark:hover:bg-blue-900/70 border border-blue-200/80 hover:border-blue-400 dark:border-blue-800/70 dark:hover:border-cyan-400 text-xs font-bold text-blue-700 dark:text-cyan-300 shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-blue-600/15 transition-all duration-200 cursor-default">
              <Users className="w-3.5 h-3.5" />
              <span>{demoCustomers.length} Demo Accounts</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {demoCustomers.map((cust) => {
              const initial =
                String(cust.name || "U")
                  .trim()
                  .charAt(0)
                  .toUpperCase() || "U";
              return (
                <div
                  key={cust.id}
                  className="group/cust rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800/80 p-5 space-y-4 shadow-xs hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white font-extrabold text-base flex items-center justify-center shrink-0 shadow-md shadow-blue-600/25">
                        {initial}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                          {cust.name}
                        </p>
                        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                          <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 shrink-0" />
                          <span className="truncate">{cust.email}</span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold shrink-0 ${cust.active
                        ? "bg-emerald-50 border-emerald-200/80 text-emerald-700 dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-300"
                        : "bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                        }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{cust.active ? "Active" : "Inactive"}</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <span className="px-3 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                      Orders:{" "}
                      <strong className="text-blue-700 dark:text-cyan-300">
                        {cust.ordersCount}
                      </strong>
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                      Addresses:{" "}
                      <strong className="text-blue-700 dark:text-cyan-300">
                        {cust.addressesCount}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Categories Tab */}
      {activeTab === "categories" && (
        <div className="card-3d rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-5 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Categories ({categoriesSummary.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Add new categories, rename existing ones, or remove unused
                categories.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setNewCategoryError("");
                setNewCategoryTouched(false);
                setIsAddingCategory((prev) => !prev);
              }}
              className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-blue-500/40 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-sm shadow-blue-600/20 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/30 transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAddingCategory ? "Close Form" : "Add Category"}</span>
            </button>
          </div>

          {isAddingCategory && (
            <form
              onSubmit={handleAddCategorySubmit}
              noValidate
              className="rounded-2xl border-2 border-blue-200/90 dark:border-blue-800/70 bg-white dark:bg-blue-950/25 p-4 sm:p-5 space-y-3.5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Add New Category
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddingCategory(false)}
                  aria-label="Close add category form"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-3">
                <div className="flex-1 space-y-1.5">
                  <label
                    htmlFor="new-category-name"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Category Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="new-category-name"
                    type="text"
                    value={newCategoryName}
                    placeholder="Enter category name"
                    aria-invalid={Boolean(
                      newCategoryTouched && newCategoryError
                    )}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewCategoryName(val);
                      if (newCategoryTouched) {
                        setNewCategoryError(
                          validateCategoryName(val, existingCategoryNames)
                        );
                      }
                    }}
                    onBlur={() => {
                      setNewCategoryTouched(true);
                      setNewCategoryError(
                        validateCategoryName(
                          newCategoryName,
                          existingCategoryNames
                        )
                      );
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 transition-all duration-200 ${newCategoryTouched && newCategoryError
                      ? "border-rose-500 hover:border-rose-500 focus:ring-rose-500"
                      : "border-slate-300 dark:border-slate-700 hover:border-blue-500 focus:ring-blue-500"
                      }`}
                  />
                  {newCategoryTouched && newCategoryError && (
                    <p
                      role="alert"
                      className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{newCategoryError}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 sm:pt-6">
                  <button
                    type="button"
                    onClick={() => setIsAddingCategory(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-sm hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Save Category</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoriesSummary.map((cat) => {
              const isEditingThis = editingCategoryOriginalName === cat.name;

              return (
                <div
                  key={cat.name}
                  className="group/cat rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800/80 p-4 sm:p-5 space-y-3.5 shadow-xs hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200"
                >
                  {isEditingThis ? (
                    <form
                      onSubmit={handleSaveCategoryEdit}
                      noValidate
                      className="space-y-2.5"
                    >
                      <label
                        htmlFor={`edit-cat-${cat.name}`}
                        className="block text-[11px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-cyan-400"
                      >
                        Edit Category
                      </label>
                      <input
                        id={`edit-cat-${cat.name}`}
                        type="text"
                        value={editCategoryName}
                        placeholder="Enter category name"
                        aria-invalid={Boolean(
                          editCategoryTouched && editCategoryError
                        )}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditCategoryName(val);
                          if (editCategoryTouched) {
                            setEditCategoryError(
                              validateCategoryName(
                                val,
                                existingCategoryNames,
                                cat.name
                              )
                            );
                          }
                        }}
                        onBlur={() => {
                          setEditCategoryTouched(true);
                          setEditCategoryError(
                            validateCategoryName(
                              editCategoryName,
                              existingCategoryNames,
                              cat.name
                            )
                          );
                        }}
                        className={`w-full px-3 py-2 rounded-xl border bg-white dark:bg-slate-800 text-xs font-semibold focus:outline-none focus:ring-2 ${editCategoryTouched && editCategoryError
                          ? "border-rose-500 focus:ring-rose-500"
                          : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                          }`}
                      />
                      {editCategoryTouched && editCategoryError && (
                        <p
                          role="alert"
                          className="flex items-start gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{editCategoryError}</span>
                        </p>
                      )}
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCategoryOriginalName(null);
                            setEditCategoryError("");
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                        <button
                          type="submit"
                          className="btn-3d inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-sm hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                            {cat.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {cat.count} products · {cat.totalStock} total units
                          </p>
                        </div>
                        <span className="w-8 h-8 rounded-xl bg-white dark:bg-blue-950/70 border border-blue-100 dark:border-blue-800/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0 group-hover/cat:scale-105 transition-transform duration-200">
                          <Layers className="w-4 h-4" />
                        </span>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => handleStartEditCategory(cat)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingCategoryDelete(cat)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800/70 hover:border-rose-400 bg-white dark:bg-slate-800 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Inventory Tab */}
      {activeTab === "inventory" && (
        <div className="card-3d rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-5 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Inventory Stock Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Monitor live unit counts and low-stock items across your catalog.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/70 border border-emerald-200/80 hover:border-emerald-400 dark:border-emerald-800/70 font-bold text-emerald-700 dark:text-emerald-300 tabular-nums shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-default">
                Healthy: <strong>{healthyStockCount}</strong>
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 dark:bg-amber-950/60 dark:hover:bg-amber-900/70 border border-amber-200/80 hover:border-amber-400 dark:border-amber-800/70 font-bold text-amber-700 dark:text-amber-300 tabular-nums shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-default">
                Low Stock: <strong>{lowStockItems.length}</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {managedProducts.map((item) => {
              const stockVal = Number(item.stock ?? 0);
              const isLow = stockVal <= lowStockThresholdNum;
              const barPercent = Math.min(
                100,
                Math.max(8, Math.round((stockVal / 80) * 100))
              );

              return (
                <div
                  key={item.id}
                  className="group/inv rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 hover:bg-blue-50/80 dark:hover:bg-slate-800/90 p-4 space-y-3 shadow-xs hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 p-1 flex items-center justify-center shrink-0 shadow-2xs group-hover/inv:scale-105 transition-transform duration-200">
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                          {item.brand || "Accessory"} ·{" "}
                          {item.category || "Catalog"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold tabular-nums shrink-0 shadow-2xs group-hover/inv:-translate-y-0.5 group-hover/inv:shadow-sm transition-all duration-200 ${isLow
                        ? "bg-white text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60"
                        : "bg-white text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60"
                        }`}
                    >
                      {stockVal} in stock
                    </span>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${barPercent}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${isLow
                        ? "bg-gradient-to-r from-amber-500 to-orange-500"
                        : "bg-gradient-to-r from-emerald-500 to-cyan-500"
                        }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Coupons Tab */}
      {activeTab === "coupons" && (
        <div className="card-3d rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-6 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Promo Coupons ({coupons.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Create, edit, and manage percentage discount codes for
                checkout.
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-blue-50 dark:bg-blue-950/70 dark:hover:bg-blue-900/70 border border-blue-200/80 hover:border-blue-400 dark:border-blue-800/70 dark:hover:border-cyan-400 text-xs font-bold text-blue-700 dark:text-cyan-300 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-default">
              <Tag className="w-3.5 h-3.5" />
              <span>{coupons.length} Active Codes</span>
            </span>
          </div>

          <form
            onSubmit={handleAddCouponSubmit}
            noValidate
            className="rounded-2xl border-2 border-blue-200/90 dark:border-blue-800/70 bg-white dark:bg-blue-950/25 p-4 sm:p-5 space-y-4 shadow-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1.5">
                <label
                  htmlFor="coupon-code"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  Coupon Code <span className="text-rose-500">*</span>
                </label>
                <input
                  id="coupon-code"
                  type="text"
                  value={newCouponForm.code}
                  placeholder="Enter coupon code"
                  aria-invalid={Boolean(
                    newCouponTouched.code && newCouponErrors.code
                  )}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewCouponForm((p) => ({ ...p, code: val }));
                    if (newCouponTouched.code) {
                      setNewCouponErrors(
                        validateCouponFields(
                          { ...newCouponForm, code: val },
                          coupons
                        )
                      );
                    }
                  }}
                  onBlur={() => {
                    setNewCouponTouched((t) => ({ ...t, code: true }));
                    setNewCouponErrors(
                      validateCouponFields(newCouponForm, coupons)
                    );
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm uppercase text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 transition-all duration-200 ${newCouponTouched.code && newCouponErrors.code
                    ? "border-rose-500 hover:border-rose-500 focus:ring-rose-500"
                    : "border-slate-300 dark:border-slate-700 hover:border-blue-500 focus:ring-blue-500"
                    }`}
                />
                {newCouponTouched.code && newCouponErrors.code && (
                  <p
                    role="alert"
                    className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{newCouponErrors.code}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="coupon-discount"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  Discount (%) <span className="text-rose-500">*</span>
                </label>
                <div
                  className={`flex items-center rounded-xl border bg-white dark:bg-slate-800 shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus-within:ring-2 transition-all duration-200 ${newCouponTouched.discountPercent &&
                    newCouponErrors.discountPercent
                    ? "border-rose-500 hover:border-rose-500 focus-within:ring-rose-500"
                    : "border-slate-300 dark:border-slate-700 hover:border-blue-500 focus-within:ring-blue-500"
                    }`}
                >
                  <input
                    id="coupon-discount"
                    type="number"
                    min="1"
                    max="100"
                    step="1"
                    value={newCouponForm.discountPercent}
                    placeholder="Enter discount %"
                    aria-invalid={Boolean(
                      newCouponTouched.discountPercent &&
                      newCouponErrors.discountPercent
                    )}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewCouponForm((p) => ({
                        ...p,
                        discountPercent: val,
                      }));
                      if (newCouponTouched.discountPercent) {
                        setNewCouponErrors(
                          validateCouponFields(
                            { ...newCouponForm, discountPercent: val },
                            coupons
                          )
                        );
                      }
                    }}
                    onBlur={() => {
                      setNewCouponTouched((t) => ({
                        ...t,
                        discountPercent: true,
                      }));
                      setNewCouponErrors(
                        validateCouponFields(newCouponForm, coupons)
                      );
                    }}
                    className="w-full pl-3.5 pr-2 py-2.5 bg-transparent text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none"
                  />
                  <span className="pl-1 pr-3.5 text-xs sm:text-sm font-extrabold text-blue-700 dark:text-cyan-300 select-none">
                    %
                  </span>
                </div>
                {newCouponTouched.discountPercent &&
                  newCouponErrors.discountPercent && (
                    <p
                      role="alert"
                      className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{newCouponErrors.discountPercent}</span>
                    </p>
                  )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="coupon-min-order"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  Min Order ($) <span className="text-rose-500">*</span>
                </label>
                <div
                  className={`flex items-center rounded-xl border bg-white dark:bg-slate-800 shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus-within:ring-2 transition-all duration-200 ${newCouponTouched.minOrder && newCouponErrors.minOrder
                    ? "border-rose-500 hover:border-rose-500 focus-within:ring-rose-500"
                    : "border-slate-300 dark:border-slate-700 hover:border-blue-500 focus-within:ring-blue-500"
                    }`}
                >
                  <span className="pl-3.5 pr-2 text-xs sm:text-sm font-extrabold text-blue-700 dark:text-cyan-300 select-none">
                    $
                  </span>
                  <input
                    id="coupon-min-order"
                    type="number"
                    min="0"
                    step="1"
                    value={newCouponForm.minOrder}
                    placeholder="Enter min order"
                    aria-invalid={Boolean(
                      newCouponTouched.minOrder && newCouponErrors.minOrder
                    )}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewCouponForm((p) => ({ ...p, minOrder: val }));
                      if (newCouponTouched.minOrder) {
                        setNewCouponErrors(
                          validateCouponFields(
                            { ...newCouponForm, minOrder: val },
                            coupons
                          )
                        );
                      }
                    }}
                    onBlur={() => {
                      setNewCouponTouched((t) => ({ ...t, minOrder: true }));
                      setNewCouponErrors(
                        validateCouponFields(newCouponForm, coupons)
                      );
                    }}
                    className="w-full pr-3.5 py-2.5 bg-transparent text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
                {newCouponTouched.minOrder && newCouponErrors.minOrder && (
                  <p
                    role="alert"
                    className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{newCouponErrors.minOrder}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end pt-1">
              <button
                type="submit"
                className="btn-3d inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Coupon</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {coupons.map((cpn) => {
              const isEditingThis = editingCouponId === cpn.id;
              const discountLabel = formatCouponDiscount(cpn.discountPercent);

              return (
                <div
                  key={cpn.id}
                  className="group/cpn rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800/80 p-4 sm:p-5 space-y-3.5 shadow-xs hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200"
                >
                  {isEditingThis ? (
                    <form
                      onSubmit={handleSaveCouponEdit}
                      noValidate
                      className="space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                          Edit Coupon
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="space-y-1">
                          <label
                            htmlFor={`edit-cpn-code-${cpn.id}`}
                            className="block text-[11px] font-bold"
                          >
                            Code *
                          </label>
                          <input
                            id={`edit-cpn-code-${cpn.id}`}
                            type="text"
                            value={editCouponForm.code}
                            aria-invalid={Boolean(
                              editCouponTouched.code && editCouponErrors.code
                            )}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditCouponForm((p) => ({ ...p, code: val }));
                              if (editCouponTouched.code) {
                                setEditCouponErrors(
                                  validateCouponFields(
                                    { ...editCouponForm, code: val },
                                    coupons,
                                    cpn.id
                                  )
                                );
                              }
                            }}
                            onBlur={() => {
                              setEditCouponTouched((t) => ({
                                ...t,
                                code: true,
                              }));
                              setEditCouponErrors(
                                validateCouponFields(
                                  editCouponForm,
                                  coupons,
                                  cpn.id
                                )
                              );
                            }}
                            className={`w-full px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-800 text-xs uppercase font-bold focus:outline-none focus:ring-2 ${editCouponTouched.code && editCouponErrors.code
                              ? "border-rose-500 focus:ring-rose-500"
                              : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                              }`}
                          />
                          {editCouponTouched.code && editCouponErrors.code && (
                            <p
                              role="alert"
                              className="flex items-start gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                            >
                              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>{editCouponErrors.code}</span>
                            </p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor={`edit-cpn-discount-${cpn.id}`}
                            className="block text-[11px] font-bold"
                          >
                            Discount (%) *
                          </label>
                          <div
                            className={`flex items-center rounded-xl border bg-white dark:bg-slate-800 focus-within:ring-2 ${editCouponTouched.discountPercent &&
                              editCouponErrors.discountPercent
                              ? "border-rose-500 focus-within:ring-rose-500"
                              : "border-slate-300 dark:border-slate-700 focus-within:ring-blue-500"
                              }`}
                          >
                            <input
                              id={`edit-cpn-discount-${cpn.id}`}
                              type="number"
                              min="1"
                              max="100"
                              step="1"
                              value={editCouponForm.discountPercent}
                              aria-invalid={Boolean(
                                editCouponTouched.discountPercent &&
                                editCouponErrors.discountPercent
                              )}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEditCouponForm((p) => ({
                                  ...p,
                                  discountPercent: val,
                                }));
                                if (editCouponTouched.discountPercent) {
                                  setEditCouponErrors(
                                    validateCouponFields(
                                      {
                                        ...editCouponForm,
                                        discountPercent: val,
                                      },
                                      coupons,
                                      cpn.id
                                    )
                                  );
                                }
                              }}
                              onBlur={() => {
                                setEditCouponTouched((t) => ({
                                  ...t,
                                  discountPercent: true,
                                }));
                                setEditCouponErrors(
                                  validateCouponFields(
                                    editCouponForm,
                                    coupons,
                                    cpn.id
                                  )
                                );
                              }}
                              className="w-full pl-2.5 pr-1 py-1.5 bg-transparent text-xs focus:outline-none"
                            />
                            <span className="pr-2.5 text-xs font-extrabold text-blue-700 dark:text-cyan-300 select-none">
                              %
                            </span>
                          </div>
                          {editCouponTouched.discountPercent &&
                            editCouponErrors.discountPercent && (
                              <p
                                role="alert"
                                className="flex items-start gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                              >
                                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                <span>{editCouponErrors.discountPercent}</span>
                              </p>
                            )}
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor={`edit-cpn-min-${cpn.id}`}
                            className="block text-[11px] font-bold"
                          >
                            Min Order ($) *
                          </label>
                          <input
                            id={`edit-cpn-min-${cpn.id}`}
                            type="number"
                            min="0"
                            step="1"
                            value={editCouponForm.minOrder}
                            aria-invalid={Boolean(
                              editCouponTouched.minOrder &&
                              editCouponErrors.minOrder
                            )}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditCouponForm((p) => ({
                                ...p,
                                minOrder: val,
                              }));
                              if (editCouponTouched.minOrder) {
                                setEditCouponErrors(
                                  validateCouponFields(
                                    { ...editCouponForm, minOrder: val },
                                    coupons,
                                    cpn.id
                                  )
                                );
                              }
                            }}
                            onBlur={() => {
                              setEditCouponTouched((t) => ({
                                ...t,
                                minOrder: true,
                              }));
                              setEditCouponErrors(
                                validateCouponFields(
                                  editCouponForm,
                                  coupons,
                                  cpn.id
                                )
                              );
                            }}
                            className={`w-full px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 ${editCouponTouched.minOrder &&
                              editCouponErrors.minOrder
                              ? "border-rose-500 focus:ring-rose-500"
                              : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                              }`}
                          />
                          {editCouponTouched.minOrder &&
                            editCouponErrors.minOrder && (
                              <p
                                role="alert"
                                className="flex items-start gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                              >
                                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                <span>{editCouponErrors.minOrder}</span>
                              </p>
                            )}
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCouponId(null);
                            setEditingOriginalCoupon(null);
                            setEditCouponErrors({});
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                        <button
                          type="submit"
                          className="btn-3d inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-sm hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-white dark:bg-blue-950/70 border border-blue-200/70 dark:border-blue-800/60 text-sm font-extrabold text-blue-700 dark:text-cyan-300 tracking-wide">
                            {cpn.code}
                          </span>
                          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            {discountLabel} · Min order{" "}
                            <strong className="tabular-nums">
                              {formatCurrency(cpn.minOrder)}
                            </strong>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEditCoupon(cpn)}
                            aria-label={`Edit coupon ${cpn.code}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPendingCouponDelete(cpn)}
                            aria-label={`Delete coupon ${cpn.code}`}
                            className="p-2 rounded-xl border border-rose-200 dark:border-rose-800/70 hover:border-rose-400 bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reviews Tab */}
      {activeTab === "reviews" && (
        <div className="card-3d rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-5 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Customer Reviews ({reviews.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Verified storefront feedback and product satisfaction ratings.
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-amber-50 dark:bg-amber-950/60 dark:hover:bg-amber-900/70 border border-amber-200/80 hover:border-amber-400 dark:border-amber-800/70 text-xs font-extrabold text-amber-700 dark:text-amber-300 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-default tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span>{averageReviewRating} Avg Rating</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => {
              const ratingVal = Number(rev.rating) || 0;
              const reviewerInitial =
                String(rev.customer || "C")
                  .trim()
                  .charAt(0)
                  .toUpperCase() || "C";

              return (
                <div
                  key={rev.id}
                  className="group/rev rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800/80 p-5 space-y-3.5 shadow-xs hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2.5">
                      <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                        {rev.product}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white hover:bg-amber-50 dark:bg-amber-950/70 dark:hover:bg-amber-900/70 border border-amber-200/80 hover:border-amber-400 dark:border-amber-800/60 text-xs font-extrabold text-amber-700 dark:text-amber-300 shrink-0 tabular-nums shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-amber-500/20 transition-all duration-200 cursor-default">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>{ratingVal.toFixed(1)}</span>
                      </span>
                    </div>

                    <div
                      aria-label={`${ratingVal} out of 5 stars`}
                      className="flex items-center gap-1"
                    >
                      {[1, 2, 3, 4, 5].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className={`w-3.5 h-3.5 ${starIdx <= ratingVal
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300 dark:text-slate-700"
                            }`}
                        />
                      ))}
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      “{rev.comment}”
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white text-xs font-extrabold flex items-center justify-center shrink-0 shadow-2xs group-hover/rev:scale-105 transition-transform duration-200">
                        {reviewerInitial}
                      </span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
                        {rev.customer}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white hover:bg-emerald-50 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/70 border border-emerald-200/80 hover:border-emerald-400 dark:border-emerald-800/70 dark:hover:border-emerald-500 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0 shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-emerald-600/15 transition-all duration-200 cursor-default">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified Buyer</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === "analytics" && (
        <div className="card-3d rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-5 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Storefront Analytics Snapshot
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Live performance summary across demo orders, order values, and
                stock alerts.
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-blue-50 dark:bg-blue-950/70 dark:hover:bg-blue-900/70 border border-blue-200/80 hover:border-blue-400 dark:border-blue-800/70 dark:hover:border-cyan-400 text-xs font-bold text-blue-700 dark:text-cyan-300 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-default">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Live Snapshot</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="group/ana rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800/80 p-5 flex items-start justify-between gap-3 shadow-xs hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Gross Demo Sales
                </p>
                <p className="text-2xl sm:text-3xl font-black text-blue-700 dark:text-cyan-300 mt-1.5 tabular-nums">
                  {formatCurrency(demoRevenue)}
                </p>
              </div>
              <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/70 group-hover/ana:bg-blue-600 text-blue-600 dark:text-cyan-400 group-hover/ana:text-white flex items-center justify-center shrink-0 group-hover/ana:scale-110 transition-all duration-200">
                <DollarSign className="w-5 h-5" />
              </span>
            </div>

            <div className="group/ana rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800/80 p-5 flex items-start justify-between gap-3 shadow-xs hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Average Order Value
                </p>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1.5 tabular-nums">
                  {formatCurrency(
                    normalizedOrders.length
                      ? demoRevenue / normalizedOrders.length
                      : 0
                  )}
                </p>
              </div>
              <span className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 group-hover/ana:bg-indigo-600 text-indigo-600 dark:text-indigo-300 group-hover/ana:text-white flex items-center justify-center shrink-0 group-hover/ana:scale-110 transition-all duration-200">
                <BarChart3 className="w-5 h-5" />
              </span>
            </div>

            <div className="group/ana rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-amber-400 bg-white dark:bg-slate-900 hover:bg-amber-50/40 dark:hover:bg-slate-800/80 p-5 flex items-start justify-between gap-3 shadow-xs hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/15 transition-all duration-200">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Low-Stock SKUs
                </p>
                <p className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 mt-1.5 tabular-nums">
                  {lowStockItems.length}
                </p>
              </div>
              <span className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/70 group-hover/ana:bg-amber-500 text-amber-600 dark:text-amber-400 group-hover/ana:text-white flex items-center justify-center shrink-0 group-hover/ana:scale-110 transition-all duration-200">
                <AlertTriangle className="w-5 h-5" />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Store Settings Tab */}
      {activeTab === "settings" && (
        <form
          onSubmit={handleSaveStoreSettings}
          noValidate
          className="card-3d rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-5 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Store Settings (Demo)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Configure your storefront display name and low-stock alert
                threshold.
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-blue-50 dark:bg-blue-950/70 dark:hover:bg-blue-900/70 border border-blue-200/80 hover:border-blue-400 dark:border-blue-800/70 dark:hover:border-cyan-400 text-xs font-bold text-blue-700 dark:text-cyan-300 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-default">
              <Settings className="w-3.5 h-3.5" />
              <span>Preferences</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-store-name"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Store Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="admin-store-name"
                type="text"
                disabled={!isEditingStoreSettings}
                value={storeConfig.storeName}
                placeholder="Enter store name"
                aria-invalid={Boolean(
                  storeSettingsTouched.storeName &&
                  storeSettingsErrors.storeName
                )}
                onChange={(e) => {
                  const val = e.target.value;
                  const nextConfig = { ...storeConfig, storeName: val };
                  setStoreConfig(nextConfig);
                  if (storeSettingsTouched.storeName) {
                    setStoreSettingsErrors(validateStoreSettingsForm(nextConfig));
                  }
                }}
                onBlur={() => {
                  setStoreSettingsTouched((t) => ({ ...t, storeName: true }));
                  setStoreSettingsErrors(validateStoreSettingsForm(storeConfig));
                }}
                className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed ${storeSettingsTouched.storeName &&
                  storeSettingsErrors.storeName
                  ? "border-rose-500 hover:border-rose-500 focus:ring-rose-500"
                  : "border-slate-300 dark:border-slate-700 hover:border-blue-500 focus:ring-blue-500"
                  }`}
              />
              {storeSettingsTouched.storeName &&
                storeSettingsErrors.storeName && (
                  <p
                    role="alert"
                    className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{storeSettingsErrors.storeName}</span>
                  </p>
                )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-low-stock-threshold"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Low-Stock Alert Threshold <span className="text-rose-500">*</span>
              </label>
              <input
                id="admin-low-stock-threshold"
                type="number"
                disabled={!isEditingStoreSettings}
                min={1}
                max={100}
                step={1}
                value={storeConfig.lowStockThreshold}
                aria-invalid={Boolean(
                  storeSettingsTouched.lowStockThreshold &&
                  storeSettingsErrors.lowStockThreshold
                )}
                onChange={(e) => {
                  const val = e.target.value;
                  const nextConfig = {
                    ...storeConfig,
                    lowStockThreshold: val,
                  };
                  setStoreConfig(nextConfig);
                  if (storeSettingsTouched.lowStockThreshold) {
                    setStoreSettingsErrors(validateStoreSettingsForm(nextConfig));
                  }
                }}
                onBlur={() => {
                  setStoreSettingsTouched((t) => ({
                    ...t,
                    lowStockThreshold: true,
                  }));
                  setStoreSettingsErrors(validateStoreSettingsForm(storeConfig));
                }}
                className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed ${storeSettingsTouched.lowStockThreshold &&
                  storeSettingsErrors.lowStockThreshold
                  ? "border-rose-500 hover:border-rose-500 focus:ring-rose-500"
                  : "border-slate-300 dark:border-slate-700 hover:border-blue-500 focus:ring-blue-500"
                  }`}
              />
              {storeSettingsTouched.lowStockThreshold &&
                storeSettingsErrors.lowStockThreshold && (
                  <p
                    role="alert"
                    className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{storeSettingsErrors.lowStockThreshold}</span>
                  </p>
                )}
            </div>
          </div>

          <div className="pt-1">
            {!isEditingStoreSettings ? (
              <button
                type="button"
                onClick={() => setIsEditingStoreSettings(true)}
                className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-bold shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Store Settings</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCancelStoreSettings}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold shadow-2xs hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-bold shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Store Settings</span>
                </button>
              </div>
            )}
          </div>
        </form>
      )}

      {/* Confirm / Cancel Popup for Deleting a Coupon */}
      {pendingCouponDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="coupon-delete-popup-title"
          onClick={() => setPendingCouponDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-3d relative w-full max-w-md rounded-3xl border border-rose-400/60 dark:border-rose-500/50 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5"
          >
            <button
              type="button"
              aria-label="Close delete coupon popup"
              onClick={() => setPendingCouponDelete(null)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-500 flex items-center justify-center shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 absolute top-4 right-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 to-red-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/35">
                <Trash2 className="w-7 h-7" />
              </span>
              <h2
                id="coupon-delete-popup-title"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
              >
                Delete Coupon?
              </h2>
            </div>

            <div className="rounded-2xl border border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 p-4 text-center text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300">
              Are you sure you want to delete coupon{" "}
              <strong className="font-extrabold">
                {pendingCouponDelete.code}
              </strong>{" "}
              ({formatCouponDiscount(pendingCouponDelete.discountPercent)})?
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPendingCouponDelete(null)}
                className="flex-1 py-3 rounded-full border border-slate-300 dark:border-slate-700 hover:border-slate-400 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCoupon}
                className="btn-3d flex-1 py-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold shadow-lg shadow-rose-600/25 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm / Cancel Popup for Deleting a Category */}
      {pendingCategoryDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-delete-popup-title"
          onClick={() => setPendingCategoryDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-3d relative w-full max-w-md rounded-3xl border border-rose-400/60 dark:border-rose-500/50 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5"
          >
            <button
              type="button"
              aria-label="Close delete category popup"
              onClick={() => setPendingCategoryDelete(null)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-500 flex items-center justify-center shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 absolute top-4 right-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 to-red-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/35">
                <Trash2 className="w-7 h-7" />
              </span>
              <h2
                id="category-delete-popup-title"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
              >
                Delete Category?
              </h2>
            </div>

            <div className="rounded-2xl border border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 p-4 text-center text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300">
              Are you sure you want to delete{" "}
              <strong className="font-extrabold">
                {pendingCategoryDelete.name}
              </strong>{" "}
              from categories?
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPendingCategoryDelete(null)}
                className="flex-1 py-3 rounded-full border border-slate-300 dark:border-slate-700 hover:border-slate-400 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCategory}
                className="btn-3d flex-1 py-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold shadow-lg shadow-rose-600/25 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm / Cancel Popup for Deleting a Product */}
      {pendingProductDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-delete-popup-title"
          onClick={() => setPendingProductDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-3d relative w-full max-w-md rounded-3xl border border-rose-400/60 dark:border-rose-500/50 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5"
          >
            <button
              type="button"
              aria-label="Close delete product popup"
              onClick={() => setPendingProductDelete(null)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-500 flex items-center justify-center shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 absolute top-4 right-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 to-red-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/35">
                <Trash2 className="w-7 h-7" />
              </span>
              <h2
                id="product-delete-popup-title"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
              >
                Delete Product?
              </h2>
            </div>

            <div className="rounded-2xl border border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 p-4 text-center text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300">
              Are you sure you want to delete{" "}
              <strong className="font-extrabold">
                {pendingProductDelete.title}
              </strong>{" "}
              from the catalog?
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPendingProductDelete(null)}
                className="flex-1 py-3 rounded-full border border-slate-300 dark:border-slate-700 hover:border-slate-400 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteProduct}
                className="btn-3d flex-1 py-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold shadow-lg shadow-rose-600/25 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Popup Notification */}
      {popup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-popup-title"
          onClick={() => setPopup(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`card-3d relative w-full max-w-md rounded-3xl border bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5 ${popup.type === "error"
              ? "border-rose-400/60 dark:border-rose-500/50 shadow-rose-950/35"
              : popup.type === "info"
                ? "border-amber-400/60 dark:border-amber-500/50 shadow-amber-950/30"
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

            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <span
                className={`w-14 h-14 rounded-2xl text-white flex items-center justify-center shadow-lg ${popup.type === "error"
                  ? "bg-gradient-to-br from-rose-600 to-red-500 shadow-rose-600/35"
                  : popup.type === "info"
                    ? "bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/35"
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
                id="admin-popup-title"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
              >
                {popup.title}
              </h2>
            </div>

            <div
              className={`rounded-2xl border p-4 text-center text-xs sm:text-sm font-semibold ${popup.type === "error"
                ? "border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300"
                : popup.type === "info"
                  ? "border-amber-200/90 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200"
                  : "border-blue-200/90 dark:border-blue-800/70 bg-blue-50/80 dark:bg-blue-950/40 text-blue-800 dark:text-cyan-200"
                }`}
            >
              {popup.message}
            </div>

            <button
              type="button"
              onClick={() => setPopup(null)}
              className={`btn-3d w-full py-3 rounded-full text-white text-sm font-bold cursor-pointer ${popup.type === "error"
                ? "bg-rose-600 hover:bg-rose-500"
                : popup.type === "info"
                  ? "bg-amber-600 hover:bg-amber-500"
                  : "bg-blue-600 hover:bg-blue-500"
                }`}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
