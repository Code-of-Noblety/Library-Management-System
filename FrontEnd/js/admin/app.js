import { auth } from "../api.js";
import { LOGIN_PAGE } from "../config.js";
import { $, esc, icons, toast } from "../ui.js";

if (!auth.valid()) location.replace(LOGIN_PAGE);

const routes = {
  dashboard: { title: "Dashboard", icon: "dashboard", group: "Overview", load: () => import("./dashboard.js") },
  kiosk:     { title: "Visit kiosk", icon: "kiosk", group: "Library", load: () => import("./kiosk.js") },
  visits:    { title: "Visit logs", icon: "visits", group: "Library", load: () => import("./visits.js") },
  books:     { title: "Books", icon: "books", group: "Collection", load: () => import("./books.js") },
  borrowing: { title: "Borrowing", icon: "borrowing", group: "Collection", load: () => import("./borrowing.js") },
  fines:     { title: "Fines", icon: "fines", group: "Collection", load: () => import("./fines.js") },
  setup:     { title: "Programs & lists", icon: "setup", group: "Setup", load: () => import("./setup.js") },
};

/* ---------- Shell ---------- */
$("#logo").innerHTML = icons.books;
$("#toggleNav").innerHTML = icons.menu;
$("#logout").innerHTML = icons.logout;
$("#publicLink").innerHTML = `Public catalog ${icons.external}`;
$("#who").textContent = auth.get()?.fullName ?? "";

let lastGroup = "";
$("#nav").innerHTML = Object.entries(routes).map(([key, r]) => {
  const label = r.group !== lastGroup ? `<div class="nav-label">${esc(r.group)}</div>` : "";
  lastGroup = r.group;
  return `${label}<a href="#/${key}" data-route="${key}">${icons[r.icon]}<span>${esc(r.title)}</span></a>`;
}).join("");

const NAV_KEY = "library.navHidden";
const store = { get: () => { try { return localStorage.getItem(NAV_KEY); } catch { return null; } }, set: (v) => { try { localStorage.setItem(NAV_KEY, v); } catch { /* ignore */ } } };
if (store.get() === "1" || window.innerWidth < 900) document.body.classList.add("nav-hidden");
$("#toggleNav").addEventListener("click", () => {
  const hidden = document.body.classList.toggle("nav-hidden");
  store.set(hidden ? "1" : "0");
});
$("#logout").addEventListener("click", () => { auth.clear(); location.replace(LOGIN_PAGE); });

/* Kiosk mode: hides the sidebar and top bar and goes full screen (used by the entrance computer). */
export function enterKioskMode() {
  document.body.classList.add("kiosk-mode");
  $("#exitKiosk").hidden = false;
  document.documentElement.requestFullscreen?.().catch(() => {});
}
export function exitKioskMode() {
  document.body.classList.remove("kiosk-mode");
  $("#exitKiosk").hidden = true;
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
}
$("#exitKiosk").addEventListener("click", exitKioskMode);
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) exitKioskMode(); });
window.addEventListener("hashchange", () => { if (document.body.classList.contains("kiosk-mode")) exitKioskMode(); });
window.libraryKiosk = { enterKioskMode };

/* ---------- Router ---------- */
let cleanup = null;
async function show() {
  const key = location.hash.replace("#/", "") || "dashboard";
  const route = routes[key] ?? routes.dashboard;
  const active = routes[key] ? key : "dashboard";

  cleanup?.(); cleanup = null;
  document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.route === active));
  $("#title").textContent = route.title;
  document.title = `${route.title} · Campus Library`;

  const view = $("#view");
  view.innerHTML = '<div class="loading">Loading…</div>';
  try {
    const mod = await route.load();
    view.innerHTML = "";
    cleanup = (await mod.render(view)) ?? null;
  } catch (e) {
    view.innerHTML = `<div class="card empty"><strong>Could not load this page</strong>${esc(e.message)}</div>`;
    toast(e.message, "error");
  }
}
// Pages load one at a time, so a slow page can never draw over the page you just opened.
let queue = Promise.resolve();
const navigate = () => { queue = queue.then(show, show); };
window.addEventListener("hashchange", navigate);
navigate();
