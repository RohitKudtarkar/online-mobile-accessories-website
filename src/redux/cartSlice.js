import { createSlice } from "@reduxjs/toolkit";
import { readStorage, removeStorageKey, writeStorage } from "../utils/storage";

const CART_KEY = "oma_cart_v2";

function sanitizeItems(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .filter((entry) => entry && typeof entry.id !== "undefined")
    .map((entry) => ({
      id: entry.id,
      title: entry.title || "Mobile Accessory",
      brand: entry.brand || "TechGear",
      category: entry.category || "Other Mobile Accessories",
      price: Math.max(0, Number(entry.price) || 0),
      thumbnail: entry.thumbnail || "",
      quantity: Math.max(1, Number.parseInt(entry.quantity, 10) || 1),
    }));
}

const initialState = {
  items: sanitizeItems(readStorage(CART_KEY, [])),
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
        existing.quantity = Math.max(1, existing.quantity + qtyToAdd);
      } else {
        state.items.push({
          id: payload.id,
          title: payload.title || "Mobile Accessory",
          brand: payload.brand || "TechGear",
          category: payload.category || "Other Mobile Accessories",
          price: Math.max(0, Number(payload.price) || 0),
          thumbnail: payload.thumbnail || "",
          quantity: qtyToAdd,
        });
      }
      writeStorage(CART_KEY, state.items);
    },
    increaseQuantity: (state, action) => {
      const id = action.payload;
      const target = state.items.find((item) => item.id === id);
      if (target) {
        target.quantity += 1;
        writeStorage(CART_KEY, state.items);
      }
    },
    decreaseQuantity: (state, action) => {
      const id = action.payload;
      const target = state.items.find((item) => item.id === id);
      if (target) {
        if (target.quantity > 1) {
          target.quantity -= 1;
        } else {
          state.items = state.items.filter((item) => item.id !== id);
        }
        writeStorage(CART_KEY, state.items);
      }
    },
    setItemQuantity: (state, action) => {
      const { id, quantity } = action.payload || {};
      const parsed = Number.parseInt(quantity, 10);
      const target = state.items.find((item) => item.id === id);
      if (!target) return;

      if (!Number.isFinite(parsed) || parsed <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
      } else {
        target.quantity = parsed;
      }
      writeStorage(CART_KEY, state.items);
    },
    removeItem: (state, action) => {
      const id =
        typeof action.payload === "object" && action.payload !== null
          ? action.payload.id
          : action.payload;
      state.items = state.items.filter((item) => item.id !== id);
      writeStorage(CART_KEY, state.items);
    },
    clearCart: (state) => {
      state.items = [];
      removeStorageKey(CART_KEY);
    },
  },
});

export const selectCartItems = (state) => state.cart.items;

export const selectCartTotalCount = (state) =>
  state.cart.items.reduce(
    (sum, item) => sum + (Number.parseInt(item.quantity, 10) || 1),
    0
  );

export const selectCartSubtotal = (state) =>
  Number(
    state.cart.items
      .reduce(
        (sum, item) =>
          sum + (Number(item.price) || 0) * (Number.parseInt(item.quantity, 10) || 1),
        0
      )
      .toFixed(2)
  );

export const {
  addItem,
  increaseQuantity,
  decreaseQuantity,
  setItemQuantity,
  removeItem,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;