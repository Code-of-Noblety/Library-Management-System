// Dialogs shared by the Borrowing and Fines pages.
import { api } from "../api.js";
import { $, esc, fmtDate, peso, badge, openModal, toast, typeahead, showError, clearError } from "../ui.js";

/* ---------- New borrow ---------- */
export function openBorrowModal(onDone) {
  let student = null, book = null;
  const due = new Date(); due.setDate(due.getDate() + 7);
  const dueISO = `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, "0")}-${String(due.getDate()).padStart(2, "0")}`;

  const m = openModal({ title: "Record a borrow", content: `<form autocomplete="off" novalidate>
    <div class="field"><label for="s">Student</label>
      <div class="ta-host"><input id="s" class="input" placeholder="Search by student ID or name"></div>
      <div class="summary" id="sPick" hidden></div></div>
    <div class="field"><label for="b">Book</label>
      <div class="ta-host"><input id="b" class="input" placeholder="Search by title or author"></div>
      <div class="summary" id="bPick" hidden></div></div>
    <div class="field" id="copyField" hidden><label for="copy">Copy</label><select id="copy" class="select"></select></div>
    <p class="muted small">Borrow date is today. Due date: <strong>${fmtDate(dueISO)}</strong> (loans are one week).</p>
    <div class="modal-actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary" id="save" disabled>Record borrow</button></div>
  </form>` });
  const form = $("form", m.body);
  $("[data-close]", form).addEventListener("click", m.close);
  const refresh = () => { $("#save", form).disabled = !(student && book && $("#copy", form).value); };

  typeahead($("#s", form), {
    search: (q) => api.get("/api/students", { search: q }),
    render: (s) => `<strong>${esc(s.fullName)}</strong><span class="sub">${esc(s.studentId)} · ${esc(s.programName)} ${esc(s.yearSection)}</span>`,
    onSelect: (s) => {
      student = s; $("#s", form).hidden = true;
      const p = $("#sPick", form); p.hidden = false;
      p.innerHTML = `<strong>${esc(s.fullName)}</strong><div class="muted small">${esc(s.studentId)} · ${esc(s.programName)} ${esc(s.yearSection)} · <a href="#" data-undo="s">Change</a></div>`;
      refresh();
    },
  });

  typeahead($("#b", form), {
    search: (q) => api.get("/api/books", { search: q, availableOnly: true }),
    render: (b) => `<strong>${esc(b.title)}</strong><span class="sub">${esc(b.authors.join(", "))} · ${b.availableCopies} available</span>`,
    onSelect: async (b) => {
      book = b; $("#b", form).hidden = true;
      const p = $("#bPick", form); p.hidden = false;
      p.innerHTML = `<strong>${esc(b.title)}</strong><div class="muted small">${esc(b.authors.join(", "))} · <a href="#" data-undo="b">Change</a></div>`;
      try {
        const copies = (await api.get(`/api/books/${b.bookId}/copies`)).filter((c) => c.status === "Available");
        $("#copy", form).innerHTML = copies.map((c) => `<option value="${c.copyId}">Copy #${c.copyId}</option>`).join("");
        $("#copyField", form).hidden = false;
      } catch (err) { showError(form, err.message); }
      refresh();
    },
  });

  form.addEventListener("click", (e) => {
    const undo = e.target.closest("[data-undo]");
    if (!undo) return;
    e.preventDefault();
    if (undo.dataset.undo === "s") { student = null; $("#s", form).hidden = false; $("#s", form).value = ""; $("#sPick", form).hidden = true; }
    else { book = null; $("#b", form).hidden = false; $("#b", form).value = ""; $("#bPick", form).hidden = true; $("#copyField", form).hidden = true; $("#copy", form).innerHTML = ""; }
    refresh();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault(); clearError(form);
    const btn = $("#save", form); btn.disabled = true; btn.textContent = "Saving…";
    try {
      await api.post("/api/borrowing", { studentId: student.studentId, copyId: +$("#copy", form).value });
      m.close(); toast("Borrow recorded.", "success"); onDone?.();
    } catch (err) { showError(form, err.message); btn.disabled = false; btn.textContent = "Record borrow"; }
  });
}

/* ---------- Record a fine (details are pulled from the transaction) ---------- */
export async function openFineModal(transactionId, onDone) {
  const m = openModal({ title: "Record a fine", content: '<div class="loading">Loading transaction…</div>' });
  let p;
  try { p = await api.get(`/api/fines/prefill/${transactionId}`); }
  catch (e) { m.body.innerHTML = `<div class="empty"><strong>Could not load the transaction</strong>${esc(e.message)}</div>`; return; }

  if (p.hasFine) { m.body.innerHTML = `<div class="empty"><strong>Already fined</strong>This transaction already has a fine.</div>`; return; }

  m.body.innerHTML = `<form novalidate>
    <dl class="kv summary" style="margin-bottom:16px">
      <dt>Student</dt><dd>${esc(p.studentName)} <span class="muted">(${esc(p.studentId)})</span></dd>
      <dt>Book</dt><dd>${esc(p.bookTitle)} <span class="muted">· Copy #${p.copyId}</span></dd>
      <dt>Borrowed</dt><dd>${fmtDate(p.borrowDate)}</dd>
      <dt>Due</dt><dd>${fmtDate(p.dueDate)}</dd>
      <dt>Returned</dt><dd>${p.returnDate ? fmtDate(p.returnDate) : "Not yet returned"}</dd>
      <dt>Days late</dt><dd>${p.daysLate}</dd>
    </dl>
    <div class="grid-2">
      <div class="field"><label for="reason">Reason</label>
        <select id="reason" class="select"><option>Overdue</option><option>Lost</option><option>Damaged</option></select></div>
      <div class="field"><label for="amount">Amount (₱)</label><input id="amount" class="input" type="number" min="0" step="0.01"></div>
    </div>
    <p class="muted small" id="note"></p>
    <div class="modal-actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary" id="save">Record fine</button></div>
  </form>`;
  const form = $("form", m.body);
  $("[data-close]", form).addEventListener("click", m.close);

  const suggest = () => {
    const r = $("#reason", form).value;
    $("#amount", form).value = p.suggested[r.toLowerCase()];
    $("#note", form).textContent = {
      Overdue: "Suggested from days late. You can change the amount.",
      Lost: "Marks the book copy as lost and closes this transaction.",
      Damaged: "A returned book that is damaged is taken off the shelf.",
    }[r];
  };
  $("#reason", form).addEventListener("change", suggest);
  suggest();

  form.addEventListener("submit", async (e) => {
    e.preventDefault(); clearError(form);
    const amount = parseFloat($("#amount", form).value);
    if (!(amount > 0)) return showError(form, "Amount must be greater than zero.");
    const btn = $("#save", form); btn.disabled = true; btn.textContent = "Saving…";
    try {
      await api.post("/api/fines", { transactionId, reason: $("#reason", form).value, amount });
      m.close(); toast("Fine recorded.", "success"); onDone?.();
    } catch (err) { showError(form, err.message); btn.disabled = false; btn.textContent = "Record fine"; }
  });
}

/* ---------- Pick a transaction to fine (used from the Fines page) ---------- */
export function openTransactionPicker(onPick) {
  const m = openModal({ title: "Select a borrow transaction", wide: true, content: `
    <div style="margin-bottom:14px"><input id="q" class="input" placeholder="Search by student or book"></div>
    <div id="list" class="card" style="box-shadow:none"></div>` });
  const list = $("#list", m.body);
  const load = async () => {
    try {
      const rows = (await api.get("/api/borrowing", { search: $("#q", m.body).value.trim() })).filter((t) => !t.hasFine).slice(0, 30);
      list.innerHTML = rows.length
        ? `<div class="table-wrap"><table><thead><tr><th>Student</th><th>Book</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>${rows.map((t) => `<tr>
            <td>${esc(t.studentName)}<span class="sub">${esc(t.studentId)}</span></td><td>${esc(t.bookTitle)}</td>
            <td class="nowrap">${fmtDate(t.dueDate)}</td><td>${badge(t.status)}</td>
            <td class="actions"><button class="btn sm" data-pick="${t.transactionId}">Select</button></td></tr>`).join("")}</tbody></table></div>`
        : '<div class="empty"><strong>No transactions found</strong>Only transactions without a fine are listed.</div>';
    } catch (e) { list.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
  };
  let t; $("#q", m.body).addEventListener("input", () => { clearTimeout(t); t = setTimeout(load, 250); });
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-pick]"); if (b) { m.close(); onPick(+b.dataset.pick); } });
  load();
}
