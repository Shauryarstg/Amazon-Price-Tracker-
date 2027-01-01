import { Activity, BellRing, Package, Target } from "lucide-react";
import { formatDateTime, formatINR } from "../utils/format";

export default function StatsGrid({ summary, loading }) {
  const cards = [
    {
      label: "Tracked Products",
      value: loading ? "—" : summary?.total_products ?? 0,
      sub: summary?.last_checked
        ? `Last check: ${formatDateTime(summary.last_checked)}`
        : "No checks yet",
      icon: Package,
      iconBg:
        "bg-indigo-50 text-indigo-600 ring-indigo-200/60 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/25",
    },
    {
      label: "Target Hits",
      value: loading ? "—" : summary?.alerts_triggered ?? 0,
      sub:
        summary?.total_potential_savings > 0
          ? `${formatINR(summary.total_potential_savings)} below target`
          : "Waiting for price drops",
      icon: BellRing,
      iconBg:
        "bg-emerald-50 text-emerald-600 ring-emerald-200/60 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25",
      highlight: (summary?.alerts_triggered ?? 0) > 0,
    },
    {
      label: "Close to Target",
      value: loading ? "—" : summary?.close_to_target ?? 0,
      sub: "Within 5% of target price",
      icon: Target,
      iconBg:
        "bg-amber-50 text-amber-600 ring-amber-200/60 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/25",
    },
    {
      label: "Price Checks Logged",
      value: loading ? "—" : summary?.total_checks ?? 0,
      sub:
        summary?.lowest_price != null
          ? `Lowest tracked: ${formatINR(summary.lowest_price)}`
          : "Start checking prices",
      icon: Activity,
      iconBg:
        "bg-violet-50 text-violet-600 ring-violet-200/60 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/25",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`rounded-2xl border bg-white p-5 shadow-xs transition hover:shadow-sm dark:bg-slate-900/80 dark:shadow-none dark:backdrop-blur-xs dark:hover:bg-slate-900 ${card.highlight
              ? "border-emerald-200 ring-1 ring-emerald-100 dark:border-emerald-500/40 dark:ring-emerald-500/20"
              : "border-slate-200/80 dark:border-slate-800/80 dark:hover:border-slate-700"
              }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="tabular-nums mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" strokeWidth={2} />
              </div>
            </div>
            <p className="mt-3 truncate text-xs text-slate-500 dark:text-slate-400">
              {card.sub}
            </p>
          </div>
        );
      })}
    </section>
  );
}
