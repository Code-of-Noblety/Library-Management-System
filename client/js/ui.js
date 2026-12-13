// Small UI helpers shared by every page: escaping, formatting, toasts, modals, typeahead, icons.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function debounce(fn, ms = 250) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

/* ---------- Formatting ---------- */
export const fmtDate = (iso) =>
  iso ? new Date(iso + "T00:00:00").toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" }) : "—";

export function fmtTime(t) {
  if (!t) return "—";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export const peso = (n) => "₱" + Number(n || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const BADGES = {
  Available: "success", Borrowed: "info", Returned: "success", Overdue: "danger", Lost: "neutral", Damaged: "warning",
  Inside: "success", Left: "neutral", Unpaid: "warning", Paid: "success",
};
export const badge = (status) => `<span class="badge ${BADGES[status] || "neutral"}">${esc(status)}</span>`;

/* ---------- Icons (stroke icons, 24px grid) ---------- */
const svg = (p, s = 18) =>
  `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
export const icons = {
  dashboard: svg('<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>'),
  kiosk: svg('<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'),
  visits: svg('<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h6"/>'),
  books: svg('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'),
  borrowing: svg('<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>'),
  fines: svg('<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
  setup: svg('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'),
  menu: svg('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', 16),
  plus: svg('<path d="M12 5v14M5 12h14"/>', 16),
  x: svg('<path d="M18 6 6 18M6 6l12 12"/>', 16),
  logout: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>'),
  check: svg('<path d="M20 6 9 17l-5-5"/>', 26),
  external: svg('<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>', 16),
  maximize: svg('<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>', 16),
  book: svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/>', 26),
  refresh: svg('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', 16),
};

/* ---------- Toasts ---------- */
export function toast(message, type = "info") {
  let host = $(".toasts");
  if (!host) { host = document.createElement("div"); host.className = "toasts"; document.body.append(host); }
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  host.append(el);
  setTimeout(() => el.remove(), 4000);
}

/* ---------- Modal ---------- */
export function openModal({ title, content, wide = false }) {
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `<div class="modal${wide ? " wide" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="modal-head"><h2>${esc(title)}</h2><button class="icon-btn" data-close aria-label="Close">${icons.x}</button></div>
    <div class="modal-body"></div></div>`;
  const body = $(".modal-body", overlay);
  if (typeof content === "string") body.innerHTML = content; else if (content) body.append(content);

  const onKey = (e) => { if (e.key === "Escape") close(); };
  const close = () => { overlay.remove(); document.removeEventListener("keydown", onKey); };
  overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });
  $("[data-close]", overlay).addEventListener("click", close);
  document.addEventListener("keydown", onKey);
  document.body.append(overlay);
  return { body, close };
}

/* ---------- Typeahead (matching popup while typing) ---------- */
export function typeahead(input, { search, render, onSelect, minChars = 1 }) {
  const wrap = input.parentElement;
  wrap.classList.add("ta-wrap");
  const list = document.createElement("div");
  list.className = "ta-list";
  list.hidden = true;
  wrap.append(list);

  let items = [], active = -1, seq = 0;
  const close = () => { list.hidden = true; active = -1; };
  const paint = () => {
    list.innerHTML = items.length
      ? items.map((it, i) => `<button type="button" class="ta-item${i === active ? " active" : ""}" data-i="${i}">${render(it)}</button>`).join("")
      : '<div class="ta-empty">No matches found</div>';
    list.hidden = false;
  };
  const pick = (i) => { close(); onSelect(items[i]); };
  const run = debounce(async () => {
    const q = input.value.trim();
    if (q.length < minChars) return close();
    const mine = ++seq;
    try {
      const result = await search(q);
      if (mine !== seq) return;
      items = result; active = -1; paint();
    } catch { /* the page shows API errors elsewhere */ }
  }, 200);

  input.addEventListener("input", run);
  input.addEventListener("focus", () => { if (input.value.trim().length >= minChars) run(); });
  input.addEventListener("keydown", (e) => {
    if (list.hidden || !items.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); active = Math.min(active + 1, items.length - 1); paint(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(active - 1, 0); paint(); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); pick(active); }
    else if (e.key === "Escape") close();
  });
  list.addEventListener("mousedown", (e) => {
    const b = e.target.closest(".ta-item");
    if (b) { e.preventDefault(); pick(+b.dataset.i); }
  });
  document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) close(); });
  return { close };
}

export const showError = (form, message) => {
  let box = $(".form-error", form);
  if (!box) { box = document.createElement("div"); box.className = "form-error"; form.prepend(box); }
  box.textContent = message;
};
export const clearError = (form) => $(".form-error", form)?.remove();
