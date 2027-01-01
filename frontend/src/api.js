const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");
const TOKEN_KEY = "price_tracker_token";

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Ignore storage quota/access errors.
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors.
  }
}

async function request(path, options = {}, { skipAuthRedirect = false } = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (response.status === 401 && !skipAuthRedirect && unauthorizedHandler) {
    clearToken();
    unauthorizedHandler();
  }

  if (!response.ok) {
    const detail = data?.detail;
    const message = Array.isArray(detail)
      ? detail.map((d) => d.msg).join(" ")
      : detail || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  // Public
  getStatus: () => request("/status", {}, { skipAuthRedirect: true }),

  // Auth
  register: (payload) =>
    request(
      "/auth/register",
      { method: "POST", body: JSON.stringify(payload) },
      { skipAuthRedirect: true }
    ),
  login: (payload) =>
    request(
      "/auth/login",
      { method: "POST", body: JSON.stringify(payload) },
      { skipAuthRedirect: true }
    ),
  me: () => request("/auth/me", {}, { skipAuthRedirect: true }),

  // Protected dashboard routes
  getSummary: () => request("/summary"),
  getProducts: () => request("/products"),
  getHistory: (productId, limit = 200) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (productId != null) params.set("product_id", String(productId));
    return request(`/history?${params.toString()}`);
  },
  createProduct: (payload) =>
    request("/products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProduct: (id, payload) =>
    request(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteProduct: (id) =>
    request(`/products/${id}`, {
      method: "DELETE",
    }),
  checkAll: () =>
    request("/check", {
      method: "POST",
    }),
  checkOne: (id) =>
    request(`/products/${id}/check`, {
      method: "POST",
    }),
};
