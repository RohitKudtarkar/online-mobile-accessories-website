# 📱 Online Mobile Accessories Website

A responsive, multi-role mobile accessories e-commerce storefront demo built with **React**, **Vite**, **Redux Toolkit**, and **Tailwind CSS**. It showcases complete shopping, product comparison, simulated checkout, order tracking, and Customer/Admin dashboard workflows with `localStorage` persistence and light/dark mode support.

- 🌐 **Live Demo:** [https://online-mobile-accessories-website.vercel.app](https://online-mobile-accessories-website.vercel.app)

- 💻 **GitHub Repository:** [https://github.com/RohitKudtarkar/online-mobile-accessories-website](https://github.com/RohitKudtarkar/online-mobile-accessories-website.git)

---

## ✨ Key Features

### 🛍️ Storefront & Shopping Experience
- 🔍 **Catalog & Discovery (`/products`):** Browse mobile accessories with live search, category/brand filters, sorting, and skeleton loading states.
- 📦 **Product Detail View (`/products/:productId`):** Multi-image gallery, technical specifications table, quantity controls, wishlist toggle, **Buy Now** express checkout, and interactive customer reviews (redirects signed-out users to `/login` with draft preservation).
- ⚖️ **Side-by-Side Comparison (`/compare`):** Compare selected accessories across preview, price, brand, category, rating, and stock availability with confirmation modals before removing or clearing items.
- 🛒 **Shopping Cart & Drawer:** Add, update quantities, or remove items from a slide-over cart drawer or full cart view (`/cart`) with real-time subtotal calculation.
- 💳 **Simulated Checkout (`/checkout`):** Complete delivery address form with inline validation and live character counters, delivery tier selection, mock payment options, and order confirmation popups.

### 🔐 Multi-Role Workspaces & Authentication
- 🔑 **Authentication & Demo Portals (`/login`, `/signup`):** Client-side PBKDF2-SHA256 password hashing, "Remember Me" email persistence, password reset modal, and instant one-click access to **Demo Customer Portal** and **Demo Admin Portal**.
- 👤 **Customer Dashboard (`/customer`):** Manage profile details, saved delivery addresses, wishlist items, recently viewed products, order history/status tracking, and embedded checkout.
- 🛠️ **Admin Dashboard (`/admin`):** Manage demo catalog products (add, edit, delete), monitor inventory and orders, and switch seamlessly between Customer and Admin views.
- 🌗 **Responsive UI & Theme Toggle:** Mobile-first layouts tested across mobile (`360px`–`390px`), tablet (`1024px`), and desktop viewports with persistent Light and Dark themes.

---

## 🧰 Tech Stack

- ⚛️ **Frontend Framework:** React (ES6+) + Vite
- 🗃️ **State Management:** Redux Toolkit & React Redux
- 🧭 **Routing:** React Router DOM (configured with `vercel.json` SPA rewrites)
- 🎨 **Styling & Icons:** Tailwind CSS & Lucide React
- 💾 **Persistence:** Browser `localStorage` (cart, wishlist, orders, reviews, user sessions, theme)

---

## 📁 Project Structure

```text
online-mobile-accessories-website/
├── public/
│   ├── images/
│   │   ├── Image-1.png
│   │   ├── Image-2.png
│   │   ├── Image-3.png
│   │   ├── Image-4.png
│   │   ├── Image-5.png
│   │   ├── Image-6.png
│   │   ├── Image-7.png
│   │   ├── Image-8.png
│   │   ├── Image-9.png
│   │   ├── Image-10.png
│   │   ├── Image-11.png
│   │   ├── Image-12.png
│   │   ├── Image-13.png
│   │   └── Image-14.png
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   ├── CartDrawer.jsx
│   │   ├── Footer.jsx
│   │   ├── Header.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ProductModal.jsx
│   │   ├── ProductSkeleton.jsx
│   │   └── ToastContainer.jsx
│   ├── layouts/
│   │   ├── DashboardLayout.jsx
│   │   └── StoreLayout.jsx
│   ├── pages/
│   │   ├── AboutPage.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── BuyerDashboard.jsx
│   │   ├── CartPage.jsx
│   │   ├── CheckoutPage.jsx
│   │   ├── ComparePage.jsx
│   │   ├── ContactPage.jsx
│   │   ├── CustomerDashboard.jsx
│   │   ├── FaqSection.jsx
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── OrderConfirmationPage.jsx
│   │   ├── ProductDetailPage.jsx
│   │   ├── ProductsPage.jsx
│   │   ├── SignupPage.jsx
│   │   └── StorePage.jsx
│   ├── redux/
│   │   ├── cartSlice.js
│   │   ├── orderSlice.js
│   │   ├── portalSlice.js
│   │   ├── productSlice.js
│   │   ├── slice.js
│   │   ├── store.js
│   │   ├── uiSlice.js
│   │   └── userSlice.js
│   ├── services/
│   │   └── productService.js
│   ├── utils/
│   │   ├── formatters.js
│   │   └── storage.js
│   ├── AddToCart.jsx
│   ├── App.css
│   ├── App.jsx
│   ├── CartList.jsx
│   ├── Header.jsx
│   ├── index.css
│   ├── main.jsx
│   └── Product.jsx
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── vercel.json
└── vite.config.js
```

---

## 🚀 Getting Started Locally

### 📋 Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm**

### ⚙️ Installation & Development

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/RohitKudtarkar/online-mobile-accessories-website.git](https://github.com/RohitKudtarkar/online-mobile-accessories-website.git)
   cd online-mobile-accessories-website
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open the local URL shown in the terminal (typically `http://localhost:5173`).

4. **Build and preview production bundle:**
   ```bash
   npm run build
   npm run preview
   ```

---

## ▲ Deployment

This project is deployed on **Vercel** with automatic builds from the `main` branch. `vercel.json` rewrites all incoming paths to `/index.html` so direct links and page refreshes on nested routes (such as `/products`, `/compare`, `/customer`, and `/admin`) resolve cleanly.

---

## ⚠️ Disclaimer

This application is a frontend portfolio demonstration. All checkout flows, payment options, user accounts, and order records are simulated locally in the browser—no real transactions or charges are processed.

---
