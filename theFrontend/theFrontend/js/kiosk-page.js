// Standalone visit kiosk page. It only shows the check-in screen: no sidebar and no link to the admin panel.
// A librarian signs in once on the entrance computer (login.html?next=kiosk.html), so students cannot log visits from elsewhere.
import { auth } from "./api.js";
import { LOGIN_PAGE, KIOSK_PAGE } from "./config.js";
import { $, icons, toast } from "./ui.js";
import { render } from "./kiosk.js";

if (!auth.valid()) location.replace(LOGIN_PAGE + "?next=" + KIOSK_PAGE);

$("#logo").innerHTML = icons.books;
$("#signout").addEventListener("click", () => { auth.clear(); location.replace(LOGIN_PAGE + "?next=" + KIOSK_PAGE); });

render($("#view")).catch((e) => {
  $("#view").innerHTML = `<div class="card empty"><strong>Could not load the kiosk</strong>${e.message}</div>`;
  toast(e.message, "error");
});
