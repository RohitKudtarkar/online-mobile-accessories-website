// src/redux/uiSlice.js
import { createSlice } from "@reduxjs/toolkit";
import { readStorage, writeStorage } from "../utils/storage";

const UI_PREFS_KEY = "oma_ui_prefs_v2";

const defaultUiState = {
  theme: "light", // 'light' | 'dark'
  cartDrawerOpen: false,
  storeSettings: {
    storeName: "Online Mobile Accessories Website",
    freeShippingThreshold: 75,
    standardShippingFee: 6.99,
    expressShippingFee: 14.99,
    lowStockThreshold: 15,
  },
  toasts: [],
};

function loadInitialUiState() {
  const saved = readStorage(UI_PREFS_KEY, null);
  if (!saved || typeof saved !== "object") return defaultUiState;

  return {
    ...defaultUiState,
    theme: saved.theme === "dark" ? "dark" : "light",
    storeSettings: {
      ...defaultUiState.storeSettings,
      ...(saved.storeSettings || {}),
    },
  };
}

function persistUiPrefs(state) {
  writeStorage(UI_PREFS_KEY, {
    theme: state.theme,
    storeSettings: state.storeSettings,
  });
}

const uiSlice = createSlice({
  name: "ui",
  initialState: loadInitialUiState(),
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      persistUiPrefs(state);
    },
    setCartDrawerOpen: (state, action) => {
      state.cartDrawerOpen = Boolean(action.payload);
    },
    updateStoreSettings: (state, action) => {
      state.storeSettings = {
        ...state.storeSettings,
        ...(action.payload || {}),
      };
      persistUiPrefs(state);
    },
    pushToast: (state, action) => {
      const payload =
        typeof action.payload === "string"
          ? { message: action.payload, type: "info" }
          : action.payload || {};
      if (!payload.message) return;

      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      state.toasts.push({
        id,
        message: payload.message,
        type: payload.type || "info", // 'info' | 'success' | 'warning' | 'error'
      });
    },
    dismissToast: (state, action) => {
      const id = action.payload;
      state.toasts = state.toasts.filter((t) => t.id !== id);
    },
  },
});

export const {
  toggleTheme,
  setCartDrawerOpen,
  updateStoreSettings,
  pushToast,
  dismissToast,
} = uiSlice.actions;

export default uiSlice.reducer;