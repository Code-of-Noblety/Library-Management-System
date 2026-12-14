# Campus Library Management System

A full-stack library system for a school campus: students browse the public catalog and check in at a kiosk, and the librarian manages books, visits, borrowing, returns and fines.

**Stack:** MySQL, Express 5 (Node.js, TypeScript), plain HTML/CSS/JavaScript frontend.

## Features

- **Public catalog:** search by title or author, filter by genre, sort, "available only", live copy counts.
- **Check-in kiosk:** students check in by student ID or name, or register on their first visit. They pick the time they plan to leave.
- **Librarian panel** (sign-in required):
  - Dashboard with live counters (inside now, visitors today, active borrows, overdue, unpaid fines).
  - Visit log with filters and "Check out now".
  - Book catalog: add books with authors and copies, view copies, add copies.
  - Borrowing and returns.
  - Fines: create (overdue, lost, damaged), mark as paid.
  - Programs, genres and publishers lists.

## Project structure

```
Library_Management_System/
├── server/                    Express + TypeScript API
│   ├── src/
│   │   ├── config/            env.ts, database.ts (MySQL pool)
│   │   ├── controllers/       request/response handling
│   │   ├── services/          business rules and transactions
│   │   ├── routes/            public/ (no token) and admin/ (token required)
│   │   ├── middleware/        auth (JWT), error handling
│   │   ├── db/                one .sql file per query, plus sql-loader.ts and schema.sql
│   │   ├── types/  utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   └── package.json
└── theFrontend/               static frontend (index, login, admin, kiosk)
    ├── css/  js/
    ├── API_CONTRACT.md        the API the frontend expects
    └── *.html
```

## Requirements

- Node.js 20 or newer
- MySQL 8 (phpMyAdmin is fine for managing it)
- Python 3 (only to serve the frontend; any static file server works)

## Setup

### 1. Database

1. Create the database and tables by importing `server/src/db/schema.sql` (phpMyAdmin: Import).
2. Create a dedicated MySQL user for the app:

```sql
CREATE USER 'library_app'@'localhost' IDENTIFIED BY 'choose-a-password';
GRANT ALL PRIVILEGES ON Library_Management_System.* TO 'library_app'@'localhost';
FLUSH PRIVILEGES;
```

3. Check that the database clock matches your local time (`SELECT NOW();`). The kiosk and "inside the library" rules use the database clock.

### 2. Backend

```bash
cd server
cp .env.example .env      # then fill in the values
npm install
npm run dev
```

Environment variables (`server/.env`):

| Variable | Example | Notes |
|---|---|---|
| `PORT` | `3000` | API port |
| `CLIENT_URL` | `http://localhost:5500,http://127.0.0.1:5500` | Allowed frontend origins, comma separated |
| `DB_HOST` | `localhost` | |
| `DB_PORT` | `3306` | |
| `DB_USER` | `library_app` | |
| `DB_PASSWORD` | | Quote it if it contains `#` or spaces |
| `DB_NAME` | `Library_Management_System` | |
| `JWT_SECRET` | | Long random string, see below |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Check the API: `http://localhost:3000/api/health` should return `{"status":"ok"}`.

### 3. Create the librarian account

Passwords are stored as bcrypt hashes. Generate one:

```bash
cd server
node --input-type=module -e "import b from 'bcryptjs'; console.log(b.hashSync('choose-a-password', 10))"
```

Then insert the account:

```sql
INSERT INTO LIBRARIAN (Fullname, Username, Password)
VALUES ('Head Librarian', 'librarian', 'PASTE_HASH_HERE');
```

To sign in you need the username, the password, and the numeric `librarianID` from that table (usually `1`).

### 4. Frontend

1. In `theFrontend/js/config.js`, set `API_BASE = "http://localhost:3000"`.
2. Serve the folder on port 5500 (the port must match `CLIENT_URL`):

```bash
cd theFrontend
python3 -m http.server 5500
```

| Page | Address |
|---|---|
| Public catalog | `http://localhost:5500/catalog.html` |
| Librarian sign in | `http://localhost:5500/login.html` |
| Admin panel | `http://localhost:5500/admin.html` |
| Check-in kiosk | `http://localhost:5500/kiosk.html` |

The kiosk uses the librarian's session, so sign in once on the entrance computer. The session lasts 8 hours.

### 5. First data

Add a few programs, genres and publishers in the admin panel (Programs and lists), then add books. The catalog only shows what is in the database.

## API overview

Full request and response shapes are in `theFrontend/API_CONTRACT.md`. Only login, lookups (GET) and the catalog are public. Everything else needs `Authorization: Bearer <token>`.

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/login` |
| Lookups | `GET /api/lookups`, `POST /api/lookups/{programs,genres,publishers}` |
| Catalog (public) | `GET /api/catalog` |
| Books | `GET /api/books`, `GET /api/books/:id`, `POST /api/books`, `GET` and `POST /api/books/:id/copies` |
| Students | `GET /api/students` |
| Visits | `GET /api/visits`, `POST /api/visits/check-in`, `POST /api/visits/register-and-check-in`, `POST /api/visits/:id/check-out` |
| Borrowing | `GET /api/borrowing`, `POST /api/borrowing`, `POST /api/borrowing/:id/return` |
| Fines | `GET /api/fines`, `GET /api/fines/prefill/:transactionId`, `POST /api/fines`, `POST /api/fines/:id/pay` |
| Dashboard | `GET /api/dashboard` |

## Business rules

- A book is due 7 days after it is borrowed. The server sets the date.
- A borrow is stored as `Borrowed`, `Returned` or `Lost`. "Overdue" is calculated (due date passed and not returned), never stored.
- Borrowing sets the copy to `Borrowed`; returning sets it back to `Available`. Both happen in one database transaction.
- One fine per borrow transaction. Suggested amounts: overdue is the larger of 5 or 5 per day late, lost is 500, damaged is 150.
- A `Lost` fine marks the transaction and the copy as `Lost`. A `Damaged` fine on a returned book marks the copy `Damaged`.
- A student counts as "inside" while today's visit has no check-out and the planned leave time has not passed.

## Development notes

- **SQL files are cached.** After editing a `.sql` file, type `rs` in the nodemon terminal to restart (nodemon only watches `.ts` files).
- **One statement per `.sql` file.** Prepared statements reject multiple statements.
- **Table names are case-sensitive on Linux.** Use them exactly as created (`STUDENT`, `PROGRAM`, `LIBRARIAN`, `BOOK_COPIES`, ...).
- **CORS errors** mean the address in the browser is not listed in `CLIENT_URL`.
- **Production builds:** `tsc` does not copy `.sql` files. Copy `src/db/**/*.sql` into `dist/db` as part of the build.

## Not included

Editing or deleting books and students is not part of the current API contract.
