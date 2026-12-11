// src/pages/BuyerDashboard.jsx
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { fetchProducts } from "../redux/productSlice";
import { addItem } from "../redux/cartSlice";
import { setCartDrawerOpen } from "../redux/uiSlice";
import {
  CARTOON_AVATARS,
  toggleWishlist,
  updateProfile,
} from "../redux/portalSlice";

const statusBadgeStyles = {
  Processing:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  Shipped: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
  Delivered:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
};

export default function BuyerDashboard({ onOpenCart }) {
  const dispatch = useDispatch();

  const { items: products, status } = useSelector((state) => state.products);
  const { profile, wishlistIds, orders } = useSelector((state) => state.portal);

  const [activeTab, setActiveTab] = useState("orders");
  const [formState, setFormState] = useState(profile);
  const [profileSavedMsg, setProfileSavedMsg] = useState("");

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  useEffect(() => {
    setFormState(profile);
  }, [profile]);

  const openCart = () => {
    if (typeof onOpenCart === "function") {
      onOpenCart();
    } else {
      dispatch(setCartDrawerOpen(true));
    }
  };

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));
  const selectedAvatar =
    CARTOON_AVATARS.find((a) => a.id === profile.avatarId) ||
    CARTOON_AVATARS[0];

  const handleProfileSave = (e) => {
    e.preventDefault();
    dispatch(updateProfile(formState));
    setProfileSavedMsg("Buyer profile updated locally.");
    setTimeout(() => setProfileSavedMsg(""), 2500);
  };

  const sidebarNav = (
    <div className="space-y-4">
      <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0 ${
            selectedAvatar.bgClass || "bg-blue-50 dark:bg-slate-800"
          }`}
        >
          {selectedAvatar.emoji}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Customer Portal (Demo)
          </p>
          <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
            {profile.name}
          </p>
          <p className="text-[11px] text-slate-500 truncate">{profile.email}</p>
        </div>
      </div>

      <nav aria-label="Customer Dashboard Navigation" className="space-y-1">
        {[
          { id: "orders", label: `Order History (${orders.length})` },
          { id: "wishlist", label: `Saved Wishlist (${savedProducts.length})` },
          { id: "profile", label: "Buyer Profile & Avatar" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "bg-blue-600 text-white"
                : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );

  return (
    <DashboardLayout sidebar={sidebarNav}>
      <div className="space-y-8">
        {/* Header Banner */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Customer Portal · Portfolio Demo
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Welcome, {profile.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {profile.city} · {orders.length} simulated{" "}
              {orders.length === 1 ? "order" : "orders"} ·{" "}
              {savedProducts.length} saved items
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/products"
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              ← Back to Store
            </Link>
            <button
              type="button"
              onClick={openCart}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              View Cart
            </button>
          </div>
        </section>

        {/* Tab 1: Order History */}
        {activeTab === "orders" && (
          <section className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                <p className="text-3xl mb-2">📦</p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  No simulated orders yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Place an order from Checkout or the Cart Drawer to see live
                  tracking here.
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-bold text-base text-slate-900 dark:text-white">
                          {order.id}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            statusBadgeStyles[order.status] ||
                            statusBadgeStyles.Processing
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {new Date(order.createdAt).toLocaleString()} · Buyer:{" "}
                        {order.customerName} ({order.city})
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                        ${Number(order.total || 0).toFixed(2)}
                      </p>
                      {order.couponCode && (
                        <p className="text-xs text-emerald-600 dark:text-emerald-400">
                          Coupon {order.couponCode} saved -$
                          {Number(order.discount || 0).toFixed(2)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {order.items.map((item, index) => (
                      <div
                        key={`${order.id}-${item.id}-${index}`}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70"
                      >
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="w-12 h-12 rounded-lg object-contain bg-white dark:bg-slate-900 p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Qty: {item.quantity} · $
                            {(Number(item.price) * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {/* Tab 2: Wishlist */}
        {activeTab === "wishlist" && (
          <section>
            {savedProducts.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                <p className="text-3xl mb-2">♡</p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  Your wishlist is empty
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Click the heart icon on any accessory in the store to bookmark
                  it here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {savedProducts.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-4 shadow-xs"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-16 h-16 rounded-xl object-contain bg-slate-100 dark:bg-slate-800 p-1.5 shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                          {item.brand}
                        </span>
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {item.title}
                        </h3>
                        <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">
                          ${Number(item.price || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(addItem(item));
                          openCart();
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Move to Cart
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch(toggleWishlist(item.id))}
                        className="py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tab 3: Profile & Cartoon Avatar */}
        {activeTab === "profile" && (
          <section className="max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              Simulated Buyer Profile
            </h2>

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                  Select Cartoon Avatar
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {CARTOON_AVATARS.map((avatar) => (
                    <button
                      key={avatar.id}
                      type="button"
                      onClick={() =>
                        setFormState((prev) => ({
                          ...prev,
                          avatarId: avatar.id,
                        }))
                      }
                      className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                        formState.avatarId === avatar.id
                          ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 ring-2 ring-blue-500/30"
                          : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="text-2xl block">{avatar.emoji}</span>
                      <span className="text-xs font-medium text-slate-800 dark:text-slate-200 mt-1 block">
                        {avatar.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formState.name || ""}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, name: e.target.value }))
                    }
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Demo Email
                  </label>
                  <input
                    type="email"
                    value={formState.email || ""}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={formState.city || ""}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, city: e.target.value }))
                    }
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Sample Address
                  </label>
                  <input
                    type="text"
                    value={formState.address || ""}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Save Buyer Profile
                </button>
                {profileSavedMsg && (
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {profileSavedMsg}
                  </span>
                )}
              </div>
            </form>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
