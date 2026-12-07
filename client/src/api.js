const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export const getToken = () => localStorage.getItem("token");
export const setSession = (token, admin) => {
  localStorage.setItem("token", token);
  localStorage.setItem("admin", JSON.stringify(admin || {}));
};
export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("admin");
};
export const getAdmin = () => {
  try {
    return JSON.parse(localStorage.getItem("admin")) || {};
  } catch {
    return {};
  }
};

async function request(method, path, body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }

  // Expired / invalid token -> back to login (but not for the login call itself)
  if (res.status === 401 && path !== "/auth/login") {
    clearSession();
    window.location.href = "/login";
  }

  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export const api = {
  get: (p) => request("GET", p),
  post: (p, b) => request("POST", p, b),
  put: (p, b) => request("PUT", p, b),
  patch: (p, b) => request("PATCH", p, b),
  del: (p) => request("DELETE", p),
};

// ---------- small formatting helpers shared by pages ----------
export const money = (n) => `₹${Number(n || 0)}`;
export const money2 = (n) => `₹${Number(n || 0).toFixed(2)}`;

export const fmtDate = (d) => {
  const x = new Date(d);
  const dd = String(x.getDate()).padStart(2, "0");
  const mm = String(x.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${x.getFullYear()}`;
};

export const fmtDateTime = (d) =>
  new Date(d)
    .toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .replace("am", "am")
    .replace("AM", "am")
    .replace("PM", "pm");
