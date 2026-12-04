import { api } from "../api.js";
import { $, esc, icons, fmtDate, badge, debounce, toast } from "../ui.js";
import { openBorrowModal, openFineModal } from "./modals.js";

const STATUSES = ["All", "Borrowed", "Overdue", "Returned", "Lost"];

export async function render(root) {
  const state = { status: "", search: "", sort: "newest" };

  root.innerHTML = `
    <div class="view-head">
      <div><h2>Borrowing</h2><p>Track borrowed books, returns and due dates.</p></div>
      <button class="btn primary" id="add">${icons.plus} Record borrow</button>
    </div>
    <div class="card">
      <div class="toolbar">
        <div class="chips" id="chips">${STATUSES.map((s, i) => `<button class="chip${i === 0 ? " active" : ""}" data-s="${i === 0 ? "" : s}">${s}</button>`).join("")}</div>
        <div class="search grow">${icons.search}<input id="search" class="input" type="search" placeholder="Search student or book"></div>
        <select id="sort" class="select" aria-label="Sort"><option value="newest">Sort: Newest</option><option value="due">Sort: Due date</option><option value="student">Sort: Student</option></select>
      </div>
      <div id="table"><div class="loading">Loading…</div></div>
    </div>`;

  async function load() {
    try {
      const rows = await api.get("/api/borrowing", state);
      $("#table").innerHTML = rows.length
        ? `<div class="table-wrap"><table><thead><tr><th>Student</th><th>Book</th><th>Borrowed</th><th>Due</th><th>Returned</th><th>Status</th><th></th></tr></thead><tbody>${
            rows.map((t) => `<tr>
              <td>${esc(t.studentName)}<span class="sub">${esc(t.studentId)}</span></td>
              <td>${esc(t.bookTitle)}<span class="sub">Copy #${t.copyId} · Transaction #${t.transactionId}</span></td>
              <td class="nowrap">${fmtDate(t.borrowDate)}</td><td class="nowrap">${fmtDate(t.dueDate)}</td><td class="nowrap">${fmtDate(t.returnDate)}</td>
              <td>${badge(t.status)}${t.hasFine ? ' <span class="badge warning">Fined</span>' : ""}</td>
              <td class="actions">
                ${t.status === "Borrowed" || t.status === "Overdue" ? `<button class="btn sm" data-return="${t.transactionId}">Mark returned</button>` : ""}
                ${!t.hasFine ? `<button class="btn sm" data-fine="${t.transactionId}">Add fine</button>` : ""}
              </td></tr>`).join("")
          }</tbody></table></div><div class="table-foot">${rows.length} ${rows.length === 1 ? "transaction" : "transactions"}</div>`
        : `<div class="empty"><strong>No transactions found</strong>Nothing matches these filters.</div>`;
    } catch (e) {
      $("#table").innerHTML = `<div class="empty"><strong>Could not load transactions</strong>${esc(e.message)}</div>`;
    }
  }

  $("#chips").addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    state.status = c.dataset.s;
    document.querySelectorAll("#chips .chip").forEach((x) => x.classList.toggle("active", x === c));
    load();
  });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; load(); });
  $("#search").addEventListener("input", debounce((e) => { state.search = e.target.value.trim(); load(); }));
  $("#add").addEventListener("click", () => openBorrowModal(load));
  $("#table").addEventListener("click", async (e) => {
    const ret = e.target.closest("[data-return]");
    const fine = e.target.closest("[data-fine]");
    if (ret) {
      ret.disabled = true;
      try { await api.post(`/api/borrowing/${ret.dataset.return}/return`); toast("Book marked as returned.", "success"); }
      catch (err) { toast(err.message, "error"); }
      load();
    } else if (fine) openFineModal(+fine.dataset.fine, load);
  });
  await load();
}
