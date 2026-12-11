// src/pages/OrderConfirmationPage.jsx
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { formatCurrency, formatDate } from "../utils/formatters";

export default function OrderConfirmationPage() {
  const { orders, lastPlacedOrderId } = useSelector((state) => state.order);
  const latestOrder =
    orders.find((o) => o.id === lastPlacedOrderId) || orders[0];

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30 p-6 sm:p-8 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Simulated Order Confirmed
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
          Your demo order has been recorded in browser{" "}
          <code className="font-mono">localStorage</code> for portfolio testing.
          No real payment or physical shipment takes place.
        </p>
      </div>

      {latestOrder && (
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500">Order Reference</p>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                {latestOrder.id}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">
                {formatDate(latestOrder.createdAt)}
              </p>
              <p className="text-base font-extrabold text-blue-600 dark:text-blue-400">
                {formatCurrency(latestOrder.total)}
              </p>
            </div>
          </div>

          <div className="text-xs sm:text-sm space-y-1 text-slate-600 dark:text-slate-300">
            <p>
              <strong>Customer:</strong> {latestOrder.customerName} (
              {latestOrder.email})
            </p>
            <p>
              <strong>Delivery Address:</strong> {latestOrder.shippingAddress}
            </p>
            <p>
              <strong>Method & Status:</strong> {latestOrder.shippingMethod}{" "}
              · <span className="font-semibold">{latestOrder.status}</span>
            </p>
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              to="/customer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold"
            >
              <span>Track in Customer Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/products"
              className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}