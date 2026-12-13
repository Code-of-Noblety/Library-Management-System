// import { api } from "./api.js";
// import { $, $$, esc, icons, toast, typeahead, fmtTime, fmtDate, showError, clearError } from "./ui.js";

// const pad = (n) => String(n).padStart(2, "0");
// const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
// const plusMinutes = (mins) => {
//   const d = new Date(Date.now() + mins * 60000);
//   const end = new Date(); end.setHours(23, 59, 0, 0);
//   return hm(d > end ? end : d);            // never past midnight
// };

// export async function render(root) {
//   const lookups = await api.get("/api/lookups");
//   let tab = "returning";
//   let picked = null;
//   let resetTimer = null;

//   root.innerHTML = `
//     <div class="kiosk">
//       <div class="kiosk-head">
//         <div><h2>Library check-in</h2><p>Log your visit before entering the library.</p></div>
//         <div class="kiosk-clock"><div class="clock" id="clock"></div><div class="muted" id="date"></div></div>
//       </div>
//       <div class="card kiosk-card">
//         <div class="tabs" role="tablist">
//           <button class="tab active" data-tab="returning" role="tab">Returning student</button>
//           <button class="tab" data-tab="new" role="tab">First time here</button>
//         </div>
//         <div id="panel"></div>
//       </div>
//       <div class="kiosk-actions"><button class="btn" id="full">${icons.maximize} Full screen</button></div>
//     </div>`;

//   /* Live clock: date and time in are filled in automatically by the server on check-in. */
//   const tick = () => {
//     const now = new Date();
//     $("#clock").textContent = now.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" });
//     $("#date").textContent = now.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
//   };
//   tick();
//   const clock = setInterval(tick, 15000);

//   const timeBlock = `
//     <div class="field">
//       <label for="timeOut">What time will you check out?</label>
//       <input id="timeOut" class="input lg" type="time" required value="${plusMinutes(60)}">
//       <div class="quick">
//         <button type="button" class="btn sm" data-add="60">In 1 hour</button>
//         <button type="button" class="btn sm" data-add="120">In 2 hours</button>
//         <button type="button" class="btn sm" data-add="180">In 3 hours</button>
//       </div>
//       <span class="hint">Pick when you plan to leave. You are marked as inside until then.</span>
//     </div>`;

//   function bindTime(form) {
//     $$("[data-add]", form).forEach((b) => b.addEventListener("click", () => { $("#timeOut", form).value = plusMinutes(+b.dataset.add); }));
//   }

//   function validTime(form) {
//     const v = $("#timeOut", form).value;
//     if (!v) { showError(form, "Choose the time you will check out."); return null; }
//     if (v <= hm(new Date())) { showError(form, "Check-out time must be later than the current time."); return null; }
//     return `${v}:00`;
//   }

//   function success(visit) {
//     $("#panel").innerHTML = `<div class="success-panel">
//       <div class="success-icon">${icons.check}</div>
//       <h2>You're checked in, ${esc(visit.fullName.split(" ")[0])}</h2>
//       <p>Time in ${fmtTime(visit.timeIn)} · Planned check-out ${fmtTime(visit.timeOut)}</p>
//       <p class="small" style="margin-top:14px">${fmtDate(visit.visitDate)} · This screen resets automatically.</p>
//     </div>`;
//     resetTimer = setTimeout(() => { picked = null; show("returning"); }, 6000);
//   }

//   /* ---------- Returning student ---------- */
//   function returning() {
//     $("#panel").innerHTML = `<form autocomplete="off" novalidate>
//       <div class="field"><label for="q">Student ID or name</label>
//         <div class="ta-host"><input id="q" class="input lg" placeholder="Start typing your student ID or name" ${picked ? "hidden" : ""}></div>
//       </div>
//       <div class="picked" id="picked" ${picked ? "" : "hidden"}></div>
//       <div id="timeHost" ${picked ? "" : "hidden"}>${timeBlock}</div>
//       <button class="btn primary lg block" id="go" ${picked ? "" : "disabled"}>Check in</button>
//     </form>`;
//     const form = $("#panel form");
//     bindTime(form);

//     const showPicked = () => {
//       $("#q").hidden = !!picked; $("#picked").hidden = !picked; $("#timeHost").hidden = !picked; $("#go").disabled = !picked;
//       $(".field", form).querySelector("label").hidden = !!picked;
//       if (!picked) return;
//       $("#picked").innerHTML = `<div><strong>${esc(picked.fullName)}</strong><span class="muted small">${esc(picked.studentId)} · ${esc(picked.programName)} ${esc(picked.yearSection)}</span></div><button type="button" class="btn sm" id="change">Not you?</button>`;
//       $("#change").addEventListener("click", () => { picked = null; $("#q").value = ""; showPicked(); $("#q").focus(); });
//     };

//     typeahead($("#q"), {
//       search: (q) => api.get("/api/students", { search: q }),
//       render: (s) => `<strong>${esc(s.fullName)}</strong><span class="sub">${esc(s.studentId)} · ${esc(s.programName)} ${esc(s.yearSection)}</span>`,
//       onSelect: (s) => { picked = s; showPicked(); },
//     });
//     showPicked();
//     if (!picked) $("#q").focus();

//     form.addEventListener("submit", async (e) => {
//       e.preventDefault(); clearError(form);
//       const timeOut = validTime(form);
//       if (!picked || !timeOut) return;
//       const btn = $("#go"); btn.disabled = true; btn.textContent = "Checking in…";
//       try {
//         success(await api.post("/api/visits/check-in", { studentId: picked.studentId, timeOut }));
//       } catch (err) {
//         showError(form, err.message); btn.disabled = false; btn.textContent = "Check in";
//       }
//     });
//   }

//   /* ---------- First time: register + check in ---------- */
//   function registering() {
//     $("#panel").innerHTML = `<form autocomplete="off" novalidate>
//       <div class="field"><label for="sid">Student ID</label><input id="sid" class="input" inputmode="numeric" maxlength="9" placeholder="9 digits, e.g. 202513548"></div>
//       <div class="grid-3">
//         <div class="field"><label for="fn">First name</label><input id="fn" class="input"></div>
//         <div class="field"><label for="mn">Middle name <span class="muted">(optional)</span></label><input id="mn" class="input"></div>
//         <div class="field"><label for="ln">Last name</label><input id="ln" class="input"></div>
//       </div>
//       <div class="grid-2">
//         <div class="field"><label for="prog">Program</label>
//           <select id="prog" class="select"><option value="">Select…</option>${lookups.programs.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select></div>
//         <div class="field"><label for="ys">Year and section</label>
//           <input id="ys" class="input" maxlength="10" placeholder="e.g. 2-2"></div>
//       </div>
//       ${timeBlock}
//       <button class="btn primary lg block" id="go">Register and check in</button>
//     </form>`;
//     const form = $("#panel form");
//     bindTime(form);
//     $("#sid").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, ""); });

//     form.addEventListener("submit", async (e) => {
//       e.preventDefault(); clearError(form);
//       const body = {
//         studentId: $("#sid").value.trim(),
//         firstName: $("#fn").value.trim(),
//         middleName: $("#mn").value.trim() || null,
//         lastName: $("#ln").value.trim(),
//         programId: +$("#prog").value,
//         yearSection: $("#ys").value.trim(),
//       };
//       if (!/^\d{9}$/.test(body.studentId)) return showError(form, "Student ID must be exactly 9 digits.");
//       if (!body.firstName || !body.lastName) return showError(form, "Enter your first and last name.");
//       if (!body.programId) return showError(form, "Select your program.");
//       if (!/^[0-9A-Za-z]{1,4}-[0-9A-Za-z]{1,4}$/.test(body.yearSection)) return showError(form, "Enter your year and section like 2-2.");
//       const timeOut = validTime(form);
//       if (!timeOut) return;

//       const btn = $("#go"); btn.disabled = true; btn.textContent = "Registering…";
//       try {
//         success(await api.post("/api/visits/register-and-check-in", { ...body, timeOut }));
//       } catch (err) {
//         showError(form, err.message); btn.disabled = false; btn.textContent = "Register and check in";
//       }
//     });
//   }

//   function show(which) {
//     clearTimeout(resetTimer);
//     tab = which;
//     $$(".tab", root).forEach((t) => t.classList.toggle("active", t.dataset.tab === tab));
//     tab === "returning" ? returning() : registering();
//   }

//   $$(".tab", root).forEach((t) => t.addEventListener("click", () => { picked = null; show(t.dataset.tab); }));
//   $("#full").addEventListener("click", () => document.documentElement.requestFullscreen?.().catch(() => {}));
//   show("returning");

//   return () => { clearInterval(clock); clearTimeout(resetTimer); };
// }


import { api } from "./api.js";
import { $, $$, esc, icons, toast, typeahead, fmtTime, fmtDate, showError, clearError } from "./ui.js";

export async function render(root) {
  const lookups = await api.get("/api/lookups");
  let tab = "returning";
  let picked = null;
  let resetTimer = null;

  root.innerHTML = `
    <div class="kiosk">
      <div class="kiosk-head">
        <div><h2>Library check-in</h2><p>Log your visit before entering the library.</p></div>
        <div class="kiosk-clock"><div class="clock" id="clock"></div><div class="muted" id="date"></div></div>
      </div>
      <div class="card kiosk-card">
        <div class="tabs" role="tablist">
          <button class="tab active" data-tab="returning" role="tab">Returning student</button>
          <button class="tab" data-tab="new" role="tab">First time here</button>
        </div>
        <div id="panel"></div>
      </div>
      <div class="kiosk-actions"><button class="btn" id="full">${icons.maximize} Full screen</button></div>
    </div>`;

  /* Live clock: date and time in are filled in automatically by the server on check-in. */
  const tick = () => {
    const now = new Date();
    $("#clock").textContent = now.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" });
    $("#date").textContent = now.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  };
  tick();
  const clock = setInterval(tick, 15000);

  function success(visit) {
    $("#panel").innerHTML = `<div class="success-panel">
      <div class="success-icon">${icons.check}</div>
      <h2>You're checked in, ${esc(visit.fullName.split(" ")[0])}</h2>
      <p>Time in ${fmtTime(visit.timeIn)}</p>
      <p class="small" style="margin-top:14px">${fmtDate(visit.visitDate)} · This screen resets automatically.</p>
    </div>`;
    resetTimer = setTimeout(() => { picked = null; show("returning"); }, 6000);
  }

  /* ---------- Returning student ---------- */
  function returning() {
    $("#panel").innerHTML = `<form autocomplete="off" novalidate>
      <div class="field"><label for="q">Student ID or name</label>
        <div class="ta-host"><input id="q" class="input lg" placeholder="Start typing your student ID or name" ${picked ? "hidden" : ""}></div>
      </div>
      <div class="picked" id="picked" ${picked ? "" : "hidden"}></div>
      <button class="btn primary lg block" id="go" ${picked ? "" : "disabled"}>Check in</button>
    </form>`;
    const form = $("#panel form");

    const showPicked = () => {
      $("#q").hidden = !!picked; $("#picked").hidden = !picked; $("#go").disabled = !picked;
      $(".field", form).querySelector("label").hidden = !!picked;
      if (!picked) return;
      $("#picked").innerHTML = `<div><strong>${esc(picked.fullName)}</strong><span class="muted small">${esc(picked.studentId)} · ${esc(picked.programName)} ${esc(picked.yearSection)}</span></div><button type="button" class="btn sm" id="change">Not you?</button>`;
      $("#change").addEventListener("click", () => { picked = null; $("#q").value = ""; showPicked(); $("#q").focus(); });
    };

    typeahead($("#q"), {
      search: (q) => api.get("/api/students", { search: q }),
      render: (s) => `<strong>${esc(s.fullName)}</strong><span class="sub">${esc(s.studentId)} · ${esc(s.programName)} ${esc(s.yearSection)}</span>`,
      onSelect: (s) => { picked = s; showPicked(); },
    });
    showPicked();
    if (!picked) $("#q").focus();

    form.addEventListener("submit", async (e) => {
      e.preventDefault(); clearError(form);
      if (!picked) return;
      const btn = $("#go"); btn.disabled = true; btn.textContent = "Checking in…";
      try {
        success(await api.post("/api/visits/check-in", { studentId: picked.studentId }));
      } catch (err) {
        showError(form, err.message); btn.disabled = false; btn.textContent = "Check in";
      }
    });
  }

  /* ---------- First time: register + check in ---------- */
  function registering() {
    $("#panel").innerHTML = `<form autocomplete="off" novalidate>
      <div class="field"><label for="sid">Student ID</label><input id="sid" class="input" inputmode="numeric" maxlength="9" placeholder="9 digits, e.g. 202513548"></div>
      <div class="grid-3">
        <div class="field"><label for="fn">First name</label><input id="fn" class="input"></div>
        <div class="field"><label for="mn">Middle name <span class="muted">(optional)</span></label><input id="mn" class="input"></div>
        <div class="field"><label for="ln">Last name</label><input id="ln" class="input"></div>
      </div>
      <div class="grid-2">
        <div class="field"><label for="prog">Program</label>
          <select id="prog" class="select"><option value="">Select…</option>${lookups.programs.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select></div>
        <div class="field"><label for="ys">Year and section</label>
          <input id="ys" class="input" maxlength="10" placeholder="e.g. 2-2"></div>
      </div>
      <button class="btn primary lg block" id="go">Register and check in</button>
    </form>`;
    const form = $("#panel form");
    $("#sid").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, ""); });

    form.addEventListener("submit", async (e) => {
      e.preventDefault(); clearError(form);
      const body = {
        studentId: $("#sid").value.trim(),
        firstName: $("#fn").value.trim(),
        middleName: $("#mn").value.trim() || null,
        lastName: $("#ln").value.trim(),
        programId: +$("#prog").value,
        yearSection: $("#ys").value.trim(),
      };
      if (!/^\d{9}$/.test(body.studentId)) return showError(form, "Student ID must be exactly 9 digits.");
      if (!body.firstName || !body.lastName) return showError(form, "Enter your first and last name.");
      if (!body.programId) return showError(form, "Select your program.");
      if (!/^[0-9A-Za-z]{1,4}-[0-9A-Za-z]{1,4}$/.test(body.yearSection)) return showError(form, "Enter your year and section like 2-2.");
      const btn = $("#go"); btn.disabled = true; btn.textContent = "Registering…";
      try {
        success(await api.post("/api/visits/register-and-check-in", body));
      } catch (err) {
        showError(form, err.message); btn.disabled = false; btn.textContent = "Register and check in";
      }
    });
  }

  function show(which) {
    clearTimeout(resetTimer);
    tab = which;
    $$(".tab", root).forEach((t) => t.classList.toggle("active", t.dataset.tab === tab));
    tab === "returning" ? returning() : registering();
  }

  $$(".tab", root).forEach((t) => t.addEventListener("click", () => { picked = null; show(t.dataset.tab); }));
  $("#full").addEventListener("click", () => document.documentElement.requestFullscreen?.().catch(() => {}));
  show("returning");

  return () => { clearInterval(clock); clearTimeout(resetTimer); };
}