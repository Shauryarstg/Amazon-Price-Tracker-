import { useEffect, useState } from "react";
import { AlertCircle, Loader2, X } from "lucide-react";

export default function AddProductModal({
  open,
  editingProduct,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(editingProduct);

  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [autoFetch, setAutoFetch] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editingProduct) {
      setUrl(editingProduct.url);
      setTitle(editingProduct.title);
      setTargetPrice(String(editingProduct.target_price));
      setAutoFetch(false);
    } else {
      setUrl("");
      setTitle("");
      setTargetPrice("");
      setAutoFetch(true);
    }
  }, [open, editingProduct]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const rawUrl = url.trim();
    const normalizedUrl = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : `https://${rawUrl}`;

    let parsedUrl;
    try {
      parsedUrl = new URL(normalizedUrl);
    } catch {
      setError("Please enter a valid Amazon URL (e.g. amazon.in/dp/...)");
      return;
    }

    if (
      !parsedUrl.hostname.toLowerCase().includes("amazon.") &&
      !parsedUrl.hostname.toLowerCase().includes("amzn.")
    ) {
      setError("Please enter a valid Amazon product URL.");
      return;
    }

    const parsedTarget = Number(targetPrice);
    if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      setError("Target price must be a positive number.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = isEditing
        ? {
          url: normalizedUrl,
          title: title.trim() || undefined,
          target_price: parsedTarget,
        }
        : {
          url: normalizedUrl,
          title: title.trim() || undefined,
          target_price: parsedTarget,
          auto_fetch: autoFetch,
        };
      await onSubmit(payload, editingProduct?.id);
      onClose();
    } catch (err) {
      setError(err.message || "Could not save product.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs dark:bg-slate-950/70"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="animate-slide-up w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-2xl dark:shadow-black/60"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {isEditing ? "Edit Tracked Product" : "Track New Product"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {isEditing
                ? "Update the display title, URL, or alert threshold."
                : "Paste an Amazon India URL and set your target price in INR."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Amazon Product URL{" "}
              <span className="text-rose-500 dark:text-rose-400">*</span>
            </label>
            <input
              type="text"
              inputMode="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="amazon.in/dp/XXXXXXXXXX or https://..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Target Price (₹){" "}
                <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <input
                type="number"
                required
                min="1"
                step="any"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                placeholder="45000"
                className="tabular-nums w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Product Name{" "}
                <span className="font-normal text-slate-400 dark:text-slate-500">
                  (optional)
                </span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isEditing ? "Product title" : "Auto-fetched from page"}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {!isEditing && (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
              <input
                type="checkbox"
                checked={autoFetch}
                onChange={(e) => setAutoFetch(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-900 dark:accent-indigo-500"
              />
              <div>
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                  Fetch title &amp; current price immediately
                </p>
                <p className="text-[11px] text-slate-500">
                  Automatically scrapes the product page when saving
                </p>
              </div>
            </label>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-lg dark:shadow-indigo-950/50 dark:hover:bg-indigo-500"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing
                ? "Save Changes"
                : submitting
                  ? "Adding..."
                  : "Add to Watchlist"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
