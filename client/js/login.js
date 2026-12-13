import { api, auth } from "./api.js";
import { ADMIN_PAGE, KIOSK_PAGE } from "./config.js";

// The kiosk page sends staff here with ?next=kiosk.html so they come back to it after signing in.
const next = new URLSearchParams(location.search).get("next") === KIOSK_PAGE ? KIOSK_PAGE : ADMIN_PAGE;
import { $, icons, showError, clearError } from "./ui.js";

$("#logo").innerHTML = icons.books;
if (auth.valid()) location.replace(next);

$("#form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  clearError(form);
  const username = $("#username").value.trim();
  const password = $("#password").value;
  const librarianId = parseInt($("#librarianId").value, 10);
  if (!username || !password || Number.isNaN(librarianId)) return showError(form, "Enter your username, password and a numeric librarian ID.");

  const btn = $("#submit");
  btn.disabled = true; btn.textContent = "Signing in…";
  try {
    const res = await api.post("/api/auth/login", { username, password, librarianId });
    auth.set(res);
    location.replace(next);
  } catch (err) {
    showError(form, err.message);
    btn.disabled = false; btn.textContent = "Sign in";
  }
});
