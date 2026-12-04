import { api } from "../api.js";
import { $, $$, esc, icons, toast } from "../ui.js";

const LISTS = [
  { key: "programs", label: "Programs", single: "program", path: "/api/lookups/programs", hint: "e.g. BSCS", max: 50 },
  { key: "genres", label: "Genres", single: "genre", path: "/api/lookups/genres", hint: "e.g. Computer Science", max: 255 },
  { key: "publishers", label: "Publishers", single: "publisher", path: "/api/lookups/publishers", hint: "e.g. Pearson", max: 255 },
];

export async function render(root) {
  let data = await api.get("/api/lookups");

  root.innerHTML = `
    <div class="view-head">
      <div><h2>Programs &amp; lists</h2><p>Manage the options used in registration forms and the book catalog.</p></div>
    </div>
    <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))" id="lists"></div>`;

  function paint() {
    $("#lists").innerHTML = LISTS.map((l) => `
      <div class="card" data-list="${l.key}">
        <div class="card-head"><h3>${l.label}</h3><span class="muted small">${data[l.key].length}</span></div>
        <form class="toolbar" autocomplete="off" novalidate>
          <input class="input grow" style="max-width:none" maxlength="${l.max}" placeholder="Add ${l.single} — ${l.hint}" aria-label="New ${l.single}">
          <button class="btn primary">${icons.plus} Add</button>
        </form>
        ${data[l.key].length
          ? `<div class="table-wrap"><table><tbody>${data[l.key].map((i) => `<tr><td>${esc(i.name)}</td></tr>`).join("")}</tbody></table></div>`
          : `<div class="empty"><strong>No ${l.label.toLowerCase()} yet</strong>Add the first one above.</div>`}
      </div>`).join("");

    $$("[data-list] form", root).forEach((form) => {
      const l = LISTS.find((x) => x.key === form.closest("[data-list]").dataset.list);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const input = $("input", form);
        const name = input.value.trim();
        if (!name) return toast(`Enter a ${l.single} name.`, "error");
        const btn = $("button", form); btn.disabled = true;
        try {
          await api.post(l.path, { name });
          data = await api.get("/api/lookups");
          toast(`${l.single[0].toUpperCase() + l.single.slice(1)} added.`, "success");
          paint();
          $(`[data-list="${l.key}"] input`, root).focus();
        } catch (err) { toast(err.message, "error"); btn.disabled = false; }
      });
    });
  }
  paint();
}
