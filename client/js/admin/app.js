import { auth } from "../api.js";
import { LOGIN_PAGE, KIOSK_PAGE } from "../config.js";
import { $, esc, icons, toast } from "../ui.js";

if (!auth.valid()) location.replace(LOGIN_PAGE);

const routes = {
  dashboard: { title: "Dashboard", icon: "dashboard", group: "Overview", load: () => import("./dashboard.js") },
  kiosk:     { title: "Visit kiosk", icon: "kiosk", group: "Library", href: KIOSK_PAGE },   // opens the separate kiosk page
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
  if (r.href) return `${label}<a href="${r.href}" target="_blank" rel="noopener">${icons[r.icon]}<span>${esc(r.title)}</span>${icons.external}</a>`;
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

/* ---------- Router ---------- */
let cleanup = null;
async function show() {
  const key = location.hash.replace("#/", "") || "dashboard";
  const found = routes[key]?.load ? routes[key] : null;
  const route = found ?? routes.dashboard;
  const active = found ? key : "dashboard";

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
