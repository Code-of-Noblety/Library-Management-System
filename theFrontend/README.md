# Campus Library — Frontend

Plain HTML, CSS and JavaScript (no build step, no npm). Open this folder in any IDE.

## Connecting a backend
The frontend talks to a backend only through `js/api.js`. Set the backend address in `js/config.js` and build the endpoints described in **`API_CONTRACT.md`** (works with Express, ASP.NET or any other language).

## Run it
1. Start the backend API (default http://localhost:5080, set in `js/config.js`).
2. Serve this folder on **port 5500** (the backend's CORS must allow this origin):
   - VS Code: install "Live Server" and click *Go Live*, or
   - Rider / WebStorm: right-click `index.html` > Open in Browser (set the built-in server port to 5500), or
   - Terminal: `python -m http.server 5500`
3. Open http://localhost:5500/index.html

If your API runs on another port, edit `js/config.js`. If you serve the frontend on another port, add it to `Cors:Origins` in the backend's `appsettings.json`.
ES modules need a web server; double-clicking the file (file://) will not work.

## Pages
| File | Who | What |
|---|---|---|
| `index.html` | Public | Book catalog: search, genre list, availability filter, sorting, grouped by genre |
| `login.html` | Librarian | Username + password + librarian ID |
| `admin.html` | Librarian | Dashboard, Visit kiosk, Visit logs, Books, Borrowing, Fines |

The visit kiosk lives inside the admin panel: sign in on the entrance computer, open **Visit kiosk**, and press *Enter full screen kiosk mode* (hides the sidebar and top bar). The sidebar can also be hidden with the menu button.

## Structure
```
css/styles.css          all styling
js/config.js            API address
js/api.js               fetch wrapper + sign-in state
js/ui.js                helpers: modals, toasts, typeahead, formatting, icons
js/catalog.js           public catalog
js/login.js             login
js/admin/app.js         admin shell + router
js/admin/*.js           one file per admin page (+ modals.js shared dialogs)
```
