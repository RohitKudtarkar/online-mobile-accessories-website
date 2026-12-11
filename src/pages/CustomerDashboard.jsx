// src/pages/CustomerDashboard.jsx
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  LayoutDashboard,
  User,
  Package,
  Heart,
  MapPin,
  Settings,
  ShoppingCart,
  Trash2,
  LogOut,
  LogIn,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  Clock,
  ShieldCheck,
  Edit3,
  Save,
  X,
  AlertCircle,
  Lock,
  Truck,
  CreditCard,
  Plus,
  Star,
  ArrowLeft,
} from "lucide-react";
import DashboardLayout from "../layouts/DashboardLayout";
import CartPage from "./CartPage";
import CheckoutPage from "./CheckoutPage";
import ProductsPage from "./ProductsPage";
import ComparePage from "./ComparePage";
import ProductDetailPage from "./ProductDetailPage";
import ProductCard from "../components/ProductCard";
import { fetchProducts } from "../redux/productSlice";
import { selectCartTotalCount } from "../redux/cartSlice";
import { ORDER_STAGES, cancelOrder } from "../redux/orderSlice";
import * as userSliceModule from "../redux/userSlice";
import {
  AVATAR_OPTIONS,
  addAddress,
  removeAddress,
  setDefaultAddress,
  signInDemoAs,
  signOutDemo,
  updateCustomerProfile,
} from "../redux/userSlice";
import { pushToast, setCartDrawerOpen } from "../redux/uiSlice";
import { formatCurrency, formatDate } from "../utils/formatters";

const TABS = [
  { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
  { id: "profile", label: "My Profile", icon: User },
  { id: "orders", label: "My Orders & Tracking", icon: Package },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "addresses", label: "Saved Addresses", icon: MapPin },
  { id: "settings", label: "Account Settings", icon: Settings },
];

function normalizeSpaces(val) {
  return String(val || "")
    .trim()
    .replace(/\s+/g, " ");
}

function readUserActivityOrders(email) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail) return [];
  try {
    const raw = localStorage.getItem(`storefront_user_activity_${cleanEmail}`);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed?.orders) ? parsed.orders : [];
  } catch {
    return [];
  }
}

function getOrderOwnerEmail(order) {
  return String(
    order?.customerEmail ||
    order?.userEmail ||
    order?.email ||
    order?.customer?.email ||
    ""
  )
    .trim()
    .toLowerCase();
}

function validateFullName(rawName, fieldLabel = "Full name") {
  const cleaned = normalizeSpaces(rawName);
  if (!cleaned) {
    return `${fieldLabel} is required. Enter a first name (at least 2 characters) and last name (at least 2 characters).`;
  }
  if (cleaned.length > 60) {
    return `${fieldLabel} must not exceed 60 characters (currently ${cleaned.length}). Suggested: use a concise first and last name within 60 characters.`;
  }
  const parts = cleaned.split(" ").filter(Boolean);
  if (parts.length < 2) {
    return `Please enter both first name (at least 2 characters) and last name (at least 2 characters) for ${fieldLabel.toLowerCase()}.`;
  }
  const firstName = parts[0].replace(/[^A-Za-z'-]/g, "");
  const lastName = parts[parts.length - 1].replace(/[^A-Za-z'-]/g, "");
  if (firstName.length < 2) {
    return `First name must be at least 2 characters (currently ${firstName.length}). Suggested: enter at least 2 letters for your first name.`;
  }
  if (lastName.length < 2) {
    return `Last name must be at least 2 characters (currently ${lastName.length}). Suggested: enter at least 2 letters for your last name.`;
  }
  return "";
}

function validateAddressFields(form, recipientLabel = "Recipient name") {
  const errors = {};

  const labelVal = normalizeSpaces(form.label);
  if (labelVal.length < 3) {
    errors.label =
      "Address label must be at least 3 characters long. Suggested: use a label like 'Home', 'Office', or 'Work Studio' (3–40 characters).";
  } else if (labelVal.length > 40) {
    errors.label = `Address label must not exceed 40 characters (currently ${labelVal.length}). Suggested: shorten it to a clear label under 40 characters.`;
  }

  const recipientErr = validateFullName(form.recipient, recipientLabel);
  if (recipientErr) {
    errors.recipient = recipientErr;
  }

  const streetVal = normalizeSpaces(form.street);
  if (streetVal.length < 6) {
    errors.street = `Street address must be at least 6 characters long (currently ${streetVal.length}). Suggested: include flat/house number, building, and street name (6–120 characters).`;
  } else if (streetVal.length > 120) {
    errors.street = `Street address must not exceed 120 characters (currently ${streetVal.length}). Suggested: keep only essential street, building, and landmark details within 120 characters.`;
  }

  const cityVal = normalizeSpaces(form.city);
  if (cityVal.length < 2) {
    errors.city = `City must be at least 2 characters long (currently ${cityVal.length}). Suggested: enter a valid city name of 2–50 characters.`;
  } else if (cityVal.length > 50) {
    errors.city = `City must not exceed 50 characters (currently ${cityVal.length}). Suggested: enter a standard city name within 50 characters.`;
  }

  const stateVal = normalizeSpaces(form.state);
  if (stateVal.length < 2) {
    errors.state = `State/Region must be at least 2 characters long (currently ${stateVal.length}). Suggested: enter a state or region name of 2–23 characters.`;
  } else if (stateVal.length > 23) {
    errors.state = `State/Region must not exceed 23 characters (currently ${stateVal.length}). Suggested: shorten state/region to 2–23 characters.`;
  }

  const postalRaw = String(form.postalCode || "").trim();
  if (!/^\d{6}$/.test(postalRaw)) {
    if (!/^\d+$/.test(postalRaw)) {
      errors.postalCode =
        "Postal/ZIP code must contain numbers only (exact 6 digits). Suggested: enter a 6-digit numeric postal code such as 403515.";
    } else if (postalRaw.length < 6) {
      errors.postalCode = `Postal/ZIP code must be exactly 6 numbers (currently ${postalRaw.length}). Suggested: enter all 6 digits of your postal code.`;
    } else {
      errors.postalCode = `Postal/ZIP code must be exactly 6 numbers (currently ${postalRaw.length}). Suggested: enter a 6-digit numeric postal code.`;
    }
  }

  return errors;
}

export default function CustomerDashboard() {
  const dispatch = useDispatch();
  const location = useLocation();

  const { items: products, status } = useSelector((state) => state.products);
  const { isSignedIn, customerProfile, addresses, wishlistIds } = useSelector(
    (state) => state.user
  );
  const { orders: allOrders } = useSelector((state) => state.order);
  const cartTotalCount = useSelector(selectCartTotalCount);

  const [activeTab, setActiveTab] = useState("overview");
  const [dashboardView, setDashboardView] = useState("tabs");
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [profileForm, setProfileForm] = useState(customerProfile);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);
  const [nameError, setNameError] = useState("");
  const [popup, setPopup] = useState(null);
  const [pendingAddressDelete, setPendingAddressDelete] = useState(null);
  const [pendingOrderCancel, setPendingOrderCancel] = useState(null);

  const [addressOverrides, setAddressOverrides] = useState({});
  const [deletedAddressIds, setDeletedAddressIds] = useState([]);
  const [defaultOverrideId, setDefaultOverrideId] = useState(null);

  const [addAddressForm, setAddAddressForm] = useState({
    label: "",
    recipient: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    isDefault: false,
  });
  const [addAddressTouched, setAddAddressTouched] = useState({});
  const [addAddressErrors, setAddAddressErrors] = useState({});

  const [editingAddressId, setEditingAddressId] = useState(null);
  const [editingOriginalAddress, setEditingOriginalAddress] = useState(null);
  const [editAddressForm, setEditAddressForm] = useState({
    id: "",
    label: "",
    recipient: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    isDefault: false,
  });
  const [editAddressTouched, setEditAddressTouched] = useState({});
  const [editAddressErrors, setEditAddressErrors] = useState({});

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  useEffect(() => {
    const viewParam = location.state?.dashboardView;
    if (
      viewParam === "checkout" ||
      viewParam === "cart" ||
      viewParam === "browse" ||
      viewParam === "compare" ||
      viewParam === "productDetail"
    ) {
      if (location.state?.productId) {
        setSelectedProductId(location.state.productId);
      }
      setDashboardView(viewParam);
    } else if (location.state?.openCheckout) {
      setDashboardView("checkout");
    }
  }, [location.state]);

  useEffect(() => {
    if (!isSignedIn) return;
    const handleInterceptInDashboard = (e) => {
      const linkEl = e.target.closest("a[href]");
      if (!linkEl) return;
      const href = linkEl.getAttribute("href") || "";
      const isInsideEmbedded = Boolean(linkEl.closest(".dashboard-embedded-page"));

      if (href.startsWith("/products/")) {
        const match = href.match(/^\/products\/([^/?#]+)/);
        if (match?.[1]) {
          e.preventDefault();
          e.stopPropagation();
          setSelectedProductId(match[1]);
          setDashboardView("productDetail");
        }
      } else if (
        (href === "/products" || href.startsWith("/products?")) &&
        (isInsideEmbedded ||
          dashboardView === "compare" ||
          dashboardView === "productDetail")
      ) {
        e.preventDefault();
        e.stopPropagation();
        setDashboardView("browse");
      } else if (
        (href === "/compare" || href.startsWith("/compare?")) &&
        isInsideEmbedded
      ) {
        e.preventDefault();
        e.stopPropagation();
        setDashboardView("compare");
      }
    };
    document.addEventListener("click", handleInterceptInDashboard, true);
    return () =>
      document.removeEventListener("click", handleInterceptInDashboard, true);
  }, [isSignedIn, dashboardView]);

  useEffect(() => {
    const onViewEvent = (e) => {
      const nextView = e?.detail?.view;
      if (e?.detail?.productId) {
        setSelectedProductId(e.detail.productId);
      }
      if (
        nextView === "checkout" ||
        nextView === "cart" ||
        nextView === "browse" ||
        nextView === "compare" ||
        nextView === "productDetail" ||
        nextView === "tabs"
      ) {
        setDashboardView(nextView);
      }
    };
    window.addEventListener("storefront-dashboard-view", onViewEvent);
    return () =>
      window.removeEventListener("storefront-dashboard-view", onViewEvent);
  }, []);

  useEffect(() => {
    if (!isEditingProfile) {
      setProfileForm(customerProfile);
    }
  }, [customerProfile, isEditingProfile]);

  useEffect(() => {
    setAddressOverrides({});
    setDeletedAddressIds([]);
    setDefaultOverrideId(null);
    setSelectedOrderId(null);
    setSelectedProductId(null);
    setEditingAddressId(null);
    setEditingOriginalAddress(null);
    setPendingOrderCancel(null);
  }, [customerProfile?.email]);

  useEffect(() => {
    if (!popup && !pendingAddressDelete && !pendingOrderCancel) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (pendingOrderCancel) setPendingOrderCancel(null);
        else if (pendingAddressDelete) setPendingAddressDelete(null);
        else if (popup) setPopup(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [popup, pendingAddressDelete, pendingOrderCancel]);
  const currentUserEmail = String(customerProfile?.email || "")
    .trim()
    .toLowerCase();

  const activityOrders = readUserActivityOrders(currentUserEmail);
  const userOrdersMap = new Map();

  if (currentUserEmail) {
    activityOrders.forEach((ord, index) => {
      if (ord && typeof ord === "object") {
        userOrdersMap.set(ord.id || `act-${index}`, ord);
      }
    });
    allOrders.forEach((ord, index) => {
      if (ord && getOrderOwnerEmail(ord) === currentUserEmail) {
        userOrdersMap.set(ord.id || `store-${index}`, ord);
      }
    });
  } else {
    allOrders.forEach((ord, index) => {
      if (ord && typeof ord === "object") {
        userOrdersMap.set(ord.id || `all-${index}`, ord);
      }
    });
  }

  const orders = Array.from(userOrdersMap.values());

  const uniqueRawAddresses = Array.from(
    new Map(
      addresses
        .filter((a) => !deletedAddressIds.includes(a.id))
        .map((a) => [a.id, a])
    ).values()
  );

  const mergedAddresses = uniqueRawAddresses.map((addr) => {
    const overridden = { ...addr, ...(addressOverrides[addr.id] || {}) };
    if (defaultOverrideId) {
      return {
        ...overridden,
        isDefault: overridden.id === defaultOverrideId,
      };
    }
    return overridden;
  });

  if (
    mergedAddresses.length > 0 &&
    !mergedAddresses.some((a) => a.isDefault)
  ) {
    mergedAddresses[0] = { ...mergedAddresses[0], isDefault: true };
  }

  const allCatalog = Array.isArray(products) ? products : [];
  const savedProducts = allCatalog.filter((p) => wishlistIds.includes(p.id));
  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) || orders[0] || null;

  const activeOrdersCount = orders.filter(
    (o) => o.status !== "Delivered" && o.status !== "Cancelled"
  ).length;
  const totalOrdersSpend = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const currentAvatar =
    AVATAR_OPTIONS.find((a) => a.id === customerProfile.avatarId) ||
    AVATAR_OPTIONS[0];

  const handleOpenCartDrawer = () => {
    dispatch(setCartDrawerOpen(true));
  };



  const handleConfirmOrderCancel = () => {
    if (!pendingOrderCancel) return;
    const targetOrder = pendingOrderCancel;

    dispatch(cancelOrder(targetOrder.id));
    setPendingOrderCancel(null);

    dispatch(
      pushToast({
        message: `Order ${targetOrder.id} marked as Cancelled.`,
        type: "warning",
      })
    );
    setPopup({
      type: "success",
      title: "Order Cancelled",
      message: `Order ${targetOrder.id} has been marked as Cancelled.`,
    });
  };

  if (!isSignedIn) {
    return (
      <DashboardLayout>
        <div className="max-w-lg mx-auto rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4 shadow-xl shadow-slate-900/5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Account Session</span>
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Signed Out of Portal
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Sign in to your customer account or open the admin workspace to view
            your saved activity, orders, wishlist, and addresses.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => dispatch(signInDemoAs("customer"))}
              className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-sm font-semibold shadow-md shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In to Customer Portal</span>
            </button>
            <button
              type="button"
              onClick={() => dispatch(signInDemoAs("admin"))}
              className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-blue-400 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
            >
              <span>Sign In to Admin Portal</span>
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const handleStartEditProfile = () => {
    setPopup(null);
    setProfileForm({
      ...customerProfile,
      avatarId: customerProfile.avatarId || AVATAR_OPTIONS[0].id,
      name: customerProfile.name || "",
      email: customerProfile.email || "",
    });
    setNameTouched(false);
    setNameError("");
    setIsEditingProfile(true);
  };

  const handleCancelEditProfile = () => {
    setProfileForm(customerProfile);
    setNameTouched(false);
    setNameError("");
    setIsEditingProfile(false);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!isEditingProfile) return;

    setNameTouched(true);
    const validationMsg = validateFullName(profileForm.name, "Full name");
    setNameError(validationMsg);

    if (validationMsg) {
      setPopup({
        type: "error",
        title: "Invalid Full Name",
        message: validationMsg,
      });
      return;
    }

    const normalizedName = normalizeSpaces(profileForm.name);
    const normalizedAvatarId = profileForm.avatarId || AVATAR_OPTIONS[0].id;
    const savedName = normalizeSpaces(customerProfile.name);
    const savedAvatarId = customerProfile.avatarId || AVATAR_OPTIONS[0].id;

    if (normalizedName === savedName && normalizedAvatarId === savedAvatarId) {
      setPopup({
        type: "info",
        title: "No Changes Made",
        message: "No changes were made to your profile name or avatar.",
      });
      return;
    }

    dispatch(
      updateCustomerProfile({
        name: normalizedName,
        avatarId: normalizedAvatarId,
      })
    );
    setIsEditingProfile(false);
    setNameTouched(false);
    setNameError("");
    dispatch(
      pushToast({
        message: "Updated customer profile.",
        type: "success",
      })
    );
    setPopup({
      type: "success",
      title: "Profile Updated",
      message: `Your customer profile has been updated to "${normalizedName}".`,
    });
  };

  const handleAddAddressSubmit = (e) => {
    e.preventDefault();
    setAddAddressTouched({
      label: true,
      recipient: true,
      street: true,
      city: true,
      state: true,
      postalCode: true,
    });

    const errors = validateAddressFields(addAddressForm, "Recipient full name");
    setAddAddressErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      setPopup({
        type: "error",
        title: "Address Validation Failed",
        message: `${firstError} (${Object.keys(errors).length} field${Object.keys(errors).length > 1 ? "s" : ""
          } need attention.)`,
      });
      return;
    }

    const newId = `addr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const makeDefault =
      Boolean(addAddressForm.isDefault) || mergedAddresses.length === 0;

    const cleanPayload = {
      id: newId,
      label: normalizeSpaces(addAddressForm.label),
      recipient: normalizeSpaces(addAddressForm.recipient),
      street: normalizeSpaces(addAddressForm.street),
      city: normalizeSpaces(addAddressForm.city),
      state: normalizeSpaces(addAddressForm.state),
      postalCode: String(addAddressForm.postalCode || "").trim(),
      isDefault: makeDefault,
    };

    dispatch(addAddress(cleanPayload));

    if (makeDefault) {
      setDefaultOverrideId(newId);
      dispatch(setDefaultAddress(newId));
    }

    setAddAddressForm({
      label: "",
      recipient: "",
      street: "",
      city: "",
      state: "",
      postalCode: "",
      isDefault: false,
    });
    setAddAddressTouched({});
    setAddAddressErrors({});

    dispatch(
      pushToast({
        message: `Added "${cleanPayload.label}" to saved addresses.`,
        type: "success",
      })
    );
    setPopup({
      type: "success",
      title: "Address Added",
      message: `"${cleanPayload.label}" has been added to your saved delivery addresses.`,
    });
  };

  const handleStartEditAddress = (addr) => {
    setPopup(null);
    setEditingAddressId(addr.id);
    const snapshot = {
      id: addr.id,
      label: addr.label || "",
      recipient: addr.recipient || "",
      street: addr.street || "",
      city: addr.city || "",
      state: addr.state || "",
      postalCode: addr.postalCode || "",
      isDefault: Boolean(addr.isDefault),
    };
    setEditingOriginalAddress(snapshot);
    setEditAddressForm(snapshot);
    setEditAddressTouched({});
    setEditAddressErrors({});
  };

  const handleCancelEditAddress = () => {
    setEditingAddressId(null);
    setEditingOriginalAddress(null);
    setEditAddressTouched({});
    setEditAddressErrors({});
  };

  const handleSaveEditedAddress = (e) => {
    e.preventDefault();
    if (!editingAddressId) return;

    setEditAddressTouched({
      label: true,
      recipient: true,
      street: true,
      city: true,
      state: true,
      postalCode: true,
    });

    const errors = validateAddressFields(editAddressForm, "Recipient full name");
    setEditAddressErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      setPopup({
        type: "error",
        title: "Invalid Address Details",
        message: `${firstError} (${Object.keys(errors).length} field${Object.keys(errors).length > 1 ? "s" : ""
          } need attention.)`,
      });
      return;
    }

    const updatedFields = {
      label: normalizeSpaces(editAddressForm.label),
      recipient: normalizeSpaces(editAddressForm.recipient),
      street: normalizeSpaces(editAddressForm.street),
      city: normalizeSpaces(editAddressForm.city),
      state: normalizeSpaces(editAddressForm.state),
      postalCode: String(editAddressForm.postalCode || "").trim(),
      isDefault: Boolean(editAddressForm.isDefault),
    };

    const orig = editingOriginalAddress || {};
    const hasNoChanges =
      updatedFields.label === normalizeSpaces(orig.label) &&
      updatedFields.recipient === normalizeSpaces(orig.recipient) &&
      updatedFields.street === normalizeSpaces(orig.street) &&
      updatedFields.city === normalizeSpaces(orig.city) &&
      updatedFields.state === normalizeSpaces(orig.state) &&
      updatedFields.postalCode === String(orig.postalCode || "").trim() &&
      updatedFields.isDefault === Boolean(orig.isDefault);

    if (hasNoChanges) {
      setPopup({
        type: "info",
        title: "No Changes Made",
        message: "No changes were made to this address.",
      });
      return;
    }

    if (typeof userSliceModule.updateAddress === "function") {
      dispatch(
        userSliceModule.updateAddress({
          id: editingAddressId,
          ...updatedFields,
        })
      );
    }

    setAddressOverrides((prev) => ({
      ...prev,
      [editingAddressId]: {
        ...(prev[editingAddressId] || {}),
        ...updatedFields,
      },
    }));


    setEditingAddressId(null);
    setEditingOriginalAddress(null);
    setEditAddressTouched({});
    setEditAddressErrors({});

    dispatch(
      pushToast({
        message: `Updated "${updatedFields.label}".`,
        type: "success",
      })
    );
    setPopup({
      type: "success",
      title: "Address Updated",
      message: `"${updatedFields.label}" has been updated successfully.`,
    });
  };

  const handleSetDefaultAddressAction = (addr) => {
    setDefaultOverrideId(addr.id);
    dispatch(setDefaultAddress(addr.id));
    dispatch(
      pushToast({
        message: `"${addr.label}" set as default delivery address.`,
        type: "success",
      })
    );
    setPopup({
      type: "success",
      title: "Default Address Updated",
      message: `"${addr.label}" is now set as your default delivery address.`,
    });
  };

  const handleConfirmAddressDelete = () => {
    if (!pendingAddressDelete) return;
    const targetAddr = pendingAddressDelete;

    dispatch(removeAddress(targetAddr.id));

    setDeletedAddressIds((prev) =>
      prev.includes(targetAddr.id) ? prev : [...prev, targetAddr.id]
    );
    setAddressOverrides((prev) => {
      const next = { ...prev };
      delete next[targetAddr.id];
      return next;
    });
    if (defaultOverrideId === targetAddr.id) {
      setDefaultOverrideId(null);
    }
    if (editingAddressId === targetAddr.id) {
      setEditingAddressId(null);
      setEditingOriginalAddress(null);
    }
    setPendingAddressDelete(null);

    dispatch(
      pushToast({
        message: `Deleted "${targetAddr.label}".`,
        type: "info",
      })
    );
    setPopup({
      type: "success",
      title: "Address Deleted",
      message: `"${targetAddr.label}" has been removed from your saved addresses.`,
    });
  };

  const showNameError = isEditingProfile && nameTouched && Boolean(nameError);

  const sidebarNav = (
    <div className="space-y-5 pt-4 sm:pt-6">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <span className="group/av w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600/15 to-cyan-500/20 hover:from-blue-600 hover:to-cyan-500 dark:from-blue-500/20 dark:to-cyan-400/20 border border-blue-200/80 dark:border-blue-800/70 flex items-center justify-center text-2xl shrink-0 shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          {currentAvatar.emoji}
        </span>
        <div className="min-w-0">
          <p className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
            {customerProfile.name}
          </p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {customerProfile.email || "Customer Account"}
          </p>
        </div>
      </div>

      <nav aria-label="Customer Dashboard Navigation" className="space-y-1.5">
        {TABS.map((tab) => {
          const IconComponent = tab.icon;
          const active = dashboardView === "tabs" && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setDashboardView("tabs");
                setActiveTab(tab.id);
              }}
              className={`w-full flex items-center gap-2.5 px-3 lg:px-3.5 py-2.5 rounded-xl text-left text-xs xl:text-sm font-semibold transition-all duration-200 cursor-pointer ${active
                  ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md shadow-blue-600/25 -translate-y-0.5"
                  : "text-slate-700 hover:bg-white hover:translate-x-0.5 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
            >
              <IconComponent className="w-4 h-4 shrink-0" />
              <span className="min-w-0 leading-snug">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="rounded-xl bg-white dark:bg-slate-800 px-3 py-2.5 flex items-center gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Personal account activity active</span>
        </div>
      </div>
    </div>
  );

  return (
    <DashboardLayout sidebar={sidebarNav}>
      <style>{`
        @keyframes portalGradientDrift {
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
        .portal-gradient-drift {
          animation: portalGradientDrift 16s ease-in-out infinite alternate;
          will-change: transform;
        }
        aside {
          transition: transform 200ms ease, box-shadow 200ms ease !important;
        }
        html:not(.dark) aside {
          background-color: #ffffff !important;
        }
        aside:hover {
          transform: translateY(-4px) !important;
          box-shadow: 0 22px 30px -8px rgba(37, 99, 235, 0.16), 0 10px 15px -8px rgba(15, 23, 42, 0.12) !important;
        }
        aside > div:hover,
        aside nav:hover,
        aside button:hover {
          border-color: transparent !important;
        }
        .dashboard-embedded-page > div {
          min-height: auto !important;
          background: transparent !important;
          padding-bottom: 0 !important;
        }
        .dashboard-embedded-page > div > header,
        .dashboard-embedded-page > div > div > header,
        .dashboard-embedded-page > div > section > header,
        .dashboard-embedded-page > div > [class*="bg-slate-950"]:first-child,
        .dashboard-embedded-page > div > div:first-child:has(h1),
        .dashboard-embedded-page > div > section:first-child:has(h1) {
          display: none !important;
        }
        .dashboard-embedded-page > div > main {
          padding-top: 1.5rem !important;
          padding-bottom: 0 !important;
          padding-left: 0 !important;
          padding-right: 0 !important;
          max-width: 100% !important;
        }
        @media (min-width: 1024px) {
          .dashboard-embedded-page [class*="grid-cols-4"] {
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          }
        }

        .dashboard-embedded-page main > section > h2 {
          width: fit-content;
          background-color: #ffffff;
          color: #0f172a;
          padding: 0.625rem 1rem;
          border-radius: 1rem;
          border: 1px solid rgba(226, 232, 240, 0.9);
          box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.1),
            0 2px 4px -2px rgba(15, 23, 42, 0.06);
        }
        .dark .dashboard-embedded-page main > section > h2 {
          background-color: #0f172a;
          color: #ffffff;
          border-color: #334155;
        }
      `}</style>

      {/* Top Showcase Banner (Only on standard dashboard tabs) */}
      {dashboardView === "tabs" && (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-indigo-700 to-cyan-600 text-white p-6 sm:p-8 shadow-xl shadow-blue-700/20 border border-blue-400/35 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-700/30 transition-all duration-300">
          <div
            aria-hidden="true"
            className="portal-gradient-drift pointer-events-none absolute -inset-6 bg-[radial-gradient(circle_at_18%_22%,rgba(255,255,255,0.22),transparent_45%),radial-gradient(circle_at_85%_78%,rgba(34,211,238,0.38),transparent_50%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-blue-900/35 via-transparent to-cyan-800/30"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 hover:border-white/60 text-white text-[11px] font-bold uppercase tracking-[0.14em] backdrop-blur-xs shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-950/30 transition-all duration-200 cursor-default">
                <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
                <span>Customer Portal · Personal Workspace</span>
              </span>

              <h1 className="w-fit text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-xs hover:-translate-y-0.5 hover:drop-shadow-[0_10px_18px_rgba(15,23,42,0.28)] transition-all duration-200 cursor-default">
                Welcome back,{" "}
                <span className="text-cyan-200">{customerProfile.name}</span>
              </h1>

              <p className="text-xs sm:text-sm text-blue-50/95 max-w-2xl leading-relaxed">
                Manage your personal orders, live delivery stages, saved
                wishlist, and delivery addresses in one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={handleOpenCartDrawer}
                className="btn-3d inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-500/85 hover:bg-blue-400/95 border border-cyan-200/80 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-cyan-900/20 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-cyan-100" />
                <span>Open Cart ({cartTotalCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setDashboardView("browse")}
                className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-blue-50 text-blue-800 text-xs sm:text-sm font-extrabold shadow-lg shadow-blue-950/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-950/35 transition-all duration-200 cursor-pointer"
              >
                <span>Shop Accessories</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {dashboardView === "productDetail" && selectedProductId && (
        <div className="dashboard-embedded-page space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setDashboardView("browse")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 bg-white hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0" />
              <span>Back to Accessories</span>
            </button>

            <button
              type="button"
              onClick={() => setDashboardView("tabs")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 bg-white hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0" />
              <span>Return to Dashboard</span>
            </button>
          </div>

          <ProductDetailPage
            embedded
            productId={selectedProductId}
            onBackToAccessories={() => setDashboardView("browse")}
            onBuyNowCheckout={() => setDashboardView("checkout")}
          />
        </div>
      )}

      {dashboardView === "compare" && (
        <div className="dashboard-embedded-page">
          <ComparePage
            embedded
            hideHero
            onBackToDashboard={() => setDashboardView("tabs")}
          />
        </div>
      )}

      {dashboardView === "checkout" && (
        <div className="dashboard-embedded-page">
          <CheckoutPage
            embedded
            hideHero
            onContinueShopping={() => setDashboardView("browse")}
            onOrderSuccess={(newOrderId) => {
              setDashboardView("tabs");
              setActiveTab("orders");
              if (newOrderId) setSelectedOrderId(newOrderId);
            }}
            onBackToDashboard={() => setDashboardView("tabs")}
          />
        </div>
      )}

      {dashboardView === "cart" && (
        <div className="dashboard-embedded-page">
          <CartPage
            embedded
            hideHero
            onProceedToCheckout={() => setDashboardView("checkout")}
            onContinueShopping={() => setDashboardView("browse")}
          />
        </div>
      )}

      {dashboardView === "browse" && (
        <div className="dashboard-embedded-page">
          <ProductsPage
            embedded
            hideHero
            onBackToDashboard={() => setDashboardView("tabs")}
          />
        </div>
      )}

      {dashboardView === "tabs" && (
        <>
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="group/stat card-3d min-h-[144px] rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-6 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Personal Orders
                    </p>
                    <p className="text-4xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
                      {orders.length}
                    </p>
                  </div>
                  <span className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/70 group-hover/stat:bg-blue-600 text-blue-600 dark:text-cyan-400 group-hover/stat:text-white flex items-center justify-center shrink-0 group-hover/stat:scale-110 transition-all duration-200 shadow-2xs">
                    <Package className="w-6 h-6" />
                  </span>
                </div>

                <div className="group/stat card-3d min-h-[144px] rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-6 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Saved Wishlist
                    </p>
                    <p className="text-4xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
                      {savedProducts.length}
                    </p>
                  </div>
                  <span className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 group-hover/stat:bg-rose-600 text-rose-600 dark:text-rose-400 group-hover/stat:text-white flex items-center justify-center shrink-0 group-hover/stat:scale-110 transition-all duration-200 shadow-2xs">
                    <Heart className="w-6 h-6" />
                  </span>
                </div>

                <div className="group/stat card-3d min-h-[144px] rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 bg-white dark:bg-slate-900 p-6 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Saved Addresses
                    </p>
                    <p className="text-4xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
                      {mergedAddresses.length}
                    </p>
                  </div>
                  <span className="w-12 h-12 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 group-hover/stat:bg-cyan-600 text-cyan-700 dark:text-cyan-300 group-hover/stat:text-white flex items-center justify-center shrink-0 group-hover/stat:scale-110 transition-all duration-200 shadow-2xs">
                    <MapPin className="w-6 h-6" />
                  </span>
                </div>
              </div>

              {selectedOrder && (
                <div className="card-3d rounded-3xl border border-blue-200/80 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-5 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-blue-100 dark:border-slate-800">
                    <div className="space-y-1.5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-blue-600/10 to-cyan-500/15 dark:from-blue-500/20 dark:to-cyan-400/20 border border-blue-200/80 hover:border-blue-500 dark:border-blue-800/70 dark:hover:border-cyan-400 text-blue-700 dark:text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider shadow-2xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/20 transition-all duration-200 cursor-default">
                        <Sparkles className="w-3 h-3" />
                        <span>Live Order Progress</span>
                      </span>
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        Latest Order Tracking · {selectedOrder.id}
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Placed on {formatDate(selectedOrder.createdAt)} · Current
                        stage:{" "}
                        <strong className="text-blue-700 dark:text-cyan-300">
                          {selectedOrder.status}
                        </strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 hover:border-blue-500 dark:border-slate-700 dark:hover:border-cyan-400 text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white tabular-nums shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/15 transition-all duration-200 cursor-default">
                        {formatCurrency(selectedOrder.total)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("orders")}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-extrabold shadow-sm shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
                      >
                        All Orders →
                      </button>
                    </div>
                  </div>
                  <OrderStageTracker status={selectedOrder.status} />
                </div>
              )}
            </div>
          )}

          {activeTab === "profile" && (
            <form
              onSubmit={handleSaveProfile}
              noValidate
              className="card-3d rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-6 shadow-md hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    My Profile
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Customize your avatar and account name. Email address is
                    locked.
                  </p>
                </div>

                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={handleStartEditProfile}
                    className="btn-3d inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                  Choose Illustrated Avatar
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {AVATAR_OPTIONS.map((av) => {
                    const isSelected =
                      (isEditingProfile
                        ? profileForm.avatarId
                        : customerProfile.avatarId) === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        disabled={!isEditingProfile}
                        onClick={() =>
                          setProfileForm((prev) => ({
                            ...prev,
                            avatarId: av.id,
                          }))
                        }
                        className={`p-3.5 rounded-2xl border text-center shadow-2xs transition-all duration-200 ${isEditingProfile
                            ? "cursor-pointer hover:-translate-y-1 hover:shadow-lg"
                            : "cursor-default opacity-90"
                          } ${isSelected
                            ? "border-2 border-blue-600 bg-white dark:bg-blue-950/50 ring-2 ring-blue-500/20 shadow-md"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-400"
                          }`}
                      >
                        <span className="text-2xl block">{av.emoji}</span>
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                          {av.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="customer-profile-name"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    {isEditingProfile && (
                      <span className="text-[11px] font-semibold text-slate-400">
                        First (2+ chars) & Last (2+ chars)
                      </span>
                    )}
                  </div>
                  <input
                    id="customer-profile-name"
                    type="text"
                    readOnly={!isEditingProfile}
                    value={
                      isEditingProfile ? profileForm.name : customerProfile.name
                    }
                    aria-invalid={showNameError}
                    aria-describedby={
                      showNameError ? "customer-profile-name-error" : undefined
                    }
                    placeholder="Enter first and last name"
                    onChange={(e) => {
                      const val = e.target.value;
                      setProfileForm((prev) => ({ ...prev, name: val }));
                      if (nameTouched) {
                        setNameError(validateFullName(val, "Full name"));
                      }
                    }}
                    onBlur={() => {
                      if (!isEditingProfile) return;
                      setNameTouched(true);
                      setNameError(
                        validateFullName(profileForm.name, "Full name")
                      );
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 dark:text-white transition-all duration-200 ${!isEditingProfile
                        ? "border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-800 cursor-default focus:outline-none"
                        : showNameError
                          ? "border-rose-500 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                          : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      }`}
                  />
                  {showNameError && (
                    <p
                      id="customer-profile-name-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 pt-0.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{nameError}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="customer-profile-email"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      Email Address
                    </label>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                      <Lock className="w-3 h-3" />
                      <span>Read-only</span>
                    </span>
                  </div>
                  <input
                    id="customer-profile-email"
                    type="email"
                    readOnly
                    value={customerProfile.email}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-800 text-sm text-slate-600 dark:text-slate-300 cursor-not-allowed focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {!isEditingProfile ? (
                  <button
                    type="button"
                    onClick={handleStartEditProfile}
                    className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-sm font-semibold shadow-md shadow-blue-600/20 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleCancelEditProfile}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-slate-400 bg-white dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                    <button
                      type="submit"
                      className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-sm font-semibold shadow-md shadow-blue-600/20 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </button>
                  </>
                )}
              </div>
            </form>
          )}

          {activeTab === "orders" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-md hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    My Orders & Tracking ({orders.length})
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Click any order card to inspect its tracking stage in
                    Overview, or write a review for ordered items.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 hover:border-blue-500 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200 cursor-default">
                    Active:{" "}
                    <strong className="text-blue-600 dark:text-cyan-400">
                      {activeOrdersCount}
                    </strong>
                  </span>
                  <span className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 hover:border-blue-500 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200 tabular-nums cursor-default">
                    Total:{" "}
                    <strong className="text-blue-600 dark:text-cyan-400">
                      {formatCurrency(totalOrdersSpend)}
                    </strong>
                  </span>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="group/empty card-3d rounded-3xl border-2 border-blue-200/80 dark:border-slate-800 hover:border-blue-500/80 bg-white dark:bg-slate-900 p-10 sm:p-12 text-center space-y-4 shadow-md hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-200">
                  <span className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 group-hover/empty:bg-blue-600 dark:bg-blue-950/70 dark:group-hover/empty:bg-blue-600 text-blue-600 group-hover/empty:text-white dark:text-cyan-300 flex items-center justify-center shadow-xs transition-colors duration-200">
                    <Package className="w-7 h-7" />
                  </span>
                  <div className="space-y-1">
                    <p className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
                      No orders for {customerProfile.name} yet
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      Start exploring accessories to place your first order and
                      track live delivery stages here.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDashboardView("browse")}
                    className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
                  >
                    <span>Browse accessories to place an order</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                orders.map((order) => {
                  const canCancel =
                    order.status !== "Delivered" &&
                    order.status !== "Cancelled";
                  const isSelected = selectedOrder?.id === order.id;

                  return (
                    <div
                      key={order.id}
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`card-3d rounded-3xl border-2 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 cursor-pointer shadow-md hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-200 ${isSelected
                          ? "border-blue-500/80 dark:border-cyan-400/70 ring-2 ring-blue-500/15"
                          : "border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-cyan-400/60"
                        }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="px-2.5 py-1 rounded-lg bg-blue-600/10 dark:bg-blue-500/20 text-blue-700 dark:text-cyan-300 text-xs font-extrabold tracking-wide">
                              {order.id}
                            </span>
                            <span
                              className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all duration-200 cursor-default ${order.status === "Cancelled"
                                  ? "bg-rose-50 text-rose-700 border-rose-200 hover:border-rose-400 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70 dark:hover:border-rose-500 shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-rose-600/15"
                                  : "bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/70 dark:text-cyan-300 dark:border-blue-800/70"
                                }`}
                            >
                              {order.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                            <span>{formatDate(order.createdAt)}</span>
                            {order.shippingMethod && (
                              <span className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                                <Truck className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 shrink-0" />
                                <span>{order.shippingMethod}</span>
                              </span>
                            )}
                            {order.paymentMethod && (
                              <span className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                                <CreditCard className="w-3.5 h-3.5 text-cyan-700 dark:text-cyan-300 shrink-0" />
                                <span>{order.paymentMethod}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-base font-extrabold text-blue-700 dark:text-cyan-300 tabular-nums shadow-2xs">
                            {formatCurrency(order.total)}
                          </span>
                          {canCancel && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPendingOrderCancel(order);
                              }}
                              className="px-3.5 py-2 rounded-xl border border-rose-300 dark:border-rose-800/70 hover:border-rose-500 bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      </div>

                      <OrderStageTracker status={order.status} />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {(order.items || []).map((item, idx) => (
                          <div
                            key={`${order.id}-${item.id}-${idx}`}
                            className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 hover:border-blue-500/70 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-800 text-xs shadow-2xs hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/10 transition-all duration-200"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={item.thumbnail}
                                alt={item.title}
                                className="w-12 h-12 object-contain rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shrink-0 hover:-translate-y-0.5 hover:scale-105 hover:shadow-md transition-all duration-200"
                              />
                              <div className="min-w-0 space-y-1">
                                <p className="font-bold text-slate-900 dark:text-white truncate">
                                  {item.title}
                                </p>
                                <p className="text-slate-500 dark:text-slate-400">
                                  Qty {item.quantity} ×{" "}
                                  {formatCurrency(item.price)}
                                </p>
                              </div>
                            </div>
                            <span className="font-extrabold text-slate-800 dark:text-slate-200 tabular-nums shrink-0">
                              {formatCurrency(
                                (Number(item.price) || 0) *
                                (item.quantity || 1)
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === "wishlist" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-md hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Saved Wishlist ({savedProducts.length})
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Quickly move bookmarked accessories into your cart or manage
                    your saved list.
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-800/70 text-xs font-bold text-rose-700 dark:text-rose-300 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-600/15 transition-all duration-200 cursor-default">
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  <span>{savedProducts.length} Bookmarked</span>
                </span>
              </div>

              {savedProducts.length === 0 ? (
                <div className="group/empty card-3d rounded-3xl border-2 border-blue-200/80 dark:border-slate-800 hover:border-blue-500/80 bg-white dark:bg-slate-900 p-10 sm:p-12 text-center space-y-4 shadow-md hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-200">
                  <span className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 group-hover/empty:bg-rose-600 dark:bg-rose-950/60 dark:group-hover/empty:bg-rose-600 text-rose-600 group-hover/empty:text-white dark:text-rose-400 flex items-center justify-center shadow-xs transition-colors duration-200">
                    <Heart className="w-7 h-7" />
                  </span>
                  <div className="space-y-1">
                    <p className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
                      No items in your wishlist
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      Bookmark your favorite chargers, cases, and audio gear to
                      save them for later.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDashboardView("browse")}
                    className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
                  >
                    <span>Explore mobile accessories</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {savedProducts.map((item) => (
                    <ProductCard key={item.id} product={item} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "addresses" && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-md hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Saved Addresses ({mergedAddresses.length})
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Add new delivery addresses, edit existing details, set a
                    default address, or delete addresses with confirmation.
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/70 border border-blue-200/80 dark:border-blue-800/70 text-xs font-bold text-blue-700 dark:text-cyan-300 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200 cursor-default">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{mergedAddresses.length} Saved</span>
                </span>
              </div>

              {mergedAddresses.length === 0 ? (
                <div className="card-3d rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 bg-white dark:bg-slate-900 p-10 text-center space-y-2 shadow-md hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-200">
                  <p className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    No saved addresses yet
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    Use the form below to add your first delivery address.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mergedAddresses.map((addr) => {
                    const isEditingThis = editingAddressId === addr.id;

                    return (
                      <div
                        key={addr.id}
                        className={`card-3d rounded-3xl border-2 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 shadow-md hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-200 ${addr.isDefault
                            ? "border-blue-500/70 dark:border-cyan-400/60"
                            : "border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70"
                          }`}
                      >
                        {isEditingThis ? (
                          <form
                            onSubmit={handleSaveEditedAddress}
                            noValidate
                            className="space-y-3.5"
                          >
                            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                                Edit Address Details
                              </span>
                              {addr.isDefault && (
                                <span className="px-2.5 py-0.5 rounded-lg bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-cyan-300 text-[11px] font-bold">
                                  Default
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label
                                  htmlFor={`edit-addr-label-${addr.id}`}
                                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                                >
                                  Address Label{" "}
                                  <span className="text-rose-500">*</span>
                                </label>
                                <input
                                  id={`edit-addr-label-${addr.id}`}
                                  type="text"
                                  value={editAddressForm.label}
                                  placeholder="Enter address label"
                                  aria-invalid={Boolean(
                                    editAddressTouched.label &&
                                    editAddressErrors.label
                                  )}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setEditAddressForm((p) => ({
                                      ...p,
                                      label: val,
                                    }));
                                    if (editAddressTouched.label) {
                                      setEditAddressErrors(
                                        validateAddressFields(
                                          { ...editAddressForm, label: val },
                                          "Recipient full name"
                                        )
                                      );
                                    }
                                  }}
                                  onBlur={() => {
                                    setEditAddressTouched((t) => ({
                                      ...t,
                                      label: true,
                                    }));
                                    setEditAddressErrors(
                                      validateAddressFields(
                                        editAddressForm,
                                        "Recipient full name"
                                      )
                                    );
                                  }}
                                  className={`w-full px-3 py-2 rounded-xl border bg-white dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 ${editAddressTouched.label &&
                                      editAddressErrors.label
                                      ? "border-rose-500 focus:ring-rose-500"
                                      : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                                    }`}
                                />
                                {editAddressTouched.label &&
                                  editAddressErrors.label && (
                                    <p
                                      role="alert"
                                      className="flex items-start gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                                    >
                                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                      <span>{editAddressErrors.label}</span>
                                    </p>
                                  )}
                              </div>

                              <div className="space-y-1">
                                <label
                                  htmlFor={`edit-addr-recipient-${addr.id}`}
                                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                                >
                                  Recipient Full Name{" "}
                                  <span className="text-rose-500">*</span>
                                </label>
                                <input
                                  id={`edit-addr-recipient-${addr.id}`}
                                  type="text"
                                  value={editAddressForm.recipient}
                                  placeholder="Enter recipient full name"
                                  aria-invalid={Boolean(
                                    editAddressTouched.recipient &&
                                    editAddressErrors.recipient
                                  )}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setEditAddressForm((p) => ({
                                      ...p,
                                      recipient: val,
                                    }));
                                    if (editAddressTouched.recipient) {
                                      setEditAddressErrors(
                                        validateAddressFields(
                                          {
                                            ...editAddressForm,
                                            recipient: val,
                                          },
                                          "Recipient full name"
                                        )
                                      );
                                    }
                                  }}
                                  onBlur={() => {
                                    setEditAddressTouched((t) => ({
                                      ...t,
                                      recipient: true,
                                    }));
                                    setEditAddressErrors(
                                      validateAddressFields(
                                        editAddressForm,
                                        "Recipient full name"
                                      )
                                    );
                                  }}
                                  className={`w-full px-3 py-2 rounded-xl border bg-white dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 ${editAddressTouched.recipient &&
                                      editAddressErrors.recipient
                                      ? "border-rose-500 focus:ring-rose-500"
                                      : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                                    }`}
                                />
                                {editAddressTouched.recipient &&
                                  editAddressErrors.recipient && (
                                    <p
                                      role="alert"
                                      className="flex items-start gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                                    >
                                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                      <span>{editAddressErrors.recipient}</span>
                                    </p>
                                  )}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label
                                htmlFor={`edit-addr-street-${addr.id}`}
                                className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                              >
                                Street Address{" "}
                                <span className="text-rose-500">*</span>
                              </label>
                              <input
                                id={`edit-addr-street-${addr.id}`}
                                type="text"
                                value={editAddressForm.street}
                                placeholder="Enter street address"
                                aria-invalid={Boolean(
                                  editAddressTouched.street &&
                                  editAddressErrors.street
                                )}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setEditAddressForm((p) => ({
                                    ...p,
                                    street: val,
                                  }));
                                  if (editAddressTouched.street) {
                                    setEditAddressErrors(
                                      validateAddressFields(
                                        { ...editAddressForm, street: val },
                                        "Recipient full name"
                                      )
                                    );
                                  }
                                }}
                                onBlur={() => {
                                  setEditAddressTouched((t) => ({
                                    ...t,
                                    street: true,
                                  }));
                                  setEditAddressErrors(
                                    validateAddressFields(
                                      editAddressForm,
                                      "Recipient full name"
                                    )
                                  );
                                }}
                                className={`w-full px-3 py-2 rounded-xl border bg-white dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 ${editAddressTouched.street &&
                                    editAddressErrors.street
                                    ? "border-rose-500 focus:ring-rose-500"
                                    : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                                  }`}
                              />
                              {editAddressTouched.street &&
                                editAddressErrors.street && (
                                  <p
                                    role="alert"
                                    className="flex items-start gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                                  >
                                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                    <span>{editAddressErrors.street}</span>
                                  </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="space-y-1">
                                <label
                                  htmlFor={`edit-addr-city-${addr.id}`}
                                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                                >
                                  City <span className="text-rose-500">*</span>
                                </label>
                                <input
                                  id={`edit-addr-city-${addr.id}`}
                                  type="text"
                                  value={editAddressForm.city}
                                  placeholder="Enter city"
                                  aria-invalid={Boolean(
                                    editAddressTouched.city &&
                                    editAddressErrors.city
                                  )}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setEditAddressForm((p) => ({
                                      ...p,
                                      city: val,
                                    }));
                                    if (editAddressTouched.city) {
                                      setEditAddressErrors(
                                        validateAddressFields(
                                          { ...editAddressForm, city: val },
                                          "Recipient full name"
                                        )
                                      );
                                    }
                                  }}
                                  onBlur={() => {
                                    setEditAddressTouched((t) => ({
                                      ...t,
                                      city: true,
                                    }));
                                    setEditAddressErrors(
                                      validateAddressFields(
                                        editAddressForm,
                                        "Recipient full name"
                                      )
                                    );
                                  }}
                                  className={`w-full px-3 py-2 rounded-xl border bg-white dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 ${editAddressTouched.city &&
                                      editAddressErrors.city
                                      ? "border-rose-500 focus:ring-rose-500"
                                      : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                                    }`}
                                />
                                {editAddressTouched.city &&
                                  editAddressErrors.city && (
                                    <p
                                      role="alert"
                                      className="flex items-start gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                                    >
                                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                      <span>{editAddressErrors.city}</span>
                                    </p>
                                  )}
                              </div>

                              <div className="space-y-1">
                                <label
                                  htmlFor={`edit-addr-state-${addr.id}`}
                                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                                >
                                  State / Region{" "}
                                  <span className="text-rose-500">*</span>
                                </label>
                                <input
                                  id={`edit-addr-state-${addr.id}`}
                                  type="text"
                                  value={editAddressForm.state}
                                  placeholder="Enter state or region"
                                  aria-invalid={Boolean(
                                    editAddressTouched.state &&
                                    editAddressErrors.state
                                  )}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setEditAddressForm((p) => ({
                                      ...p,
                                      state: val,
                                    }));
                                    if (editAddressTouched.state) {
                                      setEditAddressErrors(
                                        validateAddressFields(
                                          { ...editAddressForm, state: val },
                                          "Recipient full name"
                                        )
                                      );
                                    }
                                  }}
                                  onBlur={() => {
                                    setEditAddressTouched((t) => ({
                                      ...t,
                                      state: true,
                                    }));
                                    setEditAddressErrors(
                                      validateAddressFields(
                                        editAddressForm,
                                        "Recipient full name"
                                      )
                                    );
                                  }}
                                  className={`w-full px-3 py-2 rounded-xl border bg-white dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 ${editAddressTouched.state &&
                                      editAddressErrors.state
                                      ? "border-rose-500 focus:ring-rose-500"
                                      : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                                    }`}
                                />
                                {editAddressTouched.state &&
                                  editAddressErrors.state && (
                                    <p
                                      role="alert"
                                      className="flex items-start gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                                    >
                                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                      <span>{editAddressErrors.state}</span>
                                    </p>
                                  )}
                              </div>

                              <div className="space-y-1">
                                <label
                                  htmlFor={`edit-addr-postal-${addr.id}`}
                                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                                >
                                  Postal / ZIP Code{" "}
                                  <span className="text-rose-500">*</span>
                                </label>
                                <input
                                  id={`edit-addr-postal-${addr.id}`}
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={6}
                                  value={editAddressForm.postalCode}
                                  placeholder="Enter 6-digit postal code"
                                  aria-invalid={Boolean(
                                    editAddressTouched.postalCode &&
                                    editAddressErrors.postalCode
                                  )}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setEditAddressForm((p) => ({
                                      ...p,
                                      postalCode: val,
                                    }));
                                    if (editAddressTouched.postalCode) {
                                      setEditAddressErrors(
                                        validateAddressFields(
                                          {
                                            ...editAddressForm,
                                            postalCode: val,
                                          },
                                          "Recipient full name"
                                        )
                                      );
                                    }
                                  }}
                                  onBlur={() => {
                                    setEditAddressTouched((t) => ({
                                      ...t,
                                      postalCode: true,
                                    }));
                                    setEditAddressErrors(
                                      validateAddressFields(
                                        editAddressForm,
                                        "Recipient full name"
                                      )
                                    );
                                  }}
                                  className={`w-full px-3 py-2 rounded-xl border bg-white dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 ${editAddressTouched.postalCode &&
                                      editAddressErrors.postalCode
                                      ? "border-rose-500 focus:ring-rose-500"
                                      : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                                    }`}
                                />
                                {editAddressTouched.postalCode &&
                                  editAddressErrors.postalCode && (
                                    <p
                                      role="alert"
                                      className="flex items-start gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                                    >
                                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                      <span>
                                        {editAddressErrors.postalCode}
                                      </span>
                                    </p>
                                  )}
                              </div>
                            </div>

                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                              <input
                                type="checkbox"
                                checked={Boolean(editAddressForm.isDefault)}
                                onChange={(e) =>
                                  setEditAddressForm((p) => ({
                                    ...p,
                                    isDefault: e.target.checked,
                                  }))
                                }
                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span>Set as default delivery address</span>
                            </label>

                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                              <button
                                type="button"
                                onClick={handleCancelEditAddress}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                              <button
                                type="submit"
                                className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-sm hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Save Address</span>
                              </button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                                {addr.label}
                              </span>
                              {addr.isDefault && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-cyan-300 text-[11px] font-bold shadow-2xs">
                                  <Star className="w-3 h-3 fill-current" />
                                  <span>Default Address</span>
                                </span>
                              )}
                            </div>

                            <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              <p className="font-bold text-slate-800 dark:text-slate-100">
                                {addr.recipient}
                              </p>
                              <p>{addr.street}</p>
                              <p>
                                {addr.city}
                                {addr.state ? `, ${addr.state}` : ""}
                                {addr.postalCode
                                  ? ` — ${addr.postalCode}`
                                  : ""}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                              {!addr.isDefault && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSetDefaultAddressAction(addr)
                                  }
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800/70 bg-white hover:bg-blue-50 dark:bg-slate-800 dark:hover:bg-blue-900/70 text-blue-700 dark:text-cyan-300 font-bold hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
                                >
                                  <Star className="w-3.5 h-3.5" />
                                  <span>Set as Default</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleStartEditAddress(addr)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-400 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                                <span>Edit Address</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setPendingAddressDelete(addr)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800/70 hover:border-rose-400 bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete Address</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <form
                onSubmit={handleAddAddressSubmit}
                noValidate
                className="card-3d rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-5 shadow-md hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-600/15 transition-all duration-200"
              >
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Add New Address
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="add-addr-label"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      Address Label <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="add-addr-label"
                      type="text"
                      value={addAddressForm.label}
                      placeholder="Enter address label"
                      aria-invalid={Boolean(
                        addAddressTouched.label && addAddressErrors.label
                      )}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAddAddressForm((p) => ({ ...p, label: val }));
                        if (addAddressTouched.label) {
                          setAddAddressErrors(
                            validateAddressFields(
                              { ...addAddressForm, label: val },
                              "Recipient full name"
                            )
                          );
                        }
                      }}
                      onBlur={() => {
                        setAddAddressTouched((t) => ({ ...t, label: true }));
                        setAddAddressErrors(
                          validateAddressFields(
                            addAddressForm,
                            "Recipient full name"
                          )
                        );
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 ${addAddressTouched.label && addAddressErrors.label
                          ? "border-rose-500 focus:ring-rose-500"
                          : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                        }`}
                    />
                    {addAddressTouched.label && addAddressErrors.label && (
                      <p
                        role="alert"
                        className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{addAddressErrors.label}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="add-addr-recipient"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      Recipient Full Name{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="add-addr-recipient"
                      type="text"
                      value={addAddressForm.recipient}
                      placeholder="Enter recipient full name"
                      aria-invalid={Boolean(
                        addAddressTouched.recipient &&
                        addAddressErrors.recipient
                      )}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAddAddressForm((p) => ({ ...p, recipient: val }));
                        if (addAddressTouched.recipient) {
                          setAddAddressErrors(
                            validateAddressFields(
                              { ...addAddressForm, recipient: val },
                              "Recipient full name"
                            )
                          );
                        }
                      }}
                      onBlur={() => {
                        setAddAddressTouched((t) => ({
                          ...t,
                          recipient: true,
                        }));
                        setAddAddressErrors(
                          validateAddressFields(
                            addAddressForm,
                            "Recipient full name"
                          )
                        );
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 ${addAddressTouched.recipient &&
                          addAddressErrors.recipient
                          ? "border-rose-500 focus:ring-rose-500"
                          : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                        }`}
                    />
                    {addAddressTouched.recipient &&
                      addAddressErrors.recipient && (
                        <p
                          role="alert"
                          className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{addAddressErrors.recipient}</span>
                        </p>
                      )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="add-addr-street"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    Street Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="add-addr-street"
                    type="text"
                    value={addAddressForm.street}
                    placeholder="Enter street address"
                    aria-invalid={Boolean(
                      addAddressTouched.street && addAddressErrors.street
                    )}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAddAddressForm((p) => ({ ...p, street: val }));
                      if (addAddressTouched.street) {
                        setAddAddressErrors(
                          validateAddressFields(
                            { ...addAddressForm, street: val },
                            "Recipient full name"
                          )
                        );
                      }
                    }}
                    onBlur={() => {
                      setAddAddressTouched((t) => ({ ...t, street: true }));
                      setAddAddressErrors(
                        validateAddressFields(
                          addAddressForm,
                          "Recipient full name"
                        )
                      );
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 ${addAddressTouched.street && addAddressErrors.street
                        ? "border-rose-500 focus:ring-rose-500"
                        : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                      }`}
                  />
                  {addAddressTouched.street && addAddressErrors.street && (
                    <p
                      role="alert"
                      className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{addAddressErrors.street}</span>
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="add-addr-city"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      City <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="add-addr-city"
                      type="text"
                      value={addAddressForm.city}
                      placeholder="Enter city"
                      aria-invalid={Boolean(
                        addAddressTouched.city && addAddressErrors.city
                      )}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAddAddressForm((p) => ({ ...p, city: val }));
                        if (addAddressTouched.city) {
                          setAddAddressErrors(
                            validateAddressFields(
                              { ...addAddressForm, city: val },
                              "Recipient full name"
                            )
                          );
                        }
                      }}
                      onBlur={() => {
                        setAddAddressTouched((t) => ({ ...t, city: true }));
                        setAddAddressErrors(
                          validateAddressFields(
                            addAddressForm,
                            "Recipient full name"
                          )
                        );
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 ${addAddressTouched.city && addAddressErrors.city
                          ? "border-rose-500 focus:ring-rose-500"
                          : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                        }`}
                    />
                    {addAddressTouched.city && addAddressErrors.city && (
                      <p
                        role="alert"
                        className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{addAddressErrors.city}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="add-addr-state"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      State / Region <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="add-addr-state"
                      type="text"
                      value={addAddressForm.state}
                      placeholder="Enter state or region"
                      aria-invalid={Boolean(
                        addAddressTouched.state && addAddressErrors.state
                      )}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAddAddressForm((p) => ({ ...p, state: val }));
                        if (addAddressTouched.state) {
                          setAddAddressErrors(
                            validateAddressFields(
                              { ...addAddressForm, state: val },
                              "Recipient full name"
                            )
                          );
                        }
                      }}
                      onBlur={() => {
                        setAddAddressTouched((t) => ({ ...t, state: true }));
                        setAddAddressErrors(
                          validateAddressFields(
                            addAddressForm,
                            "Recipient full name"
                          )
                        );
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 ${addAddressTouched.state && addAddressErrors.state
                          ? "border-rose-500 focus:ring-rose-500"
                          : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                        }`}
                    />
                    {addAddressTouched.state && addAddressErrors.state && (
                      <p
                        role="alert"
                        className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{addAddressErrors.state}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="add-addr-postal"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      Postal / ZIP Code <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="add-addr-postal"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={addAddressForm.postalCode}
                      placeholder="Enter 6-digit postal code"
                      aria-invalid={Boolean(
                        addAddressTouched.postalCode &&
                        addAddressErrors.postalCode
                      )}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAddAddressForm((p) => ({
                          ...p,
                          postalCode: val,
                        }));
                        if (addAddressTouched.postalCode) {
                          setAddAddressErrors(
                            validateAddressFields(
                              { ...addAddressForm, postalCode: val },
                              "Recipient full name"
                            )
                          );
                        }
                      }}
                      onBlur={() => {
                        setAddAddressTouched((t) => ({
                          ...t,
                          postalCode: true,
                        }));
                        setAddAddressErrors(
                          validateAddressFields(
                            addAddressForm,
                            "Recipient full name"
                          )
                        );
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 ${addAddressTouched.postalCode &&
                          addAddressErrors.postalCode
                          ? "border-rose-500 focus:ring-rose-500"
                          : "border-slate-300 dark:border-slate-700 focus:ring-blue-500"
                        }`}
                    />
                    {addAddressTouched.postalCode &&
                      addAddressErrors.postalCode && (
                        <p
                          role="alert"
                          className="flex items-start gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{addAddressErrors.postalCode}</span>
                        </p>
                      )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(addAddressForm.isDefault)}
                      onChange={(e) =>
                        setAddAddressForm((p) => ({
                          ...p,
                          isDefault: e.target.checked,
                        }))
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>Set as default delivery address</span>
                  </label>

                  <button
                    type="submit"
                    className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Save Address</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="card-3d rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-blue-500/80 dark:hover:border-cyan-400/70 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-4 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/15 transition-all duration-200">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Account & Session Settings
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                All profile, order, and wishlist updates are saved locally for
                your account in this browser.
              </p>
              <button
                type="button"
                onClick={() => dispatch(signOutDemo())}
                className="btn-3d inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out of Account</span>
              </button>
            </div>
          )}
        </>
      )}


      {pendingOrderCancel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-cancel-popup-title"
          onClick={() => setPendingOrderCancel(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-3d relative w-full max-w-md rounded-3xl border border-rose-400/60 dark:border-rose-500/50 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5"
          >
            <button
              type="button"
              aria-label="Close cancel order popup"
              onClick={() => setPendingOrderCancel(null)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-500 flex items-center justify-center shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 absolute top-4 right-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 to-red-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/35">
                <AlertCircle className="w-7 h-7" />
              </span>
              <h2
                id="order-cancel-popup-title"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
              >
                Cancel Order?
              </h2>
            </div>

            <div className="rounded-2xl border border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 p-4 text-center text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300">
              Are you sure you want to cancel order{" "}
              <strong className="font-extrabold">
                {pendingOrderCancel.id}
              </strong>{" "}
              ({formatCurrency(pendingOrderCancel.total)})?
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPendingOrderCancel(null)}
                className="flex-1 py-3 rounded-full border border-slate-300 dark:border-slate-700 hover:border-slate-400 bg-white dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmOrderCancel}
                className="btn-3d flex-1 py-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold shadow-lg shadow-rose-600/25 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingAddressDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="address-delete-popup-title"
          onClick={() => setPendingAddressDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-3d relative w-full max-w-md rounded-3xl border border-rose-400/60 dark:border-rose-500/50 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5"
          >
            <button
              type="button"
              aria-label="Close delete address popup"
              onClick={() => setPendingAddressDelete(null)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-500 flex items-center justify-center shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 absolute top-4 right-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 to-red-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/35">
                <Trash2 className="w-7 h-7" />
              </span>
              <h2
                id="address-delete-popup-title"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white"
              >
                Delete Saved Address?
              </h2>
            </div>

            <div className="rounded-2xl border border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 p-4 text-center text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300">
              Are you sure you want to delete{" "}
              <strong className="font-extrabold">
                {pendingAddressDelete.label}
              </strong>{" "}
              ({pendingAddressDelete.street}, {pendingAddressDelete.city})?
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPendingAddressDelete(null)}
                className="flex-1 py-3 rounded-full border border-slate-300 dark:border-slate-700 hover:border-slate-400 bg-white dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAddressDelete}
                className="btn-3d flex-1 py-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold shadow-lg shadow-rose-600/25 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {popup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-popup-title"
          onClick={() => setPopup(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-fade-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`card-3d relative w-full max-w-md rounded-3xl border bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5 ${popup.type === "error"
                ? "border-rose-400/60 dark:border-rose-500/50 shadow-rose-950/35"
                : "border-blue-400/50 dark:border-cyan-400/40 shadow-blue-950/40"
              }`}
          >
            <button
              type="button"
              aria-label="Close popup notification"
              onClick={() => setPopup(null)}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-500 flex items-center justify-center shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 absolute top-4 right-4 cursor-pointer"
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
                id="profile-popup-title"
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

function OrderStageTracker({ status }) {
  if (status === "Cancelled") {
    return (
      <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 hover:border-rose-400 dark:border-rose-800 dark:hover:border-rose-500 text-xs font-semibold text-rose-700 dark:text-rose-300 shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-rose-600/15 transition-all duration-200 cursor-default">
        Status: Order Cancelled
      </div>
    );
  }

  const activeIdx = Math.max(0, ORDER_STAGES.indexOf(status));
  const progressPercent =
    ORDER_STAGES.length > 1
      ? Math.round((activeIdx / (ORDER_STAGES.length - 1)) * 100)
      : 0;

  return (
    <div className="space-y-3.5">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
          <span>
            Step {activeIdx + 1} of {ORDER_STAGES.length}
          </span>
          <span className="text-blue-600 dark:text-cyan-400 tabular-nums">
            {progressPercent}% Complete
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
          <div
            style={{ width: `${Math.max(progressPercent, 12)}%` }}
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 transition-all duration-300"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
        {ORDER_STAGES.map((stage, idx) => {
          const completed = idx <= activeIdx;
          const isCurrent = idx === activeIdx;
          return (
            <div
              key={stage}
              className={`p-2.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 bg-white dark:bg-slate-900 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 ${isCurrent
                  ? "border-blue-600 text-blue-900 dark:text-cyan-200 ring-2 ring-blue-500/25 shadow-sm"
                  : completed
                    ? "border-blue-300/90 text-blue-700 dark:border-blue-800/70 dark:text-cyan-300"
                    : "border-slate-200 dark:border-slate-800 text-slate-400 hover:border-blue-300"
                }`}
            >
              {completed ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-cyan-400" />
              ) : (
                <Clock className="w-3.5 h-3.5 shrink-0 opacity-40" />
              )}
              <span className="truncate">{stage}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
