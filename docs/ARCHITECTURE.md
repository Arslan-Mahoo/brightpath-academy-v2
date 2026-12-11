# Architecture — BrightPath Academy v2

> **v2 redesign.** This project was rebuilt from v0.3.0 (`~/workspace/online-academy`, which stays as-is). The backend (Express + SQLite, admin panel, grades API) is reused from v0.3.0, with two new grades added (AS-Levels, 11+). The frontend is new: a single-page app with 4 views instead of scrolling sections. Light mode only.

## Overview

```
Browser ──► Vite dev server :5173 (dev only, proxies /api to :3000)
   │              │
   │              └── React app (client/src, built by Vite)
   │
   └──► Express :3000 (server/index.js) ──► client/dist (built React app)
                     │
                     ├── GET  /api/health        → {"ok":true}
                     ├── GET  /api/testimonials  → SQLite testimonials
                     ├── GET  /api/grades        → grades → subjects → syllabus + past papers
                     ├── POST /api/contact       → validate + save to SQLite
                     ├── /api/admin/*            → password login + CRUD + uploads (token)
                     └── /uploads/*              → uploaded files (multer, PDF/Word/images)
                                              │
                                         server/db.js
                                              │
                                     data/academy.db (SQLite file)
```

Two modes:

- **Dev (`npm run dev`):** Vite serves the React app on port 5173 with hot reload, and proxies `/api` to Express on port 3000. Open http://localhost:5173.
- **Production (`npm run build` then `npm start`):** Vite builds the React app once into `client/dist/` (static HTML/JS/CSS). One Node.js process (Express) serves those files and the JSON API on port 3000. Unknown non-API paths fall back to `dist/index.html` (SPA fallback).

## Frontend — view switching (the core of v2)

`client/src/App.jsx` holds one piece of state: `view` — `'home' | 'services' | 'reviews' | 'contact'`. There is **no router library**. The navbar (`Header.jsx`) has exactly 4 buttons; clicking one calls `onNavigate(view)`, which sets the state, scrolls to the top and updates the page title. Only the matching view component renders below the header. The active nav button gets `.btn-nav.active` (peach + ink border).

`/admin` is the one exception: `App.jsx` checks `window.location.pathname === '/admin'` and renders the admin panel instead of the SPA — same as v0.3.0.

| File | Responsibility |
|---|---|
| `client/src/App.jsx` | View state + switching, page titles, `/admin` branch. |
| `client/src/views/Home.jsx` | Hero (student photo, headline, "Book a demo" CTA → Contact view), services summary (GCSE, IGCSE, A Level, AS-Levels, 11+, Quran), stats, "why us" strip. |
| `client/src/views/Services.jsx` | 6 service cards (one per grade/track). Expanding a card shows its subjects, each with Syllabus + Past Papers. Fetches `GET /api/grades` with an inline fallback. |
| `client/src/views/Reviews.jsx` | Dummy reviews grid: Unsplash portrait, name, country, course, stars, quote. Fetches `GET /api/testimonials` with a dummy fallback. |
| `client/src/views/Contact.jsx` | Contact form (POST `/api/contact`), WhatsApp button, social links, email. |
| `client/src/components/Header.jsx` | Brand + exactly 4 nav buttons (`btn btn-nav`, active highlighted). |
| `client/src/components/Footer.jsx` | Footer with the 4 view links, admin link, copyright. |
| `client/src/components/SmartImage.jsx` | `<img>` with an `onerror` fallback: a failed photo is replaced by a pastel placeholder block, so a dead image never breaks the layout. |
| `client/src/components/WhatsAppButton.jsx` | Floating WhatsApp button (config `WHATSAPP_NUMBER`, empty = "coming soon"). |
| `client/src/components/Admin.jsx` | Admin panel at `/admin` (reused from v0.3.0). Password login (token in `sessionStorage`), 4 tabs: Subjects, Syllabus, Past Papers, Documents. |
| `client/src/config.js` | **The one place for brand details:** name, tagline, logo path, `WHATSAPP_NUMBER`, message, email, social links. |
| `client/src/images.js` | **Every photo URL + credit.** Hero, 6 service photos, 6 review portraits — all Unsplash (see README "Image credits"). Change a photo by changing only its URL here. |
| `client/src/index.css` | All styling. **Light mode only** — no dark mode, no theme toggle. Mobile-first, breakpoints 640px/900px. Palette variables at the top — exactly 3 accent colours. **One shared button hover transition** (`.btn` + shared group): every button uses it; do not add one-off hover styles. |
| `client/vite.config.js` | Vite config. Dev server on port 5173, proxies `/api` to `http://localhost:3000`. |
| `client/index.html` | Page shell: `<div id="root">`, loads `src/main.jsx`, favicon `/logo.svg`. |
| `client/src/main.jsx` | React entry point. Renders `<App />` inside `StrictMode`, imports `index.css`. |
| `client/public/logo.svg` | Logo placeholder — a graduation-cap icon. Replace with the real logo using the same filename (see README). |

### Config contract (do not break it)

- `WHATSAPP_NUMBER: ""` (empty) → WhatsApp button links to `#` with title "WhatsApp coming soon". A number (digits only, no `+`) → `https://wa.me/<number>?text=…`.
- Social links are `"#"` until real URLs are added. `"#"` is a deliberate placeholder.
- Brand name comes from `config.name` — components never hard-code it.
- Photos come from `images.js` — components never hard-code an Unsplash URL.

## Backend — `server/` (reused from v0.3.0)

| File | Responsibility |
|---|---|
| `server/index.js` | Entry point. Serves `client/dist/` statically (with SPA fallback to `index.html`), mounts the API routes, listens on `PORT` (default 3000). If `client/dist/` does not exist yet, `/` returns a 503 telling you to run `npm run build`. |
| `server/db.js` | Opens/creates `data/academy.db`, runs `server/schema.sql`, seeds dummy data if tables are empty. Imported once by `index.js`. |
| `server/schema.sql` | Single source of truth for the schema. Tables: `testimonials`, `contacts`, `grades`, `subjects`, `syllabus_items`, `past_papers`, `uploads`. All statements use `IF NOT EXISTS`, so re-running is safe. |
| `server/seed.js` | Dummy testimonials (6) + the grades/subjects catalogue (6 grades/tracks, 26 subjects). New in v2: **AS-Levels** (4 subjects) and **11+ exam** (4 subjects) were added to the v0.3.0 seed (GCSE 5, IGCSE 5, A Levels 4, Quran 4). Exported `seed(db)` is called by `db.js` on every start; also runnable directly with `npm run seed`. Safe to re-run — each part does nothing if its table already has rows. |
| `server/routes/contact.js` | `POST /api/contact`. Validates name/email/message (required, length limits, email format), inserts into `contacts`, returns JSON. |
| `server/routes/grades.js` | `GET /api/grades`. Public, read-only. Returns grades/tracks with nested subjects, syllabus items and past papers. |
| `server/routes/admin.js` | `/api/admin/*`. Password login (`POST /login` → in-memory token, 2 h), then token-protected CRUD for subjects / syllabus / past papers, and file uploads via **multer** (PDF, Word, images, max 10 MB, stored in `uploads/`, filenames sanitised + made unique). All admin input is validated server-side. |
| `server/index.js` (uploads) | Serves `uploads/` at `/uploads/<filename>`. A missing upload returns 404 JSON — it must NOT fall through to the SPA fallback. |

### Request flow — view switching (frontend only)

1. User clicks "Services" in the navbar.
2. `Header.jsx` calls `onNavigate('services')`.
3. `App.jsx` sets `view = 'services'`, scrolls to the top, sets the title to "Services — BrightPath Academy".
4. Only `<ServicesView />` renders. No page reload, no router, no URL change.

### Request flow — services

1. `Services.jsx` fetches `GET /api/grades` on mount.
2. `server/routes/grades.js` reads grades, subjects, syllabus items and past papers from SQLite and nests them (grade → subjects → syllabus + past papers) in one JSON response.
3. The view shows 6 service cards. Expanding one shows its subjects, each with its **Syllabus** list and **Past Papers** list. A paper with a `file_url`/`external_url` gets a Download/View button; without one it shows "Available soon — ask us".
4. If the request fails, the view falls back to small inline dummy data, so the page never renders empty.

### Request flow — reviews

1. `Reviews.jsx` fetches `GET /api/testimonials` on mount.
2. `server/index.js` reads all rows from the `testimonials` table and returns them as JSON.
3. If the request fails, the view falls back to the dummy reviews in `Reviews.jsx`.

### Request flow — contact form

1. Browser submits JSON to `POST /api/contact` (`views/Contact.jsx`, no page reload).
2. `server/routes/contact.js` validates the fields; invalid input → `400` with an error message.
3. Valid input is inserted into the `contacts` table; success → `201 {"ok":true,"id":…}`.
4. No email is sent yet. Adding email notifications is a future step — it would be a new module under `server/`, not a change to the route's validation.

### Request flow — admin panel

1. The admin opens `/admin` (`components/Admin.jsx`). `App.jsx` renders the admin view when the path is `/admin` — no router library is used.
2. Login: `POST /api/admin/login` with the password. Wrong password → 401. Correct password → a random token (kept in server memory, 2-hour expiry). The browser stores it in `sessionStorage` only.
3. Every admin call sends `Authorization: Bearer <token>`. `requireAdmin` in `server/routes/admin.js` rejects missing/expired tokens with 401.
4. CRUD calls (subjects, syllabus, past papers) validate on the server and write to the same SQLite tables the public `/api/grades` reads — so a change shows on the Services view after a reload.
5. Upload: `POST /api/admin/upload` with a multipart file. Multer checks type (PDF/Word/images) and size (max 10 MB), sanitises the filename, stores it in `uploads/`, and the route records a row in the `uploads` table. The file is then served at `/uploads/<filename>`. Deleting an upload deletes both the row and the file.

**Why multer:** Express has no built-in multipart/file-upload handling. Multer is the standard, small, well-maintained Express middleware for this — it is the only new dependency added for the admin panel (see `package.json`). No other upload library was needed.

### Admin auth — demo-grade (important)

The admin login is **demo-grade, not production auth**: one shared password (`ADMIN_PASSWORD`, default `admin123` for local demo only), a token kept in server memory, no per-user accounts, no rate limiting, no password hashing. It is enough for a demo and for the academy owner to add content, and it must be replaced before a real launch (proper accounts, e.g. a users table with hashed passwords + sessions, or an auth provider). `ADMIN_PASSWORD` must be changed before any real deployment — see README "Admin panel" and `docs/DEPLOYMENT.md`.

## Data — SQLite

See [DATABASE.md](DATABASE.md). Summary: one local file, `data/academy.db`, created on first run, gitignored. Tables: `testimonials`, `contacts`, `grades`, `subjects`, `syllabus_items`, `past_papers`, `uploads`. Uploaded files live in `uploads/` (gitignored, not in the database — only their metadata is). No database server.

## Configuration

| Variable | Where | Default |
|---|---|---|
| `PORT` | env / `.env` | `3000` |
| `ADMIN_PASSWORD` | env / `.env` | `admin123` (demo only — **change before any real deployment**) |

Copy `.env.example` to `.env` to set it locally. `.env` is gitignored. The Vite dev server port (5173) is set in `client/vite.config.js`.

## What is intentionally NOT here

- No user accounts / login for students (the admin panel is a single shared demo password, not user accounts).
- No payment system.
- No email sending (contact messages are stored in SQLite only).
- No dark mode (light mode only, by design).
- No router library (view switching is plain React state).
- No CSS framework, no extra frontend libraries — React + Vite only (plus multer on the server, for uploads).

Each of these is a future, separate piece of work — not a reason to restructure the project now. If one is added, update this file in the same change (see `AGENTS.md`).
