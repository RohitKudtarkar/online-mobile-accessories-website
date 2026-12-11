import { createSlice } from "@reduxjs/toolkit";
import { readStorage, writeStorage } from "../utils/storage";

const ORDER_STATE_KEY = "oma_orders_v2";

export const ORDER_STAGES = [
  "Order Placed",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const defaultCoupons = [
  { code: "GEAR10", discountPercent: 10, minOrder: 0, description: "10% off accessories", active: true },
  { code: "CHARGE15", discountPercent: 15, minOrder: 0, description: "15% off power & audio", active: true },
  { code: "TECH15", discountPercent: 15, minOrder: 50, description: "15% off demo order (min $50.00)", active: true },
  { code: "MAGSAFE10", discountPercent: 10, minOrder: 75, description: "10% off demo order (min $75.00)", active: true },
];

const defaultOrders = [
  {
    id: "ORD-DEMO-2041",
    createdAt: "2026-11-28T11:15:00.000Z",
    customerName: "Demo Customer",
    email: "customer.demo@example.com",
    shippingAddress: "420 Tech Park Avenue, Suite 12, Seattle, WA 98101",
    shippingMethod: "Standard Demo Delivery",
    paymentMethod: "Demo Card (Simulated)",
    status: "Delivered",
    couponCode: "GEAR10",
    subtotal: 149.98,
    shippingCost: 0,
    discount: 15.0,
    total: 134.98,
    items: [
      {
        id: 100,
        title: "Apple Airpods",
        brand: "Apple",
        price: 129.99,
        quantity: 1,
        thumbnail:
          "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp",
      },
      {
        id: 104,
        title: "Apple iPhone Charger",
        brand: "Apple",
        price: 19.99,
        quantity: 1,
        thumbnail:
          "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/thumbnail.webp",
      },
    ],
  },
];

function loadInitialOrderState() {
  const saved = readStorage(ORDER_STATE_KEY, null);
  if (!saved || typeof saved !== "object") {
    return {
      orders: defaultOrders,
      coupons: defaultCoupons,
      appliedCouponCode: "",
      lastPlacedOrderId: null,
    };
  }
  return {
    orders:
      Array.isArray(saved.orders) && saved.orders.length > 0
        ? saved.orders
        : defaultOrders,
    coupons: Array.isArray(saved.coupons) ? saved.coupons : defaultCoupons,
    appliedCouponCode:
      typeof saved.appliedCouponCode === "string"
        ? saved.appliedCouponCode
        : "",
    lastPlacedOrderId: saved.lastPlacedOrderId || null,
  };
}

function persistOrderState(state) {
  writeStorage(ORDER_STATE_KEY, {
    orders: state.orders,
    coupons: state.coupons,
    appliedCouponCode: state.appliedCouponCode,
    lastPlacedOrderId: state.lastPlacedOrderId,
  });
}

const orderSlice = createSlice({
  name: "order",
  initialState: loadInitialOrderState(),
  reducers: {
    applyCouponCode: (state, action) => {
      const code = String(action.payload || "")
        .trim()
        .toUpperCase();
      if (!code) {
        state.appliedCouponCode = "";
        persistOrderState(state);
        return;
      }
      const match = state.coupons.find(
        (c) => c.active && c.code.toUpperCase() === code
      );
      if (match) {
        state.appliedCouponCode = match.code;
        persistOrderState(state);
      }
    },
    clearAppliedCoupon: (state) => {
      state.appliedCouponCode = "";
      persistOrderState(state);
    },
    createDemoOrder: (state, action) => {
      const {
        items = [],
        customerName,
        email,
        shippingAddress,
        shippingMethod = "Standard Demo Delivery",
        paymentMethod = "Demo Card (Simulated)",
        shippingCost = 0,
      } = action.payload || {};

      if (!Array.isArray(items) || items.length === 0) return;

      const normalizedItems = items.map((item) => ({
        id: item.id,
        title: item.title,
        brand: item.brand || "TechGear",
        price: Number(item.price) || 0,
        quantity: Math.max(1, Number.parseInt(item.quantity, 10) || 1),
        thumbnail: item.thumbnail,
      }));

      const subtotal = Number(
        normalizedItems
          .reduce((sum, item) => sum + item.price * item.quantity, 0)
          .toFixed(2)
      );

      const activeCoupon = state.coupons.find(
        (c) =>
          c.active &&
          c.code === state.appliedCouponCode &&
          subtotal >= (Number(c.minOrder) || 0)
      );

      const discount = activeCoupon
        ? Number(((subtotal * activeCoupon.discountPercent) / 100).toFixed(2))
        : 0;

      const safeShipping = Number(shippingCost) || 0;
      const total = Number(
        Math.max(0, subtotal - discount + safeShipping).toFixed(2)
      );

      const orderId = `ORD-DEMO-${Math.floor(1000 + Math.random() * 9000)}`;

      const order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        customerName: (customerName || "Demo Customer").trim(),
        email: (email || "customer.demo@example.com").trim(),
        shippingAddress: (
          shippingAddress || "420 Tech Park Avenue, Suite 12, Seattle, WA 98101"
        ).trim(),
        shippingMethod,
        paymentMethod,
        status: "Order Placed",
        couponCode: activeCoupon ? activeCoupon.code : "",
        subtotal,
        shippingCost: safeShipping,
        discount,
        total,
        items: normalizedItems,
      };

      state.orders.unshift(order);
      state.lastPlacedOrderId = orderId;
      state.appliedCouponCode = "";
      persistOrderState(state);
    },
    updateOrderStatus: (state, action) => {
      const { orderId, status } = action.payload || {};
      state.orders = state.orders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      );
      persistOrderState(state);
    },
    cancelOrder: (state, action) => {
      const orderId = action.payload;
      state.orders = state.orders.map((order) =>
        order.id === orderId ? { ...order, status: "Cancelled" } : order
      );
      persistOrderState(state);
    },
    addCoupon: (state, action) => {
      const code = String(action.payload?.code || "")
        .trim()
        .toUpperCase();
      const discountPercent = Math.min(
        100,
        Math.max(1, Number(action.payload?.discountPercent) || 10)
      );
      const minOrder = Math.max(0, Number(action.payload?.minOrder) || 0);
      const description =
        String(action.payload?.description || "").trim() ||
        `${discountPercent}% off demo order`;
      if (!code) return;

      const existingIdx = state.coupons.findIndex((c) => c.code === code);
      const couponEntry = {
        code,
        discountPercent,
        minOrder,
        description,
        active: action.payload?.active !== false,
      };

      if (existingIdx >= 0) {
        state.coupons[existingIdx] = couponEntry;
      } else {
        state.coupons.push(couponEntry);
      }
      persistOrderState(state);
    },
    updateCoupon: (state, action) => {
      const oldCode = String(action.payload?.oldCode || "")
        .trim()
        .toUpperCase();
      const code = String(action.payload?.code || "")
        .trim()
        .toUpperCase();
      if (!code) return;

      const discountPercent = Math.min(
        100,
        Math.max(1, Number(action.payload?.discountPercent) || 10)
      );
      const minOrder = Math.max(0, Number(action.payload?.minOrder) || 0);
      const description =
        String(action.payload?.description || "").trim() ||
        `${discountPercent}% off demo order`;

      state.coupons = state.coupons.filter(
        (c) => c.code !== oldCode && c.code !== code
      );
      state.coupons.push({
        code,
        discountPercent,
        minOrder,
        description,
        active: action.payload?.active !== false,
      });

      if (state.appliedCouponCode === oldCode) {
        state.appliedCouponCode = code;
      }
      persistOrderState(state);
    },
    deleteCoupon: (state, action) => {
      const targetCode = String(action.payload || "")
        .trim()
        .toUpperCase();
      if (!targetCode) return;

      state.coupons = state.coupons.filter((c) => c.code !== targetCode);
      if (state.appliedCouponCode === targetCode) {
        state.appliedCouponCode = "";
      }
      persistOrderState(state);
    },
    toggleCouponStatus: (state, action) => {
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
      persistOrderState(state);
    },
  },
});

export const {
  applyCouponCode,
  clearAppliedCoupon,
  createDemoOrder,
  updateOrderStatus,
  cancelOrder,
  addCoupon,
  updateCoupon,
  deleteCoupon,
  toggleCouponStatus,
} = orderSlice.actions;

export default orderSlice.reducer;
