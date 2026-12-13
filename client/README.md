# Campus Library — Frontend

Plain HTML, CSS and JavaScript (no build step, no npm). Open this folder in any IDE.

## Connecting a backend
The frontend talks to a backend only through `js/api.js`. Set the backend address in `js/config.js` and build the endpoints described in **`API_CONTRACT.md`** (works with Express, ASP.NET or any other language).

## Run it
1. Start the backend API (default http://localhost:5080, set in `js/config.js`).
2. Serve this folder on **port 5500** (the backend's CORS must allow this origin):
   - VS Code: install "Live Server" and click *Go Live*, or
   - Rider / WebStorm: right-click `catalog.html` > Open in Browser (set the built-in server port to 5500), or
   - Terminal: `python -m http.server 5500`
3. Open http://localhost:5500/catalog.html

If your API runs on another port, edit `js/config.js`. If you serve the frontend on another port, add it to `Cors:Origins` in the backend's `appsettings.json`.
ES modules need a web server; double-clicking the file (file://) will not work.

## Pages
| File | Who | What |
|---|---|---|
| `catalog.html` | Public | Book catalog: search, genre list, availability filter, sorting, grouped by genre |
| `login.html` | Librarian | Username + password + librarian ID |
| `admin.html` | Librarian | Dashboard, Visit logs, Books, Borrowing, Fines, Programs & lists |
| `kiosk.html` | Entrance computer | Visit check-in only (separate from the admin panel) |

The visit kiosk is its own page, `kiosk.html`. A librarian signs in once on the entrance computer (it redirects to `login.html?next=kiosk.html` and returns to the kiosk), then presses *Full screen*. It has no sidebar and no link to the admin panel. The admin sidebar and Visit logs page have a link that opens the kiosk in a new tab.

## Structure
```
css/styles.css          all styling
js/config.js            API address
js/api.js               fetch wrapper + sign-in state
js/ui.js                helpers: modals, toasts, typeahead, formatting, icons
js/catalog.js           public catalog
js/login.js             login
js/admin/app.js         admin shell + router
js/kiosk-page.js        kiosk.html entry point
js/kiosk.js             the kiosk check-in screen
js/admin/*.js           one file per admin page (+ modals.js shared dialogs)
```
