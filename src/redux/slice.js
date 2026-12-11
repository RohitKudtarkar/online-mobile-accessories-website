import { createSlice } from "@reduxjs/toolkit";

const CART_STORAGE_KEY = "oma_cart_items_v1";

const loadCartItems = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.id !== "undefined")
      .map((item) => ({
        ...item,
        price: Number(item.price) || 0,
        quantity: Math.max(1, Number.parseInt(item.quantity, 10) || 1),
      }));
  } catch {
    return [];
  }
};

const saveCartItems = (items) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
};

const initialState = {
  items: loadCartItems(),
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem: (state, action) => {
      const payload = action.payload;
      if (!payload || typeof payload.id === "undefined") return;

      const qtyToAdd = Math.max(1, Number.parseInt(payload.quantity, 10) || 1);
      const existing = state.items.find((item) => item.id === payload.id);

      if (existing) {
        existing.quantity = Math.max(1, (existing.quantity || 1) + qtyToAdd);
      } else {
        state.items.push({
          ...payload,
          price: Number(payload.price) || 0,
          quantity: qtyToAdd,
        });
      }
      saveCartItems(state.items);
    },
    removeItem: (state, action) => {
      const targetId =
        typeof action.payload === "object" && action.payload !== null
          ? action.payload.id
          : action.payload;
      state.items = state.items.filter((item) => item.id !== targetId);
      saveCartItems(state.items);
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload || {};
      const safeQty = Math.max(1, Number.parseInt(quantity, 10) || 1);
      const target = state.items.find((item) => item.id === id);
      if (target) {
        target.quantity = safeQty;
        saveCartItems(state.items);
      }
    },
    clearAllItems: (state) => {
      state.items = [];
      try {
        localStorage.removeItem(CART_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    },
  },
});

export const { addItem, removeItem, updateQuantity, clearAllItems } =
  cartSlice.actions;
export default cartSlice.reducer;