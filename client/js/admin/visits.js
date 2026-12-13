// import { api } from "../api.js";
// import { KIOSK_PAGE } from "../config.js";
// import { $, esc, icons, fmtTime, fmtDate, todayISO, badge, debounce, toast } from "../ui.js";

// export async function render(root) {
//   const lookups = await api.get("/api/lookups");
//   const state = { date: todayISO(), programId: "", status: "", search: "", sort: "timein" };

//   root.innerHTML = `
//     <div class="view-head">
//       <div><h2>Visit logs</h2><p>Every library check-in for the selected day.</p></div>
//       <a class="btn primary" href="${KIOSK_PAGE}" target="_blank" rel="noopener">${icons.plus} Check in a student</a>
//     </div>
//     <div class="card">
//       <div class="toolbar">
//         <div class="search grow">${icons.search}<input id="search" class="input" type="search" placeholder="Search student ID or name"></div>
//         <input id="date" class="input fit" type="date" value="${state.date}" aria-label="Date">
//         <select id="program" class="select" aria-label="Program"><option value="">All programs</option>${lookups.programs.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select>
//         <select id="status" class="select" aria-label="Status"><option value="">All statuses</option><option>Inside</option><option>Left</option></select>
//         <select id="sort" class="select" aria-label="Sort"><option value="timein">Sort: Time in</option><option value="program">Sort: Program</option><option value="name">Sort: Name</option></select>
//       </div>
//       <div id="table"><div class="loading">Loading…</div></div>
//     </div>`;

//   async function load() {
//     try {
//       const rows = await api.get("/api/visits", {
//         date: state.date, programId: state.programId, status: state.status, search: state.search, sort: state.sort,
//       });
//       const inside = rows.filter((v) => v.isInside).length;
//       $("#table").innerHTML = rows.length
//         ? `<div class="table-wrap"><table><thead><tr><th>Student</th><th>Program</th><th>Year &amp; section</th><th>Date</th><th>Time in</th><th>Time out</th><th>Status</th><th></th></tr></thead><tbody>${
//             rows.map((v) => `<tr>
//               <td>${esc(v.fullName)}<span class="sub">${esc(v.studentId)}</span></td>
//               <td>${esc(v.programName)}</td><td>${esc(v.yearSection)}</td>
//               <td class="nowrap">${fmtDate(v.visitDate)}</td>
//               <td class="nowrap">${fmtTime(v.timeIn)}</td><td class="nowrap">${fmtTime(v.timeOut)}</td>
//               <td>${badge(v.isInside ? "Inside" : "Left")}</td>
//               <td class="actions">${v.isInside ? `<button class="btn sm" data-out="${v.visitId}">Check out</button>` : ""}</td></tr>`).join("")
//           }</tbody></table></div><div class="table-foot">${rows.length} ${rows.length === 1 ? "visit" : "visits"} · ${inside} currently inside</div>`
//         : `<div class="empty"><strong>No visits found</strong>Nothing matches these filters for this date.</div>`;
//     } catch (e) {
//       $("#table").innerHTML = `<div class="empty"><strong>Could not load visits</strong>${esc(e.message)}</div>`;
//     }
//   }

//   const bind = (id, key, ev = "change") => $(id).addEventListener(ev, (e) => { state[key] = e.target.value; load(); });
//   bind("#date", "date"); bind("#program", "programId"); bind("#status", "status"); bind("#sort", "sort");
//   $("#search").addEventListener("input", debounce((e) => { state.search = e.target.value.trim(); load(); }));

//   $("#table").addEventListener("click", async (e) => {
//     const btn = e.target.closest("[data-out]");
//     if (!btn) return;
//     btn.disabled = true;
//     try { await api.post(`/api/visits/${btn.dataset.out}/check-out`); toast("Student checked out.", "success"); }
//     catch (err) { toast(err.message, "error"); }
//     load();
//   });

//   await load();
// }



import { api } from "../api.js";
import { KIOSK_PAGE } from "../config.js";
import { $, esc, icons, fmtTime, fmtDate, todayISO, debounce } from "../ui.js";

export async function render(root) {
  const lookups = await api.get("/api/lookups");
  const state = { date: todayISO(), programId: "", search: "", sort: "timein" };

  root.innerHTML = `
    <div class="view-head">
      <div><h2>Visit logs</h2><p>Every library check-in for the selected day.</p></div>
      <a class="btn primary" href="${KIOSK_PAGE}" target="_blank" rel="noopener">${icons.plus} Check in a student</a>
    </div>
    <div class="card">
      <div class="toolbar">
        <div class="search grow">${icons.search}<input id="search" class="input" type="search" placeholder="Search student ID or name"></div>
        <input id="date" class="input fit" type="date" value="${state.date}" aria-label="Date">
        <select id="program" class="select" aria-label="Program"><option value="">All programs</option>${lookups.programs.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select>
        <select id="sort" class="select" aria-label="Sort"><option value="timein">Sort: Time in</option><option value="program">Sort: Program</option><option value="name">Sort: Name</option></select>
      </div>
      <div id="table"><div class="loading">Loading…</div></div>
    </div>`;

  async function load() {
    try {
      const rows = await api.get("/api/visits", {
        date: state.date, programId: state.programId, search: state.search, sort: state.sort,
      });
      $("#table").innerHTML = rows.length
        ? `<div class="table-wrap"><table><thead><tr><th>Student</th><th>Program</th><th>Year &amp; section</th><th>Date</th><th>Time in</th></tr></thead><tbody>${
            rows.map((v) => `<tr>
              <td>${esc(v.fullName)}<span class="sub">${esc(v.studentId)}</span></td>
              <td>${esc(v.programName)}</td><td>${esc(v.yearSection)}</td>
              <td class="nowrap">${fmtDate(v.visitDate)}</td>
              <td class="nowrap">${fmtTime(v.timeIn)}</td></tr>`).join("")
          }</tbody></table></div><div class="table-foot">${rows.length} ${rows.length === 1 ? "visit" : "visits"}</div>`
        : `<div class="empty"><strong>No visits found</strong>Nothing matches these filters for this date.</div>`;
    } catch (e) {
      $("#table").innerHTML = `<div class="empty"><strong>Could not load visits</strong>${esc(e.message)}</div>`;
    }
  }

  const bind = (id, key, ev = "change") => $(id).addEventListener(ev, (e) => { state[key] = e.target.value; load(); });
  bind("#date", "date"); bind("#program", "programId"); bind("#sort", "sort");
  $("#search").addEventListener("input", debounce((e) => { state.search = e.target.value.trim(); load(); }));

  await load();
}