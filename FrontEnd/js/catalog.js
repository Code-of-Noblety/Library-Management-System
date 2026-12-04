import { api } from "./api.js";
import { $, esc, icons, debounce, openModal } from "./ui.js";

$("#logo").innerHTML = icons.books;
$("#searchIcon").innerHTML = icons.search;

const state = { search: "", genreId: null, availableOnly: false, sort: "title" };
let genres = [];

/* ---------- Rendering ---------- */
function cover(b) {
  return b.coverImageUrl
    ? `<div class="cover"><img src="${esc(b.coverImageUrl)}" alt="" loading="lazy"></div>`
    : `<div class="cover ph"><span>${esc(b.title)}</span></div>`;
}

function availability(b) {
  if (b.availableCopies === 0) return `<span class="avail no">Unavailable · ${b.totalCopies} total</span>`;
  const cls = b.availableCopies <= 1 && b.totalCopies > 1 ? "few" : "yes";
  return `<span class="avail ${cls}">${b.availableCopies} of ${b.totalCopies} available</span>`;
}

function card(b) {
  return `<button class="book" data-id="${b.bookId}">
    ${cover(b)}
    <span class="title">${esc(b.title)}</span>
    <span class="author">${esc(b.authors.join(", ") || "Unknown author")}</span>
    ${availability(b)}
  </button>`;
}

let books = [];
function render() {
  const results = $("#results");
  $("#count").textContent = `${books.length} ${books.length === 1 ? "book" : "books"}`;

  if (!books.length) {
    results.innerHTML = `<div class="empty card"><strong>No books found</strong>Try a different search or clear the filters.</div>`;
    return;
  }

  // Browsing everything: group by genre so the shelves read cleanly. Otherwise a flat list.
  if (state.genreId === null && !state.search) {
    const groups = new Map();
    for (const b of books) (groups.get(b.genre) ?? groups.set(b.genre, []).get(b.genre)).push(b);
    results.innerHTML = [...groups.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([genre, list]) => `<div class="genre-section"><h2>${esc(genre)} <span>${list.length}</span></h2><div class="book-grid">${list.map(card).join("")}</div></div>`)
      .join("");
  } else {
    results.innerHTML = `<div class="book-grid">${books.map(card).join("")}</div>`;
  }

  results.querySelectorAll(".cover img").forEach((img) =>
    img.addEventListener("error", () => {
      const b = books.find((x) => x.bookId === +img.closest(".book").dataset.id);
      img.closest(".cover").outerHTML = `<div class="cover ph"><span>${esc(b?.title ?? "")}</span></div>`;
    }));
}

function renderGenres() {
  const item = (id, name) => `<li><button data-genre="${id ?? ""}" class="${state.genreId === id ? "active" : ""}">${esc(name)}</button></li>`;
  $("#genres").innerHTML = item(null, "All genres") + genres.map((g) => item(g.id, g.name)).join("");
}

/* ---------- Data ---------- */
async function load() {
  try {
    books = await api.get("/api/catalog", {
      search: state.search, genreId: state.genreId, availableOnly: state.availableOnly, sort: state.sort,
    });
    render();
  } catch (e) {
    $("#results").innerHTML = `<div class="empty card"><strong>Could not load the catalog</strong>${esc(e.message)}</div>`;
    $("#count").textContent = "";
  }
}

function showDetail(id) {
  const b = books.find((x) => x.bookId === id);
  if (!b) return;
  openModal({
    title: b.title,
    wide: true,
    content: `<div class="detail">
      ${cover(b)}
      <div>
        <dl class="kv">
          <dt>Author(s)</dt><dd>${esc(b.authors.join(", ") || "—")}</dd>
          <dt>Genre</dt><dd>${esc(b.genre)}</dd>
          <dt>Publisher</dt><dd>${esc(b.publisher)}</dd>
          <dt>Published</dt><dd>${b.publicationYear}${b.edition ? ` · ${esc(b.edition)} edition` : ""}</dd>
          <dt>ISBN</dt><dd>${esc(b.isbn)}</dd>
          <dt>Availability</dt><dd>${availability(b)}</dd>
        </dl>
        <p class="muted small">To borrow this book, visit the library and check in at the entrance first. Loans are for one week.</p>
      </div>
    </div>`,
  });
}

/* ---------- Events ---------- */
$("#genres").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  state.genreId = btn.dataset.genre ? +btn.dataset.genre : null;
  renderGenres(); load();
});
$("#search").addEventListener("input", debounce((e) => { state.search = e.target.value.trim(); load(); }, 250));
$("#availableOnly").addEventListener("change", (e) => { state.availableOnly = e.target.checked; load(); });
$("#sort").addEventListener("change", (e) => { state.sort = e.target.value; load(); });
$("#results").addEventListener("click", (e) => {
  const b = e.target.closest(".book");
  if (b) showDetail(+b.dataset.id);
});

(async function init() {
  try { genres = (await api.get("/api/lookups")).genres; } catch { /* list stays empty */ }
  renderGenres();
  load();
})();
