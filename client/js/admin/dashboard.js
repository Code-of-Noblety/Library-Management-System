// import { api } from "../api.js";
// import { $, esc, icons, fmtTime, fmtDate, peso, badge } from "../ui.js";

// export async function render(root) {
//   root.innerHTML = `
//     <div class="view-head">
//       <div><h2>Overview</h2><p>Today's activity at a glance.</p></div>
//       <button class="btn" id="refresh">${icons.refresh} Refresh</button>
//     </div>
//     <div class="stats" id="stats"></div>
//     <div class="cols-2">
//       <div class="card"><div class="card-head"><h3>Students inside the library</h3><a href="#/visits" class="small">View visit logs</a></div><div id="inside"></div></div>
//       <div class="card"><div class="card-head"><h3>Overdue books</h3><a href="#/borrowing" class="small">View borrowing</a></div><div id="overdue"></div></div>
//     </div>`;

//   async function load() {
//     const [stats, inside, overdue] = await Promise.all([
//       api.get("/api/dashboard"),
//       api.get("/api/visits", { status: "Inside", sort: "timein" }),
//       api.get("/api/borrowing", { status: "Overdue", sort: "due" }),
//     ]);

//     if (!$("#inside")) return;   // the page was changed while loading
//     $("#stats").innerHTML = [
//       ["Inside now", stats.insideNow, "Students currently in the library"],
//       ["Visitors today", stats.uniqueVisitorsToday, "Each student counted once"],
//       ["Active borrows", stats.activeBorrows, "Books currently out"],
//       ["Overdue books", stats.overdueBooks, "Past their due date", stats.overdueBooks > 0],
//       ["Unpaid fines", peso(stats.unpaidFinesTotal), "Total outstanding"],
//     ].map(([label, value, note, alert]) =>
//       `<div class="card stat${alert ? " alert" : ""}"><div class="label">${label}</div><div class="value">${value}</div><div class="note">${note}</div></div>`).join("");

//     $("#inside").innerHTML = inside.length
//       ? `<div class="table-wrap"><table><thead><tr><th>Student</th><th>Program</th><th>Time in</th><th>Leaving</th></tr></thead><tbody>${
//           inside.slice(0, 8).map((v) => `<tr><td>${esc(v.fullName)}<span class="sub">${esc(v.studentId)}</span></td><td>${esc(v.programName)} ${esc(v.yearSection)}</td><td class="nowrap">${fmtTime(v.timeIn)}</td><td class="nowrap">${fmtTime(v.timeOut)}</td></tr>`).join("")
//         }</tbody></table></div>${inside.length > 8 ? `<div class="table-foot">and ${inside.length - 8} more</div>` : ""}`
//       : `<div class="empty"><strong>No one is inside</strong>Students who check in will appear here.</div>`;

//     $("#overdue").innerHTML = overdue.length
//       ? `<div class="table-wrap"><table><thead><tr><th>Book</th><th>Student</th><th>Due</th></tr></thead><tbody>${
//           overdue.slice(0, 8).map((t) => `<tr><td>${esc(t.bookTitle)}</td><td>${esc(t.studentName)}<span class="sub">${esc(t.studentId)}</span></td><td class="nowrap">${fmtDate(t.dueDate)}</td></tr>`).join("")
//         }</tbody></table></div>${overdue.length > 8 ? `<div class="table-foot">and ${overdue.length - 8} more</div>` : ""}`
//       : `<div class="empty"><strong>Nothing overdue</strong>All borrowed books are within their due dates.</div>`;
//   }

//   const safeLoad = () => load().catch((e) => { const box = $("#stats"); if (box) box.innerHTML = `<div class="card empty" style="grid-column:1/-1"><strong>Could not load the dashboard</strong>${esc(e.message)}</div>`; });
//   $("#refresh").addEventListener("click", safeLoad);
//   await safeLoad();
//   const timer = setInterval(safeLoad, 30000);
//   return () => clearInterval(timer);
// }


import { api } from "../api.js";
import { $, esc, icons, fmtTime, fmtDate, peso } from "../ui.js";

export async function render(root) {
  root.innerHTML = `
    <div class="view-head">
      <div><h2>Overview</h2><p>Today's activity at a glance.</p></div>
      <button class="btn" id="refresh">${icons.refresh} Refresh</button>
    </div>
    <div class="stats" id="stats"></div>
    <div class="cols-2">
      <div class="card"><div class="card-head"><h3>Today's visitors</h3><a href="#/visits" class="small">View visit logs</a></div><div id="inside"></div></div>
      <div class="card"><div class="card-head"><h3>Overdue books</h3><a href="#/borrowing" class="small">View borrowing</a></div><div id="overdue"></div></div>
    </div>`;

  async function load() {
    const [stats, visits, overdue] = await Promise.all([
      api.get("/api/dashboard"),
      api.get("/api/visits", { sort: "timein" }),
      api.get("/api/borrowing", { status: "Overdue", sort: "due" }),
    ]);

    if (!$("#inside")) return;   // the page was changed while loading
    $("#stats").innerHTML = [
      ["Visitors today", stats.uniqueVisitorsToday, "Each student counted once"],
      ["Active borrows", stats.activeBorrows, "Books currently out"],
      ["Overdue books", stats.overdueBooks, "Past their due date", stats.overdueBooks > 0],
      ["Unpaid fines", peso(stats.unpaidFinesTotal), "Total outstanding"],
    ].map(([label, value, note, alert]) =>
      `<div class="card stat${alert ? " alert" : ""}"><div class="label">${label}</div><div class="value">${value}</div><div class="note">${note}</div></div>`).join("");

    $("#inside").innerHTML = visits.length
      ? `<div class="table-wrap"><table><thead><tr><th>Student</th><th>Program</th><th>Time in</th></tr></thead><tbody>${
          visits.slice(-8).reverse().map((v) => `<tr><td>${esc(v.fullName)}<span class="sub">${esc(v.studentId)}</span></td><td>${esc(v.programName)} ${esc(v.yearSection)}</td><td class="nowrap">${fmtTime(v.timeIn)}</td></tr>`).join("")
        }</tbody></table></div>${visits.length > 8 ? `<div class="table-foot">and ${visits.length - 8} more</div>` : ""}`
      : `<div class="empty"><strong>No visitors yet</strong>Students who check in will appear here.</div>`;

    $("#overdue").innerHTML = overdue.length
      ? `<div class="table-wrap"><table><thead><tr><th>Book</th><th>Student</th><th>Due</th></tr></thead><tbody>${
          overdue.slice(0, 8).map((t) => `<tr><td>${esc(t.bookTitle)}</td><td>${esc(t.studentName)}<span class="sub">${esc(t.studentId)}</span></td><td class="nowrap">${fmtDate(t.dueDate)}</td></tr>`).join("")
        }</tbody></table></div>${overdue.length > 8 ? `<div class="table-foot">and ${overdue.length - 8} more</div>` : ""}`
      : `<div class="empty"><strong>Nothing overdue</strong>All borrowed books are within their due dates.</div>`;
  }

  const safeLoad = () => load().catch((e) => { const box = $("#stats"); if (box) box.innerHTML = `<div class="card empty" style="grid-column:1/-1"><strong>Could not load the dashboard</strong>${esc(e.message)}</div>`; });
  $("#refresh").addEventListener("click", safeLoad);
  await safeLoad();
  const timer = setInterval(safeLoad, 30000);
  return () => clearInterval(timer);
}