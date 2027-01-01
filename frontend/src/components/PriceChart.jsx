import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownRight, ArrowUpRight, LineChart as LineChartIcon } from "lucide-react";
import {
  formatCompactINR,
  formatDateTime,
  formatINR,
  formatShortDate,
} from "../utils/format";

function CustomTooltip({ active, payload, targetPrice }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  const diff = point.price - targetPrice;

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/95 dark:shadow-xl dark:shadow-black/40">
      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
        {formatDateTime(point.checked_at)}
      </p>
      <p className="tabular-nums mt-1 text-base font-bold text-slate-900 dark:text-slate-50">
        {formatINR(point.price, true)}
      </p>
      <p
        className={`tabular-nums mt-0.5 text-[11px] font-medium ${diff <= 0
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-amber-600 dark:text-amber-400"
          }`}
      >
        {diff <= 0
          ? `${formatINR(Math.abs(diff))} below target`
          : `${formatINR(diff)} above target`}
      </p>
    </div>
  );
}

export default function PriceChart({ product, history, loading, theme }) {
  const isDark = theme === "dark";

  const chartColors = useMemo(
    () => ({
      stroke: isDark ? "#818cf8" : "#4f46e5",
      gradientTopOpacity: isDark ? 0.32 : 0.22,
      grid: isDark ? "#1e293b" : "#e2e8f0",
      tick: isDark ? "#94a3b8" : "#64748b",
      target: isDark ? "#34d399" : "#10b981",
      targetLabel: isDark ? "#34d399" : "#059669",
      activeDotStroke: isDark ? "#0f172a" : "#ffffff",
    }),
    [isDark]
  );

  const stats = useMemo(() => {
    if (!history.length) return null;
    const prices = history.map((h) => h.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    return { min, max, avg };
  }, [history]);

  const yDomain = useMemo(() => {
    if (!product || !history.length) return ["auto", "auto"];
    const values = [...history.map((h) => h.price), product.target_price];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = Math.max((max - min) * 0.25, min * 0.015);
    return [Math.max(0, Math.floor(min - padding)), Math.ceil(max + padding)];
  }, [product, history]);

  if (!product) {
    return (
      <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/50">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
          <LineChartIcon className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
          Select a product to view trends
        </h3>
        <p className="mt-1 max-w-xs text-xs text-slate-500">
          Click any item in your watchlist to visualize historical prices against
          your target threshold.
        </p>
      </div>
    );
  }

  return (
    <div className="sticky top-24 flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-colors dark:border-slate-800/80 dark:bg-slate-900/80 dark:shadow-none dark:backdrop-blur-xs">
      <div className="border-b border-slate-100 p-5 dark:border-slate-800/80">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Price History
            </p>
            <h2 className="mt-1 line-clamp-2 text-base font-semibold text-slate-900 dark:text-slate-100">
              {product.title}
            </h2>
          </div>
          {product.price_change !== null && product.price_change !== 0 && (
            <span
              className={`tabular-nums inline-flex shrink-0 items-center gap-0.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${product.price_change < 0
                ? "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30"
                : "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30"
                }`}
            >
              {product.price_change < 0 ? (
                <ArrowDownRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowUpRight className="h-3.5 w-3.5" />
              )}
              {formatINR(Math.abs(product.price_change))}
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Lowest
            </p>
            <p className="tabular-nums mt-0.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              {stats ? formatINR(stats.min) : "—"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Average
            </p>
            <p className="tabular-nums mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
              {stats ? formatINR(stats.avg) : "—"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Highest
            </p>
            <p className="tabular-nums mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
              {stats ? formatINR(stats.max) : "—"}
            </p>
          </div>
        </div>
      </div>

      <div className="p-5">
        {loading ? (
          <div className="h-72 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/70" />
        ) : history.length === 0 ? (
          <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-slate-100 bg-slate-50/70 px-6 text-center dark:border-slate-800 dark:bg-slate-950/50">
            <LineChartIcon className="h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">
              No price history yet
            </p>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              Click &ldquo;Check&rdquo; on this product to record its first price point.
            </p>
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={history}
                margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
              >
                <defs>
                  <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={chartColors.stroke}
                      stopOpacity={chartColors.gradientTopOpacity}
                    />
                    <stop
                      offset="95%"
                      stopColor={chartColors.stroke}
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={chartColors.grid}
                />
                <XAxis
                  dataKey="checked_at"
                  tickFormatter={formatShortDate}
                  tick={{ fontSize: 11, fill: chartColors.tick }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={28}
                />
                <YAxis
                  domain={yDomain}
                  tickFormatter={formatCompactINR}
                  tick={{ fontSize: 11, fill: chartColors.tick }}
                  tickLine={false}
                  axisLine={false}
                  width={62}
                />
                <Tooltip
                  content={<CustomTooltip targetPrice={product.target_price} />}
                />
                <ReferenceLine
                  y={product.target_price}
                  stroke={chartColors.target}
                  strokeDasharray="5 5"
                  strokeWidth={1.75}
                  label={{
                    value: `Target ${formatCompactINR(product.target_price)}`,
                    position: "insideBottomRight",
                    fill: chartColors.targetLabel,
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke={chartColors.stroke}
                  strokeWidth={2.5}
                  fill="url(#priceGradient)"
                  dot={{ r: 3, fill: chartColors.stroke, strokeWidth: 0 }}
                  activeDot={{
                    r: 5,
                    fill: chartColors.stroke,
                    stroke: chartColors.activeDotStroke,
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
              Observed Price
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0 w-4 border-t-2 border-dashed border-emerald-500 dark:border-emerald-400" />
              Target ({formatINR(product.target_price)})
            </span>
          </div>
          <span className="tabular-nums text-[11px] text-slate-400 dark:text-slate-500">
            {history.length} data {history.length === 1 ? "point" : "points"}
          </span>
        </div>
      </div>
    </div>
  );
}
