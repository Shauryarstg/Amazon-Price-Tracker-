import { useMemo, useState } from "react";
import {
  ExternalLink,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import {
  formatDateTime,
  formatINR,
  getGapInfo,
  getProductStatus,
} from "../utils/format";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "target_hit", label: "Target Hit" },
  { key: "close", label: "Close" },
  { key: "tracking", label: "Tracking" },
];

export default function ProductList({
  products,
  selectedId,
  onSelect,
  onEdit,
  onDelete,
  onCheckOne,
  checkingId,
  loading,
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const status = getProductStatus(product);
      const matchesFilter = filter === "all" || status.key === filter;
      const matchesQuery =
        !query.trim() ||
        product.title.toLowerCase().includes(query.toLowerCase());
      return matchesFilter && matchesQuery;
    });
  }, [products, filter, query]);

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-colors dark:border-slate-800/80 dark:bg-slate-900/80 dark:shadow-none dark:backdrop-blur-xs">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800/80">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Watchlist
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select a product to inspect its price history trend
          </p>
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700/80 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:bg-slate-950 dark:focus:ring-indigo-500/20"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-slate-50/50 px-5 py-2.5 dark:border-slate-800/80 dark:bg-slate-950/40">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition ${filter === item.key
              ? "bg-slate-900 text-white shadow-xs dark:bg-indigo-600 dark:shadow-indigo-950/50"
              : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              }`}
          >
            {item.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-slate-400 dark:text-slate-500">
          {filtered.length} {filtered.length === 1 ? "item" : "items"}
        </span>
      </div>

      {loading ? (
        <div className="space-y-3 p-5">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/70"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {products.length === 0
              ? "No products in your watchlist yet."
              : "No products match your filter."}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {products.length === 0
              ? 'Click "Add Product" to start tracking an Amazon India item.'
              : "Try clearing the search query or selecting a different status filter."}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {filtered.map((product) => {
            const status = getProductStatus(product);
            const gap = getGapInfo(product);
            const isSelected = product.id === selectedId;
            const isChecking = checkingId === product.id;

            let progress = 0;
            if (product.current_price != null && product.target_price > 0) {
              progress = Math.min(
                100,
                Math.max(8, (product.target_price / product.current_price) * 100)
              );
            }

            return (
              <li
                key={product.id}
                onClick={() => onSelect(product.id)}
                className={`group cursor-pointer p-5 transition ${isSelected
                  ? "bg-indigo-50/50 ring-1 ring-inset ring-indigo-200/70 dark:bg-indigo-500/10 dark:ring-indigo-500/30"
                  : "hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${status.className}`}
                        >
                          {status.label}
                        </span>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          {product.history_count}{" "}
                          {product.history_count === 1 ? "check" : "checks"}
                        </span>
                      </div>
                      <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
                        {product.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                        Updated {formatDateTime(product.last_checked)}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="tabular-nums text-lg font-bold text-slate-900 dark:text-slate-50">
                        {formatINR(product.current_price)}
                      </p>
                      <p className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                        Target {formatINR(product.target_price)}
                      </p>
                    </div>
                  </div>

                  {gap && (
                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span
                          className={
                            gap.diff <= 0
                              ? "font-medium text-emerald-700 dark:text-emerald-400"
                              : "text-slate-500 dark:text-slate-400"
                          }
                        >
                          {gap.diff <= 0
                            ? `${formatINR(Math.abs(gap.diff))} below target`
                            : `${formatINR(gap.diff)} above target (+${gap.pct.toFixed(1)}%)`}
                        </span>
                        <span className="tabular-nums text-slate-400 dark:text-slate-500">
                          {progress.toFixed(0)}% to target
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${gap.diff <= 0
                            ? "bg-emerald-500 dark:bg-emerald-400"
                            : gap.pct <= 5
                              ? "bg-amber-400"
                              : "bg-indigo-500 dark:bg-indigo-400"
                            }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div
                    className="flex flex-wrap items-center justify-end gap-1.5 pt-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <a
                      href={product.url}
                      target="_blank"
                      rel="noreferrer"
                      title="Open on Amazon"
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Amazon
                    </a>
                    <button
                      type="button"
                      onClick={() => onCheckOne(product)}
                      disabled={isChecking}
                      title="Check price now"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100/70 disabled:opacity-50 dark:text-indigo-300 dark:hover:bg-indigo-500/15"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isChecking ? "animate-spin" : ""}`}
                      />
                      {isChecking ? "Checking..." : "Check"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      title="Edit product"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    {confirmDeleteId === product.id ? (
                      <div className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:ring-rose-500/30">
                        <span className="text-[11px] font-medium text-rose-700 dark:text-rose-300">
                          Remove?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(product.id);
                            setConfirmDeleteId(null);
                          }}
                          className="cursor-pointer rounded bg-rose-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-rose-500"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="cursor-pointer rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-rose-100 dark:text-slate-300 dark:hover:bg-rose-500/20"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(product.id)}
                        title="Delete product"
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
