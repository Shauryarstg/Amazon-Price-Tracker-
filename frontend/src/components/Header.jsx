import {
  LogOut,
  MailCheck,
  MailWarning,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  TrendingDown,
} from "lucide-react";

export default function Header({
  user,
  emailStatus,
  checkingAll,
  onCheckAll,
  onAddProduct,
  theme,
  onToggleTheme,
  onLogout,
}) {
  const emailConfigured = emailStatus?.configured;
  const isDark = theme === "dark";
  const initial = (user?.name || user?.email || "U").charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md transition-colors duration-200 dark:border-slate-800/80 dark:bg-slate-950/75">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm shadow-indigo-200 dark:shadow-lg dark:shadow-indigo-950/60 dark:ring-1 dark:ring-white/10">
            <TrendingDown className="h-5 w-5" strokeWidth={2.25} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Amazon Price Tracker
              </h1>
              <span className="hidden rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-block dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                amazon.in
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monitor price drops &amp; get instant email alerts
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            title={
              emailConfigured
                ? `Price-drop alerts will be sent to ${user?.email || "your email"}`
                : "Set RESEND_API_KEY and SENDER_EMAIL on the backend to enable email alerts"
            }
            className={`hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset md:inline-flex ${
              emailConfigured
                ? "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30"
                : "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30"
            }`}
          >
            {emailConfigured ? (
              <MailCheck className="h-3.5 w-3.5" />
            ) : (
              <MailWarning className="h-3.5 w-3.5" />
            )}
            <span>{emailConfigured ? "Alerts Ready" : "Alerts Off"}</span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-900 dark:text-amber-300 dark:hover:border-slate-600 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onCheckAll}
            disabled={checkingAll}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:shadow-none dark:hover:border-slate-600 dark:hover:bg-slate-800"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                checkingAll
                  ? "animate-spin text-indigo-600 dark:text-indigo-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            />
            <span className="hidden sm:inline">
              {checkingAll ? "Checking..." : "Check All"}
            </span>
          </button>

          <button
            type="button"
            onClick={onAddProduct}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 active:scale-[0.99] dark:shadow-lg dark:shadow-indigo-950/50 dark:hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" strokeWidth={2.25} />
            <span>Add Product</span>
          </button>

          <div className="ml-1 flex items-center gap-2 border-l border-slate-200 pl-3 dark:border-slate-800">
            <div
              title={`${user?.name || ""} (${user?.email || ""})`}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
            >
              {initial}
            </div>
            <span className="hidden max-w-[110px] truncate text-xs font-medium text-slate-700 lg:inline dark:text-slate-300">
              {user?.name}
            </span>
            <button
              type="button"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
