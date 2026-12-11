import { createSlice } from "@reduxjs/toolkit";

const PORTAL_STORAGE_KEY = "oma_portal_state_v1";

export const CARTOON_AVATARS = [
  {
    id: "sky-bot",
    label: "Sky Bot",
    emoji: "🤖",
    bgClass: "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300",
  },
  {
    id: "spark-fox",
    label: "Spark Fox",
    emoji: "🦊",
    bgClass: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  },
  {
    id: "astro-cat",
    label: "Astro Cat",
    emoji: "🐱",
    bgClass: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300",
  },
  {
    id: "turbo-owl",
    label: "Turbo Owl",
    emoji: "🦉",
    bgClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  },
];

const defaultPortalState = {
  theme: "light", // 'light' | 'dark'
  profile: {
    name: "Demo Buyer",
    email: "buyer.demo@example.com",
    city: "Mumbai",
    address: "14 Demo Tech Lane, Sample Block",
    avatarId: "sky-bot",
  },
  wishlistIds: [],
  orders: [
    {
      id: "ORD-DEMO-1001",
      createdAt: "2026-12-01T10:30:00.000Z",
      customerName: "Demo Buyer",
      city: "Mumbai",
      status: "Delivered",
      couponCode: "GEAR10",
      subtotal: 49.98,
      discount: 5.0,
      total: 44.98,
      items: [
        {
          id: "sample-1",
          title: "Braided USB-C Fast Cable",
          brand: "VoltCore",
          price: 14.99,
          quantity: 1,
          thumbnail:
            "https://cdn.dummyjson.com/product-images/mobile-accessories/3m-extensible-cable/thumbnail.webp",
        },
        {
          id: "sample-2",
          title: "Magnetic Wireless Power Bank",
          brand: "VoltCore",
          price: 34.99,
          quantity: 1,
          thumbnail:
            "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp",
        },
      ],
    },
  ],
  coupons: [
    { code: "GEAR10", discountPercent: 10, active: true },
    { code: "CHARGE15", discountPercent: 15, active: true },
  ],
  appliedCouponCode: "",
};

const loadPortalState = () => {
  try {
    const raw = localStorage.getItem(PORTAL_STORAGE_KEY);
    if (!raw) return defaultPortalState;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaultPortalState;

    return {
      theme: parsed.theme === "dark" ? "dark" : "light",
      profile: {
        ...defaultPortalState.profile,
        ...(parsed.profile && typeof parsed.profile === "object"
          ? parsed.profile
          : {}),
      },
      wishlistIds: Array.isArray(parsed.wishlistIds) ? parsed.wishlistIds : [],
      orders: Array.isArray(parsed.orders)
        ? parsed.orders
        : defaultPortalState.orders,
      coupons:
        Array.isArray(parsed.coupons) && parsed.coupons.length > 0
          ? parsed.coupons
          : defaultPortalState.coupons,
      appliedCouponCode:
        typeof parsed.appliedCouponCode === "string"
          ? parsed.appliedCouponCode
          : "",
    };
  } catch {
    return defaultPortalState;
  }
};

const savePortalState = (state) => {
  try {
    localStorage.setItem(
      PORTAL_STORAGE_KEY,
      JSON.stringify({
        theme: state.theme,
        profile: state.profile,
        wishlistIds: state.wishlistIds,
        orders: state.orders,
        coupons: state.coupons,
        appliedCouponCode: state.appliedCouponCode,
      })
    );
  } catch {
    // Ignore storage errors
  }
};

const portalSlice = createSlice({
  name: "portal",
  initialState: loadPortalState(),
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      savePortalState(state);
    },
    setTheme: (state, action) => {
      state.theme = action.payload === "dark" ? "dark" : "light";
      savePortalState(state);
    },
    updateProfile: (state, action) => {
      state.profile = {
        ...state.profile,
        ...(action.payload || {}),
      };
      savePortalState(state);
    },
    toggleWishlist: (state, action) => {
      const id =
        typeof action.payload === "object" && action.payload !== null
          ? action.payload.id
          : action.payload;
      if (typeof id === "undefined") return;
      const exists = state.wishlistIds.includes(id);
      state.wishlistIds = exists
        ? state.wishlistIds.filter((itemId) => itemId !== id)
        : [id, ...state.wishlistIds];
      savePortalState(state);
    },
    applyCoupon: (state, action) => {
      const code = String(action.payload || "")
        .trim()
        .toUpperCase();
      if (!code) {
        state.appliedCouponCode = "";
        savePortalState(state);
        return;
      }
      const match = state.coupons.find(
        (c) => c.active && c.code.toUpperCase() === code
      );
      if (match) {
        state.appliedCouponCode = match.code;
        savePortalState(state);
      }
    },
    clearCoupon: (state) => {
      state.appliedCouponCode = "";
      savePortalState(state);
    },
    addCouponDemo: (state, action) => {
      const code = String(action.payload?.code || "")
        .trim()
        .toUpperCase();
      const discountPercent = Math.min(
        70,
        Math.max(1, Number(action.payload?.discountPercent) || 10)
      );
      if (!code) return;
      const existingIndex = state.coupons.findIndex((c) => c.code === code);
      if (existingIndex >= 0) {
        state.coupons[existingIndex] = { code, discountPercent, active: true };
      } else {
        state.coupons.push({ code, discountPercent, active: true });
      }
      savePortalState(state);
    },
    toggleCouponActive: (state, action) => {
      const code = action.payload;
      state.coupons = state.coupons.map((c) =>
        c.code === code ? { ...c, active: !c.active } : c
      );
      if (
        state.appliedCouponCode === code &&
        state.coupons.find((c) => c.code === code && !c.active)
      ) {
        state.appliedCouponCode = "";
      }
      savePortalState(state);
    },
    placeSimulatedOrder: (state, action) => {
      const { items = [], customerName, city } = action.payload || {};
      if (!Array.isArray(items) || items.length === 0) return;

      const normalizedItems = items.map((item) => ({
        id: item.id,
        title: item.title,
        brand: item.brand || "VoltCore",
        price: Number(item.price) || 0,
        quantity: Math.max(1, Number.parseInt(item.quantity, 10) || 1),
        thumbnail: item.thumbnail,
      }));

      const subtotal = normalizedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const activeCoupon = state.coupons.find(
        (c) => c.active && c.code === state.appliedCouponCode
      );
      const discount = activeCoupon
        ? Number(((subtotal * activeCoupon.discountPercent) / 100).toFixed(2))
        : 0;
      const total = Number(Math.max(0, subtotal - discount).toFixed(2));

      const order = {
        id: `ORD-DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
        createdAt: new Date().toISOString(),
        customerName:
          (customerName || "").trim() || state.profile.name || "Demo Buyer",
        city: (city || "").trim() || state.profile.city || "Mumbai",
        status: "Processing",
        couponCode: activeCoupon ? activeCoupon.code : "",
        subtotal: Number(subtotal.toFixed(2)),
        discount,
        total,
        items: normalizedItems,
      };

      state.orders.unshift(order);
      state.appliedCouponCode = "";
      savePortalState(state);
    },
    updateOrderStatusDemo: (state, action) => {
      const { orderId, status } = action.payload || {};
      state.orders = state.orders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      );
      savePortalState(state);
    },
  },
});

export const {
  toggleTheme,
  setTheme,
  updateProfile,
  toggleWishlist,
  applyCoupon,
  clearCoupon,
  addCouponDemo,
  toggleCouponActive,
  placeSimulatedOrder,
  updateOrderStatusDemo,
} = portalSlice.actions;

export default portalSlice.reducer;