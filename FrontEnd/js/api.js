// Every request the frontend makes goes through this file. The backend must follow API_CONTRACT.md.
import { API_BASE } from "./config.js";

/* ---------- Sign-in state (kept for the browser tab only) ---------- */
const KEY = "library.auth";
let memory = null;
export const auth = {
  get() {
    try { return JSON.parse(sessionStorage.getItem(KEY)) ?? memory; } catch { return memory; }
  },
  set(value) {
    memory = value;
    try { sessionStorage.setItem(KEY, JSON.stringify(value)); } catch { /* private mode */ }
  },
  clear() {
    memory = null;
    try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
  },
  valid() {
    const a = this.get();
    return !!a && (!a.expiresAt || new Date(a.expiresAt) > new Date());
  },
};

/* ---------- HTTP ---------- */
function describeError(data, status) {
  if (data?.message || data?.error) return data.message ?? data.error; // error text from the backend
  if (data?.errors) return Object.values(data.errors).flat().join(" "); // validation errors
  if (status === 401) return "Your session has expired. Please sign in again.";
  return "Something went wrong. Please try again.";
}

async function request(path, { method = "GET", query, body } = {}) {
  const url = new URL(API_BASE + path);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== "" && v !== false) url.searchParams.set(k, v);
  }
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const session = auth.get();
  if (session?.token) headers.Authorization = `Bearer ${session.token}`;

  let res;
  try {
    res = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new Error("Cannot reach the server. Check that the API is running.");
  }

  const data = await res.json().catch(() => null);
  if (res.status === 401 && path !== "/api/auth/login") {
    auth.clear();
    if (location.pathname.endsWith("admin.html")) location.replace("login.html");
  }
  if (!res.ok) throw new Error(describeError(data, res.status));
  return data;
}

export const api = {
  get: (path, query) => request(path, { query }),
  post: (path, body) => request(path, { method: "POST", body: body ?? {} }),
  put: (path, body) => request(path, { method: "PUT", body }),
};
