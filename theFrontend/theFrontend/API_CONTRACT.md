# API contract

What the frontend sends and expects back. Build the backend (Express or anything else) to match this and the frontend works without changes. Set the backend address in `js/config.js` (use `""` if the backend serves these files itself, e.g. an Express `public` folder, so no CORS is needed).

## General rules

- **Format:** JSON in and out, with `Content-Type: application/json`. JSON keys are **camelCase** exactly as written below.
- **Auth:** `POST /api/auth/login`, `GET /api/catalog` and `GET /api/lookups` are public. Every other endpoint needs `Authorization: Bearer <token>` and must answer `401` when the token is missing, invalid or expired (the frontend then sends the user back to the login page).
- **Errors:** any non-2xx response should be `{ "message": "Text shown to the user" }` (`{ "error": "..." }` also works). A 200 response with `{ "success": false, "message": "..." }` is also treated as an error. Use `400` bad input, `401` not signed in, `404` not found, `409` rule conflict (e.g. copy already borrowed).
- **Dates** are `"YYYY-MM-DD"`, **times** are `"HH:mm:ss"` (24 hour), both in local campus time (Philippines, UTC+8). Money is a number (`20` or `20.5`).
- **Enums are plain strings:** copy status `Available | Borrowed | Lost | Damaged`; borrow status `Borrowed | Overdue | Returned | Lost`; fine reason `Overdue | Lost | Damaged`; payment status `Unpaid | Paid`.
- **Query strings:** every query parameter is optional. Booleans arrive as `true` and are simply left out otherwise.
- **CORS:** the frontend runs on another origin (e.g. `http://localhost:5500`), so the backend must allow it, including the `Authorization` and `Content-Type` headers and `OPTIONS` preflight. Express: `app.use(cors({ origin: "http://localhost:5500" }))` (npm package `cors`).

## IDs: read this once

`studentId` in every request and response is the **school student number** (9 digits, e.g. `"202513548"`), as a string. The database may use a separate internal id; the backend maps it. `librarianId` is a number.

## Endpoints

### Auth
`POST /api/auth/login`
- Body: `{ "username": "admin", "password": "…", "librarianId": 1 }`
- 200: `{ "token": "…", "fullName": "Head Librarian", "expiresAt": "2026-12-05T08:00:00Z" }` (`expiresAt` is an ISO date-time; optional but recommended)
- 401 if any of the three is wrong: `{ "message": "Invalid username, password or librarian ID." }`

### Lookups (dropdown lists)
`GET /api/lookups` (public) → `{ "programs": [{ "id": 1, "name": "BSCS" }], "genres": [{ "id": 1, "name": "Computer Science" }], "publishers": [{ "id": 1, "name": "MIT Press" }] }`

`POST /api/lookups/programs`, `/api/lookups/genres`, `/api/lookups/publishers`
- Body: `{ "name": "BSN" }` → 201 `{ "id": 6, "name": "BSN" }`. `409` if the name already exists, `400` if blank.

### Catalog and books
Book object (`BookDto`):
```json
{ "bookId": 1, "title": "Clean Code", "isbn": "9780132350884", "publicationYear": 2008, "edition": null,
  "coverImageUrl": null, "publisher": "Pearson", "genre": "Computer Science",
  "authors": ["Robert C. Martin"], "totalCopies": 2, "availableCopies": 1 }
```
- `GET /api/catalog` (public) and `GET /api/books` → array of book objects. Query: `search` (title or author), `genreId`, `availableOnly=true`, `sort` = `title` (default) | `available` (most available copies first) | `newest` (publication year, newest first).
- `GET /api/books/{id}` → one book object.
- `POST /api/books` → 201 with the created book object.
  Body: `{ "title", "isbn", "publicationYear": 2008, "edition": null, "coverImageUrl": null, "publisherId": 1, "genreId": 1, "authors": [{ "firstName": "Robert", "middleName": null, "lastName": "Martin" }], "copyCount": 2 }`. Create `copyCount` copies with status `Available`.
- `GET /api/books/{id}/copies` → `[{ "copyId": 1, "bookId": 1, "status": "Available" }]`
- `POST /api/books/{id}/copies` → `{ "copyId": 3, "bookId": 1, "status": "Available" }`

### Students (type-ahead search)
Student object: `{ "studentId": "202513548", "fullName": "Juan Dela Cruz", "firstName": "Juan", "middleName": null, "lastName": "Dela Cruz", "programId": 1, "programName": "BSCS", "yearSection": "2-2" }`
- `GET /api/students?search=jua` → up to 20 student objects matching the student number or name.
- Registering a student only happens through `register-and-check-in` below.

### Visits (kiosk and logs)
Visit object: `{ "visitId": 1, "studentId": "202513548", "fullName": "Juan Dela Cruz", "programName": "BSCS", "yearSection": "2-2", "visitDate": "2026-12-04", "timeIn": "08:15:00", "timeOut": "10:00:00", "isInside": true }`
- `GET /api/visits` → array. Query: `date` (default today), `programId`, `status` = `Inside` | `Left`, `search` (student number or name), `sort` = `timein` (default) | `program` | `name`.
- `POST /api/visits/check-in` — body `{ "studentId": "202513548", "timeOut": "10:00:00" }` → visit object. Server sets `visitDate` and `timeIn` to now. `404` unknown student, `400` if `timeOut` is not later than now, `409` if the student is already inside.
- `POST /api/visits/register-and-check-in` — body `{ "studentId": "202513548", "firstName": "Juan", "middleName": null, "lastName": "Dela Cruz", "programId": 1, "yearSection": "2-2", "timeOut": "10:00:00" }` → visit object. Creates the student and the visit together (all or nothing). `409` if the student number is already registered.
- `POST /api/visits/{visitId}/check-out` → visit object. Sets the time out to now. `409` if the student already left.

**Inside** means: visit date is today and the time out has not passed yet. A student who never checks out drops off automatically when their time out passes.

### Dashboard
`GET /api/dashboard` → `{ "insideNow": 1, "uniqueVisitorsToday": 2, "activeBorrows": 2, "overdueBooks": 1, "unpaidFinesTotal": 20 }`
(`uniqueVisitorsToday` counts each student once per day. `activeBorrows` = status Borrowed. `overdueBooks` = Borrowed with a due date before today.)

### Borrowing
Borrow object: `{ "transactionId": 1, "studentId": "202513548", "studentName": "Juan Dela Cruz", "bookTitle": "Clean Code", "copyId": 2, "borrowDate": "2026-11-20", "dueDate": "2026-11-27", "returnDate": null, "status": "Overdue", "hasFine": false }`
- `GET /api/borrowing` → array. Query: `status` = `Borrowed` | `Overdue` | `Returned` | `Lost`, `search` (student, student number or book title), `sort` = `newest` (default) | `due` | `student`.
- `POST /api/borrowing` — body `{ "studentId": "202513548", "copyId": 2 }` → 201 borrow object. Due date = borrow date + 7 days; set the copy to `Borrowed`. `404` unknown student or copy, `409` if the copy is not `Available`.
- `POST /api/borrowing/{transactionId}/return` → borrow object. Set return date to today, status `Returned`, the copy back to `Available`. `409` if it is not currently borrowed.
- `status` is computed: it is `Overdue` in responses when the stored status is `Borrowed` and the due date is before today. Overdue is never stored.

### Fines
Fine object: `{ "fineId": 1, "transactionId": 3, "studentId": "202412001", "studentName": "Maria Santos Reyes", "bookTitle": "Noli Me Tangere", "reason": "Overdue", "amount": 20, "paymentStatus": "Unpaid" }`
- `GET /api/fines?status=Unpaid|Paid` → array, newest first.
- `GET /api/fines/prefill/{transactionId}` → everything the fine form needs, so nothing is retyped:
  `{ "transactionId": 1, "studentId": "202513548", "studentName": "Juan Dela Cruz", "bookTitle": "Clean Code", "copyId": 2, "borrowDate": "2026-11-20", "dueDate": "2026-11-27", "returnDate": null, "daysLate": 6, "hasFine": false, "suggested": { "overdue": 30, "lost": 500, "damaged": 150 } }`
  (`daysLate` = days between due date and return date, or today if not returned, minimum 0. Suggested overdue = max(5, daysLate × 5).)
- `POST /api/fines` — body `{ "transactionId": 1, "reason": "Overdue", "amount": 30 }` → fine object. One fine per transaction (`409` if it already has one); `400` if amount is not above zero. Side effects: reason `Lost` sets the transaction status and the copy to `Lost`; reason `Damaged` on a returned book sets the copy to `Damaged`.
- `POST /api/fines/{fineId}/pay` → fine object with `"paymentStatus": "Paid"`. `409` if already paid.

## Files that call the API
`js/api.js` (all requests), `js/login.js`, `js/catalog.js`, `js/admin/*.js`. To see what a screen needs, search for `api.get(` / `api.post(`.
