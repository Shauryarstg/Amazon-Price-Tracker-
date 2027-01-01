const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrPreciseFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export function formatINR(value, precise = false) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  const num = Number(value);
  return precise && !Number.isInteger(num)
    ? inrPreciseFormatter.format(num)
    : inrFormatter.format(num);
}

export function formatCompactINR(value) {
  if (value === null || value === undefined) return "";
  const num = Number(value);
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}k`;
  return `₹${Math.round(num)}`;
}

export function formatDateTime(isoLike) {
  if (!isoLike) return "Never";
  const normalized = isoLike.replace(" ", "T");
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoLike;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatShortDate(isoLike) {
  if (!isoLike) return "";
  const normalized = isoLike.replace(" ", "T");
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoLike;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getProductStatus(product) {
  if (product.current_price === null || product.current_price === undefined) {
    return {
      key: "pending",
      label: "Awaiting Check",
      className:
        "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
    };
  }
  if (product.current_price <= product.target_price) {
    return {
      key: "target_hit",
      label: "Target Hit",
      className:
        "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
    };
  }
  if (product.current_price <= product.target_price * 1.05) {
    return {
      key: "close",
      label: "Close to Target",
      className:
        "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
    };
  }
  return {
    key: "tracking",
    label: "Tracking",
    className:
      "bg-indigo-50 text-indigo-700 ring-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30",
  };
}

export function getGapInfo(product) {
  if (product.current_price === null || product.current_price === undefined) {
    return null;
  }
  const diff = product.current_price - product.target_price;
  const pct = (diff / product.target_price) * 100;
  return { diff, pct };
}
