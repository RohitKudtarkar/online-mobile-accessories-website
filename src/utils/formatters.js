export function formatCurrency(amount, currency = "USD") {
  const numeric = Number(amount);
  const safeValue = Number.isFinite(numeric) ? numeric : 0;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeValue);
  } catch {
    return `$${safeValue.toFixed(2)}`;
  }
}

export function formatRating(rating) {
  const numeric = Number(rating);
  return Number.isFinite(numeric) ? numeric.toFixed(2) : "4.00";
}

export function formatDate(isoString) {
  if (!isoString) return "Recent Demo Order";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Recent Demo Order";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}