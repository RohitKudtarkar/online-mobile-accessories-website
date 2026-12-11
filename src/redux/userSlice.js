// src/redux/userSlice.js
import { createSlice } from "@reduxjs/toolkit";
import { readStorage, writeStorage } from "../utils/storage";

const USER_STATE_KEY = "oma_user_state_v2";
const ACTIVE_USER_KEY = "storefront_active_user";

export const AVATAR_OPTIONS = [
  { id: "bot", label: "Tech Bot", emoji: "🤖" },
  { id: "fox", label: "Pulse Fox", emoji: "🦊" },
  { id: "cat", label: "Volt Cat", emoji: "🐱" },
  { id: "owl", label: "Scout Owl", emoji: "🦉" },
];

const defaultUserState = {
  activeRole: "customer", // 'customer' | 'admin'
  isSignedIn: false,
  customerProfile: {
    name: "Demo Customer",
    email: "",
    phone: "",
    avatarId: "bot",
    marketingOptIn: false,
  },
  adminProfile: {
    name: "Demo Admin",
    email: "admin.demo@example.com",
    roleLabel: "Catalog & Order Manager (Demo)",
    avatarId: "owl",
  },
  addresses: [],
  wishlistIds: [],
  recentlyViewedIds: [],
  compareIds: [],
  demoCustomers: [
    {
      id: "cust-101",
      name: "Abc Abc",
      email: "abc@example.com",
      city: "Mumbai, MH",
      status: "Active Account",
    },
    {
      id: "cust-102",
      name: "Sample Shopper Two",
      email: "shopper2.demo@example.com",
      city: "Austin, TX",
      status: "Active Demo Account",
    },
  ],
};

function createUserStorageKey(email) {
  return `storefront_user_activity_${email.trim().toLowerCase()}`;
}

function hydrateFromActiveStorefrontUser(baseState) {
  const activeUser = readStorage(ACTIVE_USER_KEY, null);
  const activeEmail = String(activeUser?.email || "")
    .trim()
    .toLowerCase();
  if (!activeEmail) return baseState;

  const savedActivity = readStorage(createUserStorageKey(activeEmail), null);
  const profileName =
    String(
      activeUser?.name ||
        savedActivity?.profile?.name ||
        baseState.customerProfile?.name ||
        ""
    ).trim() || activeEmail.split("@")[0];

  const avatarId =
    activeUser?.avatar ||
    activeUser?.avatarId ||
    savedActivity?.profile?.avatarId ||
    savedActivity?.profile?.avatar ||
    baseState.customerProfile?.avatarId ||
    "bot";

  return {
    ...baseState,
    isSignedIn: true,
    customerProfile: {
      ...baseState.customerProfile,
      name: profileName,
      email: activeEmail,
      phone:
        savedActivity?.profile?.phone ?? baseState.customerProfile?.phone ?? "",
      avatarId,
      marketingOptIn: Boolean(
        savedActivity?.profile?.marketingOptIn ??
          baseState.customerProfile?.marketingOptIn
      ),
    },
    addresses: Array.isArray(savedActivity?.addresses)
      ? savedActivity.addresses
      : baseState.addresses,
    wishlistIds: Array.isArray(savedActivity?.wishlist)
      ? savedActivity.wishlist
      : baseState.wishlistIds,
    recentlyViewedIds: Array.isArray(savedActivity?.recentViews)
      ? savedActivity.recentViews.slice(0, 6)
      : baseState.recentlyViewedIds,
    compareIds: Array.isArray(savedActivity?.compareIds)
      ? savedActivity.compareIds.slice(0, 3)
      : baseState.compareIds,
  };
}

function loadInitialUserState() {
  const saved = readStorage(USER_STATE_KEY, null);
  const base =
    !saved || typeof saved !== "object"
      ? defaultUserState
      : {
          ...defaultUserState,
          ...saved,
          customerProfile: {
            ...defaultUserState.customerProfile,
            ...(saved.customerProfile || {}),
          },
          adminProfile: {
            ...defaultUserState.adminProfile,
            ...(saved.adminProfile || {}),
          },
          addresses: Array.isArray(saved.addresses) ? saved.addresses : [],
          wishlistIds: Array.isArray(saved.wishlistIds) ? saved.wishlistIds : [],
          recentlyViewedIds: Array.isArray(saved.recentlyViewedIds)
            ? saved.recentlyViewedIds
            : [],
          compareIds: Array.isArray(saved.compareIds)
            ? saved.compareIds.slice(0, 3)
            : [],
          demoCustomers:
            Array.isArray(saved.demoCustomers) && saved.demoCustomers.length > 0
              ? saved.demoCustomers
              : defaultUserState.demoCustomers,
        };

  return hydrateFromActiveStorefrontUser(base);
}

function syncCurrentUserActivity(state) {
  const email = (state.customerProfile?.email || "").trim().toLowerCase();
  if (!email) return;

  const userKey = createUserStorageKey(email);
  const existingActivity = readStorage(userKey, null) || {};
  const existingProfile = existingActivity.profile || {};

  writeStorage(userKey, {
    ...existingActivity,
    userKey,
    profile: {
      ...existingProfile,
      name:
        state.customerProfile.name ||
        existingProfile.name ||
        email.split("@")[0],
      email,
      phone: state.customerProfile.phone ?? existingProfile.phone ?? "",
      avatar: state.customerProfile.avatarId || existingProfile.avatar || "bot",
      avatarId:
        state.customerProfile.avatarId || existingProfile.avatarId || "bot",
      marketingOptIn: Boolean(state.customerProfile.marketingOptIn),
    },
    orders: Array.isArray(existingActivity.orders) ? existingActivity.orders : [],
    wishlist: state.wishlistIds,
    cart: Array.isArray(existingActivity.cart) ? existingActivity.cart : [],
    recentViews: state.recentlyViewedIds,
    compareIds: state.compareIds,
    addresses: state.addresses,
  });

  const activeUser = readStorage(ACTIVE_USER_KEY, null);
  if (activeUser && typeof activeUser === "object") {
    writeStorage(ACTIVE_USER_KEY, {
      ...activeUser,
      name: state.customerProfile.name || activeUser.name,
      email,
      avatar: state.customerProfile.avatarId || activeUser.avatar || "bot",
      activityKey: userKey,
    });
  }
}

function persistUserState(state) {
  writeStorage(USER_STATE_KEY, {
    activeRole: state.activeRole,
    isSignedIn: state.isSignedIn,
    customerProfile: state.customerProfile,
    adminProfile: state.adminProfile,
    addresses: state.addresses,
    wishlistIds: state.wishlistIds,
    recentlyViewedIds: state.recentlyViewedIds,
    compareIds: state.compareIds,
    demoCustomers: state.demoCustomers,
  });

  if (state.activeRole === "customer") {
    syncCurrentUserActivity(state);
  }
}

const userSlice = createSlice({
  name: "user",
  initialState: loadInitialUserState(),
  reducers: {
    setUserAccountSession: (state, action) => {
      const payload = action.payload || {};
      const role = payload.role === "admin" ? "admin" : "customer";
      const cleanEmail = (payload.email || "").trim().toLowerCase();
      const displayName =
        (payload.name || "").trim() ||
        (cleanEmail ? cleanEmail.split("@")[0] : "Customer");

      state.activeRole = role;
      state.isSignedIn = true;

      if (role === "admin") {
        state.adminProfile = {
          ...state.adminProfile,
          name: displayName,
          email: cleanEmail || state.adminProfile.email,
          avatarId: payload.avatarId || state.adminProfile.avatarId || "owl",
        };
      } else {
        const savedActivity = cleanEmail
          ? readStorage(createUserStorageKey(cleanEmail), null)
          : null;

        state.customerProfile = {
          ...defaultUserState.customerProfile,
          name: displayName,
          email: cleanEmail,
          phone: payload.phone ?? savedActivity?.profile?.phone ?? "",
          avatarId:
            payload.avatarId ||
            savedActivity?.profile?.avatarId ||
            savedActivity?.profile?.avatar ||
            "bot",
          marketingOptIn: Boolean(
            payload.marketingOptIn ?? savedActivity?.profile?.marketingOptIn
          ),
        };
        state.addresses = Array.isArray(payload.addresses)
          ? payload.addresses
          : Array.isArray(savedActivity?.addresses)
          ? savedActivity.addresses
          : [];
        state.wishlistIds = Array.isArray(payload.wishlistIds)
          ? payload.wishlistIds
          : Array.isArray(savedActivity?.wishlist)
          ? savedActivity.wishlist
          : [];
        state.recentlyViewedIds = Array.isArray(payload.recentlyViewedIds)
          ? payload.recentlyViewedIds.slice(0, 6)
          : Array.isArray(savedActivity?.recentViews)
          ? savedActivity.recentViews.slice(0, 6)
          : [];
        state.compareIds = Array.isArray(payload.compareIds)
          ? payload.compareIds.slice(0, 3)
          : Array.isArray(savedActivity?.compareIds)
          ? savedActivity.compareIds.slice(0, 3)
          : [];
      }

      persistUserState(state);
    },
    setDemoRole: (state, action) => {
      const role = action.payload === "admin" ? "admin" : "customer";
      const hydrated = hydrateFromActiveStorefrontUser(state);
      Object.assign(state, hydrated);
      state.activeRole = role;
      state.isSignedIn = true;
      persistUserState(state);
    },
    signOutDemo: (state) => {
      state.isSignedIn = false;
      state.customerProfile = { ...defaultUserState.customerProfile };
      state.addresses = [];
      state.wishlistIds = [];
      state.recentlyViewedIds = [];
      state.compareIds = [];
      try {
        localStorage.removeItem(ACTIVE_USER_KEY);
      } catch {
        // Ignore storage errors
      }
      persistUserState(state);
    },
    signInDemoAs: (state, action) => {
      const role = action.payload === "admin" ? "admin" : "customer";
      const hydrated = hydrateFromActiveStorefrontUser(state);
      Object.assign(state, hydrated);
      state.activeRole = role;
      state.isSignedIn = true;
      persistUserState(state);
    },
    updateCustomerProfile: (state, action) => {
      state.customerProfile = {
        ...state.customerProfile,
        ...(action.payload || {}),
      };
      persistUserState(state);
    },
    addAddress: (state, action) => {
      const addr = action.payload || {};
      if (!addr.street || !addr.city) return;
      const newAddr = {
        id: `addr-${Date.now()}`,
        label: addr.label || "Saved Address",
        recipient: addr.recipient || state.customerProfile.name,
        street: addr.street.trim(),
        city: addr.city.trim(),
        state: (addr.state || "").trim(),
        postalCode: (addr.postalCode || "").trim(),
        isDefault: Boolean(addr.isDefault),
      };
      if (newAddr.isDefault) {
        state.addresses = state.addresses.map((a) => ({
          ...a,
          isDefault: false,
        }));
      }
      state.addresses.push(newAddr);
      persistUserState(state);
    },
    setDefaultAddress: (state, action) => {
      const targetId = action.payload;
      state.addresses = state.addresses.map((a) => ({
        ...a,
        isDefault: a.id === targetId,
      }));
      persistUserState(state);
    },
    removeAddress: (state, action) => {
      const targetId = action.payload;
      if (state.addresses.length <= 1) return;
      const filtered = state.addresses.filter((a) => a.id !== targetId);
      if (!filtered.some((a) => a.isDefault) && filtered[0]) {
        filtered[0].isDefault = true;
      }
      state.addresses = filtered;
      persistUserState(state);
    },
    toggleWishlistItem: (state, action) => {
      const id = action.payload;
      if (typeof id === "undefined") return;
      if (state.wishlistIds.includes(id)) {
        state.wishlistIds = state.wishlistIds.filter((itemId) => itemId !== id);
      } else {
        state.wishlistIds.unshift(id);
      }
      persistUserState(state);
    },
    recordRecentlyViewed: (state, action) => {
      const id = action.payload;
      if (typeof id === "undefined") return;
      state.recentlyViewedIds = [
        id,
        ...state.recentlyViewedIds.filter((itemId) => itemId !== id),
      ].slice(0, 6);
      persistUserState(state);
    },
    toggleCompareItem: (state, action) => {
      const id = action.payload;
      if (typeof id === "undefined") return;
      if (state.compareIds.includes(id)) {
        state.compareIds = state.compareIds.filter((itemId) => itemId !== id);
      } else if (state.compareIds.length < 3) {
        state.compareIds.push(id);
      }
      persistUserState(state);
    },
    clearCompareItems: (state) => {
      state.compareIds = [];
      persistUserState(state);
    },
  },
});

export const {
  setUserAccountSession,
  setDemoRole,
  signOutDemo,
  signInDemoAs,
  updateCustomerProfile,
  addAddress,
  setDefaultAddress,
  removeAddress,
  toggleWishlistItem,
  recordRecentlyViewed,
  toggleCompareItem,
  clearCompareItems,
} = userSlice.actions;

export default userSlice.reducer;
