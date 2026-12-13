// Every request the frontend makes goes through this file. The backend must follow API_CONTRACT.md.
import { API_BASE, LOGIN_PAGE, KIOSK_PAGE } from "./config.js";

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
// Every request in the app ends up in send() below: one plain fetch, then response.json().
// Example, the same thing written out for login:
//   const response = await fetch(API_BASE + "/api/auth/login", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ username, password, librarianId })
//   });
//   const data = await response.json();

function makeUrl(path, query) {
  const params = new URLSearchParams();
  for (const key in query) {
    const value = query[key];
    if (value !== undefined && value !== null && value !== "" && value !== false) params.set(key, value);
  }
  const text = params.toString();
  return API_BASE + path + (text ? "?" + text : "");
}

function errorText(data, status) {
  if (data && (data.message || data.error)) return data.message || data.error;
  if (data && data.errors) return Object.values(data.errors).flat().join(" ");
  if (status === 401) return "Your session has expired. Please sign in again.";
  return "Something went wrong. Please try again.";
}

async function send(method, path, query, body) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const session = auth.get();
  if (session && session.token) headers["Authorization"] = "Bearer " + session.token;

  let response;
  try {
    response = await fetch(makeUrl(path, query), {
      method: method,
      headers: headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Check that the backend is running.");
  }

  const data = await response.json().catch(() => null);

  if (response.status === 401 && path !== "/api/auth/login") {
    auth.clear();
    if (!location.pathname.includes("login")) {
      location.replace(location.pathname.includes("kiosk") ? LOGIN_PAGE + "?next=" + KIOSK_PAGE : LOGIN_PAGE);
    }
  }
  // A failed request is a non-2xx status, or a body like { success: false, message: "..." }
  if (!response.ok || (data && data.success === false)) throw new Error(errorText(data, response.status));
  return data;
}

export const api = {
  get: (path, query) => send("GET", path, query),
  post: (path, body) => send("POST", path, undefined, body === undefined ? {} : body),
  put: (path, body) => send("PUT", path, undefined, body),
};
