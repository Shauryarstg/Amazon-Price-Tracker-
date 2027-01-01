import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Info, Loader2, X } from "lucide-react";
import { api, clearToken, getToken, setToken, setUnauthorizedHandler } from "./api";
import AuthPage from "./components/AuthPage";
import Header from "./components/Header";
import StatsGrid from "./components/StatsGrid";
import ProductList from "./components/ProductList";
import PriceChart from "./components/PriceChart";
import AddProductModal from "./components/AddProductModal";
import { formatINR } from "./utils/format";

function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const styles = {
    success:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-slate-900/95 dark:text-emerald-300",
    error:
      "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-slate-900/95 dark:text-rose-300",
    info:
      "border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-500/30 dark:bg-slate-900/95 dark:text-indigo-300",
  };
  const Icon =
    toast.type === "success"
      ? CheckCircle2
      : toast.type === "error"
        ? AlertCircle
        : Info;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-slide-up">
      <div
        className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-lg ${styles[toast.type] || styles.info}`}
      >
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="flex-1 text-xs leading-relaxed font-medium">
          {toast.message}
        </p>
        <button
          type="button"
          onClick={onDismiss}
          className="cursor-pointer rounded p-0.5 opacity-70 hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => Boolean(getToken()));

  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [emailStatus, setEmailStatus] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [checkingAll, setCheckingAll] = useState(false);
  const [checkingId, setCheckingId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [toast, setToast] = useState(null);
  const [backendError, setBackendError] = useState("");

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Ignore storage errors.
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const showToast = useCallback((message, type = "info") => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const resetSession = useCallback(() => {
    clearToken();
    setUser(null);
    setProducts([]);
    setSummary(null);
    setSelectedId(null);
    setHistory([]);
    setBackendError("");
    setModalOpen(false);
    setEditingProduct(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      resetSession();
      showToast("Your session expired. Please sign in again.", "info");
    });
    return () => setUnauthorizedHandler(null);
  }, [resetSession, showToast]);

  // Restore existing session on initial page load.
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }
    api
      .me()
      .then((me) => setUser(me))
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    try {
      const [prods, sum, status] = await Promise.all([
        api.getProducts(),
        api.getSummary(),
        api.getStatus(),
      ]);
      setProducts(prods);
      setSummary(sum);
      setEmailStatus(status);
      setBackendError("");
      setSelectedId((prev) => {
        if (prev && prods.some((p) => p.id === prev)) return prev;
        return prods[0]?.id ?? null;
      });
    } catch (err) {
      setBackendError(
        err.message || "Unable to connect to the FastAPI backend."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  const loadHistory = useCallback(
    async (productId) => {
      if (!user || !productId) {
        setHistory([]);
        return;
      }
      setHistoryLoading(true);
      try {
        const rows = await api.getHistory(productId);
        setHistory(rows);
      } catch {
        setHistory([]);
      } finally {
        setHistoryLoading(false);
      }
    },
    [user]
  );

  useEffect(() => {
    if (user) {
      setLoading(true);
      loadDashboard();
    }
  }, [user, loadDashboard]);

  useEffect(() => {
    if (user) {
      loadHistory(selectedId);
    }
  }, [user, selectedId, loadHistory]);

  function handleAuthSuccess(authResponse) {
    setToken(authResponse.access_token);
    setUser(authResponse.user);
    showToast(`Welcome, ${authResponse.user.name}!`, "success");
  }

  function handleLogout() {
    resetSession();
    showToast("Signed out successfully.", "info");
  }

  const selectedProduct = products.find((p) => p.id === selectedId) ?? null;

  async function handleSaveProduct(payload, productId) {
    if (productId) {
      await api.updateProduct(productId, payload);
      showToast("Product updated successfully.", "success");
    } else {
      const created = await api.createProduct(payload);
      setSelectedId(created.id);
      showToast(`Added "${created.title}" to your watchlist.`, "success");
    }
    await loadDashboard();
    if (productId && productId === selectedId) {
      await loadHistory(productId);
    }
  }

  async function handleDeleteProduct(productId) {
    try {
      await api.deleteProduct(productId);
      showToast("Product removed from watchlist.", "info");
      await loadDashboard();
    } catch (err) {
      showToast(err.message || "Failed to delete product.", "error");
    }
  }

  async function handleCheckOne(product) {
    setCheckingId(product.id);
    try {
      const result = await api.checkOne(product.id);
      if (result.status === "error") {
        showToast(`Check failed: ${result.error}`, "error");
      } else if (result.status === "target_reached") {
        showToast(
          `Target reached for ${result.title} (${formatINR(result.price)})${
            result.email_sent ? " — alert email sent!" : "!"
          }`,
          "success"
        );
      } else {
        showToast(
          `Updated ${result.title}: ${formatINR(result.price)}`,
          "info"
        );
      }
      await loadDashboard();
      if (product.id === selectedId) {
        await loadHistory(product.id);
      }
    } catch (err) {
      showToast(err.message || "Price check failed.", "error");
    } finally {
      setCheckingId(null);
    }
  }

  async function handleCheckAll() {
    if (!products.length) {
      showToast("Add a product before running a price check.", "info");
      return;
    }
    setCheckingAll(true);
    try {
      const summaryResult = await api.checkAll();
      const tone =
        summaryResult.failed === summaryResult.total
          ? "error"
          : summaryResult.alerts_triggered > 0
            ? "success"
            : "info";
      showToast(
        `Checked ${summaryResult.succeeded}/${summaryResult.total} products • ${summaryResult.alerts_triggered} alert(s) • ${summaryResult.failed} failed`,
        tone
      );
      await loadDashboard();
      if (selectedId) {
        await loadHistory(selectedId);
      }
    } catch (err) {
      showToast(err.message || "Bulk price check failed.", "error");
    } finally {
      setCheckingAll(false);
    }
  }

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
          <span>Loading your watchlist...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthPage
          onAuthSuccess={handleAuthSuccess}
          theme={theme}
          onToggleTheme={toggleTheme}
          apiLogin={api.login}
          apiRegister={api.register}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        user={user}
        emailStatus={emailStatus}
        checkingAll={checkingAll}
        onCheckAll={handleCheckAll}
        onAddProduct={() => {
          setEditingProduct(null);
          setModalOpen(true);
        }}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {backendError && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <p className="font-semibold">Backend unavailable</p>
              <p className="mt-0.5 text-xs text-rose-700 dark:text-rose-300/90">
                {backendError} Start the API server with{" "}
                <code className="rounded bg-rose-100 px-1.5 py-0.5 font-mono text-rose-900 dark:bg-rose-500/20 dark:text-rose-200">
                  uvicorn backend.main:app --reload
                </code>
                .
              </p>
            </div>
          </div>
        )}

        <StatsGrid summary={summary} loading={loading} />

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ProductList
              products={products}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onEdit={(product) => {
                setEditingProduct(product);
                setModalOpen(true);
              }}
              onDelete={handleDeleteProduct}
              onCheckOne={handleCheckOne}
              checkingId={checkingId}
              loading={loading}
            />
          </div>

          <div className="lg:col-span-5">
            <PriceChart
              product={selectedProduct}
              history={history}
              loading={historyLoading}
              theme={theme}
            />
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-8 pt-2 text-center text-xs text-slate-400 sm:px-6 lg:px-8 dark:text-slate-500">
        Amazon Price Tracker &middot; FastAPI + SQLite + React + Tailwind CSS
      </footer>

      <AddProductModal
        open={modalOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setModalOpen(false);
          setEditingProduct(null);
        }}
        onSubmit={handleSaveProduct}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
