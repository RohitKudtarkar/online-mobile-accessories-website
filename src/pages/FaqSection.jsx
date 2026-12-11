import { useState } from "react";
import { Link } from "react-router-dom";

const faqs = [
  {
    question: "Where do the mobile accessories in this store come from?",
    answer:
      "The catalog loads mobile accessories from the DummyJSON mobile-accessories API endpoint and keeps a built-in fallback list of the same accessories so the storefront stays populated even if network requests are interrupted.",
  },
  {
    question: "Are orders, payments, and promo codes real transactions?",
    answer:
      "No. This is a frontend portfolio demonstration. Checkout, order history, wishlist saves, coupon codes (such as GEAR10 or CHARGE15), and Admin inventory edits run client-side in Redux and browser localStorage.",
  },
  {
    question: "How do cart quantities and dark mode persist across pages?",
    answer:
      "Cart items and quantities are stored in the Redux cart slice and synced to localStorage, while theme preference (Light/Dark), simulated orders, coupons, and buyer profile details are persisted in localStorage.",
  },
  {
    question: "How can I test both Buyer and Admin workflows?",
    answer:
      "Add items to the cart on the Store page, apply a demo coupon, place a simulated order, then open Buyer Dashboard to view your order history and wishlist or Admin Dashboard to update order statuses and manage accessories.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Help & Project Info
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Frequently Asked Questions
          </h1>
        </div>
        <Link
          to="/"
          className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 self-start"
        >
          ← Back to Store
        </Link>
      </div>

      <div className="space-y-3">
        {faqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.question}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
              >
                <span>{item.question}</span>
                <span className="text-indigo-600 dark:text-indigo-400 text-lg leading-none shrink-0">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div className="px-5 pb-4 pt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}