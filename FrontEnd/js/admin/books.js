import { api } from "../api.js";
import { $, $$, esc, icons, badge, debounce, openModal, toast, showError, clearError } from "../ui.js";

export async function render(root) {
  const lookups = await api.get("/api/lookups");
  const state = { search: "", genreId: "", sort: "title" };
  let books = [];

  root.innerHTML = `
    <div class="view-head">
      <div><h2>Books</h2><p>Manage the catalog and the physical copies of each title.</p></div>
      <button class="btn primary" id="add">${icons.plus} Add book</button>
    </div>
    <div class="card">
      <div class="toolbar">
        <div class="search grow">${icons.search}<input id="search" class="input" type="search" placeholder="Search title or author"></div>
        <select id="genre" class="select" aria-label="Genre"><option value="">All genres</option>${lookups.genres.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}</select>
        <select id="sort" class="select" aria-label="Sort"><option value="title">Sort: Title</option><option value="available">Sort: Most available</option><option value="newest">Sort: Newest</option></select>
      </div>
      <div id="table"><div class="loading">Loading…</div></div>
    </div>`;

  async function load() {
    try {
      books = await api.get("/api/books", { search: state.search, genreId: state.genreId, sort: state.sort });
      $("#table").innerHTML = books.length
        ? `<div class="table-wrap"><table><thead><tr><th>Title</th><th>Genre</th><th>Publisher</th><th>Year</th><th>ISBN</th><th>Copies</th><th></th></tr></thead><tbody>${
            books.map((b) => `<tr>
              <td><strong>${esc(b.title)}</strong><span class="sub">${esc(b.authors.join(", "))}</span></td>
              <td>${esc(b.genre)}</td><td>${esc(b.publisher)}</td><td>${b.publicationYear}</td><td class="nowrap">${esc(b.isbn)}</td>
              <td class="nowrap">${b.availableCopies} / ${b.totalCopies}<span class="sub">available</span></td>
              <td class="actions"><button class="btn sm" data-copies="${b.bookId}">Manage copies</button></td></tr>`).join("")
          }</tbody></table></div><div class="table-foot">${books.length} ${books.length === 1 ? "title" : "titles"}</div>`
        : `<div class="empty"><strong>No books found</strong>Add a book or change the filters.</div>`;
    } catch (e) {
      $("#table").innerHTML = `<div class="empty"><strong>Could not load books</strong>${esc(e.message)}</div>`;
    }
  }

  /* ---------- Add book ---------- */
  const authorRow = () => `<div class="author-row">
      <input class="input" data-f="first" placeholder="First name" aria-label="Author first name">
      <input class="input" data-f="middle" placeholder="Middle (optional)" aria-label="Author middle name">
      <input class="input" data-f="last" placeholder="Last name" aria-label="Author last name">
      <button type="button" class="icon-btn" data-rm aria-label="Remove author">${icons.x}</button></div>`;

  function openAdd() {
    const m = openModal({ title: "Add book", wide: true, content: `<form novalidate>
      <div class="field"><label for="t">Title</label><input id="t" class="input"></div>
      <div class="grid-3">
        <div class="field"><label for="isbn">ISBN</label><input id="isbn" class="input" maxlength="50"></div>
        <div class="field"><label for="yr">Publication year</label><input id="yr" class="input" inputmode="numeric" maxlength="4"></div>
        <div class="field"><label for="ed">Edition <span class="muted">(optional)</span></label><input id="ed" class="input" maxlength="50"></div>
      </div>
      <div class="grid-2">
        <div class="field"><label for="pub">Publisher</label><select id="pub" class="select"><option value="">Select…</option>${lookups.publishers.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select></div>
        <div class="field"><label for="gen">Genre</label><select id="gen" class="select"><option value="">Select…</option>${lookups.genres.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}</select></div>
      </div>
      <div class="field"><label>Authors</label><div id="authors">${authorRow()}</div>
        <div><button type="button" class="btn sm" id="addAuthor">${icons.plus} Add another author</button></div></div>
      <div class="grid-2">
        <div class="field"><label for="cover">Cover image URL <span class="muted">(optional)</span></label><input id="cover" class="input" maxlength="255" placeholder="https://…"></div>
        <div class="field"><label for="copies">Number of copies</label><input id="copies" class="input" type="number" min="1" max="50" value="1"></div>
      </div>
      <div class="modal-actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary" id="save">Save book</button></div>
    </form>` });
    const form = $("form", m.body);
    $("[data-close]", form).addEventListener("click", m.close);
    $("#addAuthor", form).addEventListener("click", () => $("#authors", form).insertAdjacentHTML("beforeend", authorRow()));
    $("#authors", form).addEventListener("click", (e) => {
      const rm = e.target.closest("[data-rm]");
      if (rm && $$(".author-row", form).length > 1) rm.closest(".author-row").remove();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault(); clearError(form);
      const authors = $$(".author-row", form).map((r) => ({
        firstName: $('[data-f="first"]', r).value.trim(),
        middleName: $('[data-f="middle"]', r).value.trim() || null,
        lastName: $('[data-f="last"]', r).value.trim(),
      })).filter((a) => a.firstName || a.lastName);
      const body = {
        title: $("#t", form).value.trim(), isbn: $("#isbn", form).value.trim(),
        publicationYear: parseInt($("#yr", form).value, 10), edition: $("#ed", form).value.trim() || null,
        coverImageUrl: $("#cover", form).value.trim() || null,
        publisherId: +$("#pub", form).value, genreId: +$("#gen", form).value,
        authors, copyCount: parseInt($("#copies", form).value, 10),
      };
      if (!body.title || !body.isbn) return showError(form, "Title and ISBN are required.");
      if (!(body.publicationYear >= 1000 && body.publicationYear <= 2100)) return showError(form, "Enter a valid publication year.");
      if (!body.publisherId || !body.genreId) return showError(form, "Select a publisher and a genre.");
      if (!authors.length || authors.some((a) => !a.firstName || !a.lastName)) return showError(form, "Each author needs a first and last name.");
      if (!(body.copyCount >= 1 && body.copyCount <= 50)) return showError(form, "Copies must be between 1 and 50.");

      const btn = $("#save", form); btn.disabled = true; btn.textContent = "Saving…";
      try {
        await api.post("/api/books", body);
        m.close(); toast("Book added to the catalog.", "success"); load();
      } catch (err) { showError(form, err.message); btn.disabled = false; btn.textContent = "Save book"; }
    });
  }

  /* ---------- Copies ---------- */
  async function openCopies(bookId) {
    const book = books.find((b) => b.bookId === bookId);
    const m = openModal({ title: book?.title ?? "Copies", content: '<div class="loading">Loading…</div>' });
    const paint = async () => {
      const copies = await api.get(`/api/books/${bookId}/copies`);
      m.body.innerHTML = `
        <p class="muted" style="margin-bottom:14px">${copies.length} ${copies.length === 1 ? "copy" : "copies"} on record. Status changes happen automatically when books are borrowed, returned or fined.</p>
        <div class="card" style="box-shadow:none"><div class="table-wrap"><table><thead><tr><th>Copy #</th><th>Status</th></tr></thead><tbody>${
          copies.map((c) => `<tr><td>#${c.copyId}</td><td>${badge(c.status)}</td></tr>`).join("")
        }</tbody></table></div></div>
        <div class="modal-actions"><button class="btn" data-close>Close</button><button class="btn primary" id="addCopy">${icons.plus} Add copy</button></div>`;
      $("[data-close]", m.body).addEventListener("click", m.close);
      $("#addCopy", m.body).addEventListener("click", async (e) => {
        e.target.disabled = true;
        try { await api.post(`/api/books/${bookId}/copies`); toast("Copy added.", "success"); await paint(); load(); }
        catch (err) { toast(err.message, "error"); e.target.disabled = false; }
      });
    };
    try { await paint(); } catch (e) { m.body.innerHTML = `<div class="empty"><strong>Could not load copies</strong>${esc(e.message)}</div>`; }
  }

  $("#add").addEventListener("click", openAdd);
  $("#table").addEventListener("click", (e) => { const b = e.target.closest("[data-copies]"); if (b) openCopies(+b.dataset.copies); });
  $("#genre").addEventListener("change", (e) => { state.genreId = e.target.value; load(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; load(); });
  $("#search").addEventListener("input", debounce((e) => { state.search = e.target.value.trim(); load(); }));
  await load();
}
