import { api } from "../api.js";
import { $, esc, icons, peso, badge, toast } from "../ui.js";
import { openFineModal, openTransactionPicker } from "./modals.js";

export async function render(root) {
  let status = "";
  root.innerHTML = `
    <div class="view-head">
      <div><h2>Fines</h2><p>Penalties for lost or damaged books and late returns.</p></div>
      <button class="btn primary" id="add">${icons.plus} Record fine</button>
    </div>
    <div class="card">
      <div class="toolbar">
        <div class="chips" id="chips"><button class="chip active" data-s="">All</button><button class="chip" data-s="Unpaid">Unpaid</button><button class="chip" data-s="Paid">Paid</button></div>
      </div>
      <div id="table"><div class="loading">Loading…</div></div>
    </div>`;

  async function load() {
    try {
      const rows = await api.get("/api/fines", { status });
      const unpaid = rows.filter((f) => f.paymentStatus === "Unpaid").reduce((s, f) => s + f.amount, 0);
      $("#table").innerHTML = rows.length
        ? `<div class="table-wrap"><table><thead><tr><th>Student</th><th>Book</th><th>Reason</th><th class="right">Amount</th><th>Status</th><th></th></tr></thead><tbody>${
            rows.map((f) => `<tr>
              <td>${esc(f.studentName)}<span class="sub">${esc(f.studentId)}</span></td>
              <td>${esc(f.bookTitle)}<span class="sub">Transaction #${f.transactionId}</span></td>
              <td>${esc(f.reason)}</td><td class="right nowrap">${peso(f.amount)}</td><td>${badge(f.paymentStatus)}</td>
              <td class="actions">${f.paymentStatus === "Unpaid" ? `<button class="btn sm" data-pay="${f.fineId}">Mark as paid</button>` : ""}</td></tr>`).join("")
          }</tbody></table></div><div class="table-foot">${rows.length} ${rows.length === 1 ? "fine" : "fines"} · ${peso(unpaid)} unpaid</div>`
        : `<div class="empty"><strong>No fines found</strong>Fines you record will appear here.</div>`;
    } catch (e) {
      $("#table").innerHTML = `<div class="empty"><strong>Could not load fines</strong>${esc(e.message)}</div>`;
    }
  }

  $("#chips").addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    status = c.dataset.s;
    document.querySelectorAll("#chips .chip").forEach((x) => x.classList.toggle("active", x === c));
    load();
  });
  $("#add").addEventListener("click", () => openTransactionPicker((id) => openFineModal(id, load)));
  $("#table").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-pay]"); if (!b) return;
    b.disabled = true;
    try { await api.post(`/api/fines/${b.dataset.pay}/pay`); toast("Fine marked as paid.", "success"); }
    catch (err) { toast(err.message, "error"); }
    load();
  });
  await load();
}
