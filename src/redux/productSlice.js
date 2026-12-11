// src/redux/productSlice.js
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  ACCESSORY_CATEGORIES,
  buildSpecifications,
  fetchMobileAccessoriesFromApi,
  getFallbackAccessories,
  normalizeProduct,
} from "../services/productService";
import { readStorage, writeStorage } from "../utils/storage";

const CATALOG_OVERRIDE_KEY = "oma_admin_catalog_v2";
const CATEGORIES_KEY = "oma_categories_v2";
const REVIEWS_KEY = "oma_reviews_v2";

const defaultReviews = {
  100: [
    {
      id: "rev-101",
      author: "Demo Buyer",
      rating: 5,
      comment: "Clean wireless pairing and dependable pocket-sized charging case.",
      createdAt: "2026-11-20T09:00:00.000Z",
    },
  ],
  104: [
    {
      id: "rev-102",
      author: "Demo Buyer",
      rating: 4,
      comment: "Compact adapter for daily desk charging without clutter.",
      createdAt: "2026-11-24T14:30:00.000Z",
    },
  ],
};

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (_, { rejectWithValue }) => {
    const savedCatalog = readStorage(CATALOG_OVERRIDE_KEY, null);
    if (Array.isArray(savedCatalog) && savedCatalog.length > 0) {
      return savedCatalog.map((item, idx) => normalizeProduct(item, idx));
    }

    try {
      const liveItems = await fetchMobileAccessoriesFromApi();
      return liveItems;
    } catch (err) {
      const fallback = getFallbackAccessories();
      if (fallback.length > 0) {
        return fallback;
      }
      return rejectWithValue(
        err?.message || "Failed to load mobile accessories catalog."
      );
    }
  }
);

export const syncLiveApiCatalog = createAsyncThunk(
  "products/syncLiveApiCatalog",
  async (_, { getState, rejectWithValue }) => {
    try {
      const liveItems = await fetchMobileAccessoriesFromApi();
      const fetched = Array.isArray(liveItems) ? liveItems : [];
      const fetchedIds = new Set(fetched.map((item) => item.id));
      const currentItems = Array.isArray(getState()?.products?.items)
        ? getState().products.items
        : [];
      const customItems = currentItems.filter(
        (item) => !fetchedIds.has(item.id)
      );
      const merged = [...customItems, ...fetched];
      writeStorage(CATALOG_OVERRIDE_KEY, merged);
      return merged;
    } catch (err) {
      return rejectWithValue(
        err?.message || "Could not refresh products from DummyJSON API."
      );
    }
  }
);

const initialState = {
  items: [],
  categories: readStorage(CATEGORIES_KEY, ACCESSORY_CATEGORIES),
  reviewsByProduct: readStorage(REVIEWS_KEY, defaultReviews),
  status: "idle",
  error: null,
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    addProduct: (state, action) => {
      const input = action.payload || {};
      const mappedCategory = input.category || "Other Mobile Accessories";
      const created = normalizeProduct(
        {
          id: `acc-${Date.now()}`,
          title: input.title || "New Mobile Accessory",
          brand: input.brand || "TechGear",
          price: Number(input.price) || 24.99,
          discountPercentage: Number(input.discountPercentage) || 10,
          rating: Number(input.rating) || 4.5,
          stock: Number.parseInt(input.stock, 10) || 25,
          category: mappedCategory,
          description: input.description,
          thumbnail: input.thumbnail,
          isNewArrival: true,
          isFeatured: Boolean(input.isFeatured),
        },
        0
      );
      created.specs = buildSpecifications(created, mappedCategory);
      state.items.unshift(created);
      if (!state.categories.includes(mappedCategory)) {
        state.categories.push(mappedCategory);
        writeStorage(CATEGORIES_KEY, state.categories);
      }
      writeStorage(CATALOG_OVERRIDE_KEY, state.items);
    },
    updateProduct: (state, action) => {
      const updated = action.payload;
      if (!updated || typeof updated.id === "undefined") return;

      state.items = state.items.map((item, idx) => {
        if (item.id !== updated.id) return item;
        const merged = normalizeProduct({ ...item, ...updated }, idx);
        merged.specs = buildSpecifications(merged, merged.category);
        return merged;
      });
      writeStorage(CATALOG_OVERRIDE_KEY, state.items);
    },
    deleteProduct: (state, action) => {
      const id = action.payload;
      state.items = state.items.filter((item) => item.id !== id);
      writeStorage(CATALOG_OVERRIDE_KEY, state.items);
    },
    adjustProductStock: (state, action) => {
      const { id, stock } = action.payload || {};
      const safeStock = Math.max(0, Number.parseInt(stock, 10) || 0);
      state.items = state.items.map((item) =>
        item.id === id ? { ...item, stock: safeStock } : item
      );
      writeStorage(CATALOG_OVERRIDE_KEY, state.items);
    },
    addCategory: (state, action) => {
      const name = String(action.payload || "").trim();
      if (!name) return;
      if (!state.categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
        state.categories.push(name);
        writeStorage(CATEGORIES_KEY, state.categories);
      }
    },
    renameCategory: (state, action) => {
      const { oldName, newName } = action.payload || {};
      const cleanOld = String(oldName || "").trim();
      const cleanNew = String(newName || "").trim();
      if (!cleanOld || !cleanNew || cleanOld === cleanNew) return;

      state.categories = state.categories.map((c) =>
        c === cleanOld ? cleanNew : c
      );
      state.items = state.items.map((item, idx) => {
        if (item.category !== cleanOld) return item;
        const updated = { ...item, category: cleanNew };
        updated.specs = buildSpecifications(updated, cleanNew);
        return normalizeProduct(updated, idx);
      });
      writeStorage(CATEGORIES_KEY, state.categories);
      writeStorage(CATALOG_OVERRIDE_KEY, state.items);
    },
    deleteCategory: (state, action) => {
      const name = action.payload;
      if (name === "Other Mobile Accessories") return;
      state.categories = state.categories.filter((c) => c !== name);
      state.items = state.items.map((item) =>
        item.category === name
          ? { ...item, category: "Other Mobile Accessories" }
          : item
      );
      writeStorage(CATEGORIES_KEY, state.categories);
      writeStorage(CATALOG_OVERRIDE_KEY, state.items);
    },
    addProductReview: (state, action) => {
      const { productId, author, rating, comment } = action.payload || {};
      if (!productId || !String(comment || "").trim()) return;
      const existing = Array.isArray(state.reviewsByProduct[productId])
        ? state.reviewsByProduct[productId]
        : [];
      const newReview = {
        id: `rev-${Date.now()}`,
        author: String(author || "Demo Buyer").trim() || "Demo Buyer",
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        comment: String(comment).trim(),
        createdAt: new Date().toISOString(),
      };
      state.reviewsByProduct = {
        ...state.reviewsByProduct,
        [productId]: [newReview, ...existing],
      };
      writeStorage(REVIEWS_KEY, state.reviewsByProduct);
    },
    deleteProductReview: (state, action) => {
      const { productId, reviewId } = action.payload || {};
      const existing = Array.isArray(state.reviewsByProduct[productId])
        ? state.reviewsByProduct[productId]
        : [];
      state.reviewsByProduct = {
        ...state.reviewsByProduct,
        [productId]: existing.filter((r) => r.id !== reviewId),
      };
      writeStorage(REVIEWS_KEY, state.reviewsByProduct);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload ||
          action.error?.message ||
          "Unable to load mobile accessories.";
      })
      .addCase(syncLiveApiCatalog.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(syncLiveApiCatalog.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        state.items = action.payload;
      })
      .addCase(syncLiveApiCatalog.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload ||
          action.error?.message ||
          "Failed to sync live catalog.";
      });
  },
});

export const {
  addProduct,
  updateProduct,
  deleteProduct,
  adjustProductStock,
  addCategory,
  renameCategory,
  deleteCategory,
  addProductReview,
  deleteProductReview,
} = productSlice.actions;

export default productSlice.reducer;
