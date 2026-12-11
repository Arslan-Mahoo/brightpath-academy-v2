# BrightPath Academy v2

> **Dummy brand name.** "BrightPath Academy" is a placeholder. The real academy name has not been decided yet. Change it in one place — see [Changing the brand / logo](#changing-the-brand--logo) below.

> **This is v2 — a redesign.** The earlier v0.3.0 project (scrolling sections, in `~/workspace/online-academy`) stays as-is. This project is a **single-page app**: the navbar has exactly 4 buttons — Home, Services, Reviews, Contact us — and clicking one switches the whole page view. Light mode only.

A lightweight, fast, full-stack website for an online tutoring academy serving **GCSE, IGCSE, A Level, AS-Levels, 11+ exam and Quran** students worldwide.

Visitors pick a view from the navbar: Home (hero + "Book a demo"), Services (one card per programme, with syllabus and past papers), Reviews (dummy reviews with photos), or Contact us (form + WhatsApp + social links). Messages are saved to a local SQLite database. An admin panel at `/admin` lets the academy add subjects, syllabus topics, past papers and documents.

> **Grades are not subjects.** GCSE, IGCSE, A Level, AS-Levels and 11+ are *grades*; Quran is a separate learning *track*. Each grade/track has its own subjects — see [Services](#services) below.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | JavaScript only | One language for the whole project |
| Frontend | React 19 + Vite | Component-based UI; Vite builds it to static files |
| Backend | Node.js 20+ · Express 4 | Simple, well documented |
| Database | SQLite via `better-sqlite3` | A single local file — no database server to install |
| File uploads | `multer` (Express) | Admin uploads PDF/Word/images, max 10 MB, stored in `uploads/` |
| Styling | One CSS file, system fonts only | No external fonts; photos are Unsplash URLs (see below) |

**Light mode only.** There is no dark mode and no theme toggle anywhere in the project.

**Images:** the only external requests are royalty-free Unsplash photos (hero, service cards, review portraits). See [Image credits](#image-credits). Every photo goes through `SmartImage`, which shows a pastel placeholder if a URL ever fails — a dead image never breaks the layout.

## Colour palette — exactly 3 accent colours

| Colour | Hex | Use |
|---|---|---|
| Pastel blue | `#AEC6E8` | Primary — hero, buttons |
| Pastel peach | `#FFD6B3` | Secondary — highlights, active nav button |
| Pastel mint | `#BFE3C6` | Tertiary — success, WhatsApp button |

Neutrals only: white `#FFFFFF`, light `#F7F8FA`, dark slate text `#1F2937`, muted text `#5B6470`. Defined as CSS variables in `client/src/index.css`. **Do not add other accent colours** — see `AGENTS.md`.

## Folder map

```
academy-spa/
├── README.md                 ← you are here
├── AGENTS.md                 ← rules for future coding agents (read this first)
├── package.json              ← server scripts + dependencies (express, better-sqlite3, multer)
│                               + "concurrently" (dev only, runs server + Vite together)
├── .env.example              ← copy to .env (PORT + ADMIN_PASSWORD)
├── .gitignore                ← ignores node_modules, *.db, .env, client/dist, uploads/
├── uploads/                  ← admin-uploaded files (gitignored, created on first upload)
├── server/
│   ├── index.js              ← Express entry point (API + serves client/dist)
│   ├── db.js                 ← opens/creates data/academy.db, runs schema
│   ├── schema.sql            ← tables: testimonials, contacts, grades, subjects,
│   │                           syllabus_items, past_papers, uploads
│   ├── seed.js               ← dummy testimonials + grades/subjects (also: npm run seed)
│   └── routes/
│       ├── contact.js        ← POST /api/contact
│       ├── grades.js         ← GET /api/grades (nested catalogue)
│       └── admin.js          ← /api/admin/* (login, CRUD, uploads)
├── client/                   ← React 19 + Vite frontend
│   ├── package.json          ← frontend scripts + dependencies (react, vite)
│   ├── vite.config.js        ← dev server on 5173, proxies /api to :3000
│   ├── index.html            ← page shell (<div id="root">)
│   ├── public/logo.svg       ← logo placeholder (graduation-cap icon)
│   └── src/
│       ├── main.jsx          ← React entry point
│       ├── App.jsx           ← view switching: Home / Services / Reviews / Contact
│       ├── config.js         ← brand, WhatsApp number, social links, email (edit here)
│       ├── images.js         ← every Unsplash photo URL + credit (edit here)
│       ├── index.css         ← all styling, mobile-first, light mode only
│       ├── components/
│       │   ├── Header.jsx    ← brand + exactly 4 nav buttons
│       │   ├── Footer.jsx    ← footer (view links + admin link)
│       │   ├── SmartImage.jsx← <img> with pastel fallback on error
│       │   ├── WhatsAppButton.jsx ← floating WhatsApp button
│       │   └── Admin.jsx     ← admin panel at /admin (login + 4 tabs)
│       └── views/
│           ├── Home.jsx      ← hero, Book a demo CTA, services summary, why us
│           ├── Services.jsx  ← 6 service cards, syllabus + past papers per subject
│           ├── Reviews.jsx   ← dummy reviews grid with photos + stars
│           └── Contact.jsx   ← contact form + WhatsApp + social links
└── docs/
    ├── ARCHITECTURE.md       ← how the pieces fit together
    ├── DATABASE.md           ← SQLite, schema, migrating later
    ├── DEPLOYMENT.md         ← free demo hosting + dedicated server
    └── CONTRIBUTING.md       ← beginner workflow for changes
```

## Run locally

Requirements: **Node.js 20 or newer** (`node --version` to check).

Install both parts (two steps — the server and the React app have separate dependencies):

```bash
npm install
npm install --prefix client
```

### Production-style run (what the live site does)

```bash
npm run build   # builds the React app into client/dist
npm start       # Express serves client/dist + the API on port 3000
```

Then open **http://localhost:3000**.

### Dev mode (edit React code and see it update instantly)

```bash
npm run dev
```

This starts two things at once: the Express server on **http://localhost:3000** (with auto-restart) and the Vite dev server on **http://localhost:5173**. Open the **5173** address in dev. Vite proxies `/api` calls to the Express server, so the contact form and reviews work the same as in production. If you prefer two terminals instead, run `npm run dev:server` in one and `npm run dev:client` in the other.

- `npm run seed` — re-seed dummy data (does nothing if already seeded).

Check it works:

```bash
curl http://localhost:3000/api/health
# {"ok":true,"service":"brightpath-academy"}

curl http://localhost:3000/api/testimonials
# {"ok":true,"testimonials":[...6 dummy testimonials...]}

curl http://localhost:3000/api/grades
# {"ok":true,"grades":[...6 grades/tracks, 26 subjects, syllabus + past papers...]}
```

On first run the server creates `data/academy.db` automatically and seeds 6 dummy testimonials plus the grades/subjects catalogue (6 grades/tracks, 26 subjects). The `.db` file is **gitignored — never commit it**. Uploaded files in `uploads/` are also gitignored. The built frontend (`client/dist/`) is also gitignored — it is rebuilt by `npm run build`.

## How the 4 views work

The navbar has exactly 4 buttons — **Home, Services, Reviews, Contact us**. Clicking one sets the view in `client/src/App.jsx` (state-based switching, no router library) and swaps the whole page below the header. The active button is highlighted peach with an ink border. Use the browser back button? No — views are state, not URLs, except `/admin`, which is a separate path.

| View | What it shows |
|---|---|
| Home | Hero with a student photo, headline, "Book a demo" CTA (goes to Contact), short text about GCSE / IGCSE / A Level / AS-Levels / 11+ / Quran, small stats, "why us" strip. |
| Services | 6 service cards (GCSE, IGCSE, A Level, AS-Levels, 11+ exam, Quran). Each card: who it's for, subjects covered, what students get, a photo. Expanding a card shows its subjects with Syllabus + Past Papers. |
| Reviews | Dummy reviews in a grid — photo, name, country, course, star rating, quote. |
| Contact us | Contact form, WhatsApp button, social links, email. |

## Services

GCSE, IGCSE, A Level, AS-Levels and 11+ are **grades**, not subjects. Quran is a separate learning **track**. The Services view (`client/src/views/Services.jsx`) shows 6 cards — one per grade/track. Expanding a card shows that grade's subjects. Each subject shows:

- **Syllabus** — the curriculum topics/units for that subject.
- **Past Papers** — past papers with board, year and session (e.g. Cambridge, 2024, May/June). A paper with an uploaded file gets a Download button; one with an external link gets a View button; one with neither says **"Available soon — ask us"** (never a broken link). Quran subjects and 11+ show **Practice material** instead of exam papers — no fake exam papers are invented.

The data comes from `GET /api/grades` (SQLite tables `grades`, `subjects`, `syllabus_items`, `past_papers`). If the API fails, the view falls back to small inline dummy data. To add or change content, use the admin panel below — do not edit the seed data for live changes.

## Reviews

Dummy reviews only — the names, countries and quotes in `client/src/views/Reviews.jsx` (and the seeded `testimonials` table) are made-up examples, and the portrait photos are royalty-free Unsplash portraits of unrelated people. Replace them with real reviews and real photos before a real launch. The view also fetches `GET /api/testimonials` when available and falls back to the dummy list if the API fails.

## Admin panel

Open **http://localhost:3000/admin** (or click "Admin" in the footer).

- **Sign in** with the admin password. Default for local demo: `admin123`.
- **Tabs:** Subjects (add/edit/delete a subject under a grade/track), Syllabus (add/edit/delete topics for a subject), Past Papers (add/edit/delete a paper — link an uploaded file or paste an external link), Documents (upload a file, list files with size/date, copy its URL, delete it).
- **Uploads:** PDF, Word (.doc/.docx) and images only, max 10 MB. Files are stored in `uploads/` and served at `/uploads/<filename>`. They are gitignored and do **not** persist on Render free tier / ephemeral hosts.
- Changes appear on the public Services view after a page reload — it reads from the same database.

> **⚠️ Change the password before any real deployment.** The login is **demo-grade auth, not production auth**: one shared password, a token kept in server memory for 2 hours, stored in the browser's `sessionStorage`. There are no per-user accounts, no rate limiting and no password hashing. Set a strong password in `.env`:
>
> ```bash
> ADMIN_PASSWORD=choose-a-long-random-password-here
> ```
>
> Never commit `.env` (it is gitignored). For a real launch, replace this with proper accounts — see `docs/ARCHITECTURE.md`.

## Changing the brand / logo

**Brand name:** edit `name` in `client/src/config.js`. Headings, footer and the page `<title>` update automatically (App.jsx reads the config).

**Logo — this is designed so a future logo cannot break the site:**

1. Replace `client/public/logo.svg` with your real logo file, keeping the **same filename** (`logo.svg`). Done — nothing else changes.
2. Or, if your logo is a PNG/JPG, put it in `client/public/` and set `logo` in `client/src/config.js` to its path (e.g. `"/logo.png"`).

The header uses `<img src="/logo.svg" alt="BrightPath Academy logo">` with the brand name next to it, so even if the logo file is missing the name still shows.

## Adding your WhatsApp number

Edit `client/src/config.js`:

```js
WHATSAPP_NUMBER: "923001234567", // your number, international format, no "+" or spaces
```

- Empty (`""`) = the WhatsApp button (Contact view + floating button, bottom-right) shows **"WhatsApp coming soon"** and links nowhere — it never breaks the site.
- With a number set, the button becomes a `wa.me` link with a pre-filled message.

## Adding social links

Edit `social` in `client/src/config.js` — replace each `"#"` with the real profile URL:

```js
social: { facebook: "https://facebook.com/yourpage", instagram: "...", youtube: "...", tiktok: "...", x: "..." }
```

`"#" ` is a deliberate placeholder.

## Image credits

All photos are royalty-free images from **Unsplash** (https://unsplash.com — free to use, no attribution required). The full list, with URLs, lives in `client/src/images.js` — change a photo by changing only its URL there.

| Where | Unsplash photo ID |
|---|---|
| Home hero | photo-1523240795612-9a054b0db644 (students studying together) — replaced 2026-12-11: the old hero photo (photo-1523050854058-8df90110c9f1) returned 404 on Unsplash, so no image showed on the homepage |
| GCSE card | photo-1509062522246-3755977927d7 (classroom) |
| IGCSE card | photo-1522202176988-66273c2fd55f (students on laptops) |
| A Level card | photo-1503676260728-1c00da094a0b (study materials) |
| AS-Levels card | photo-1577896851231-70ef18881754 (students in class) |
| 11+ card | photo-1541339907198-e08756dedf3f (campus) |
| Quran card | photo-1524995997946-a1c2e315a42f (books) |
| Review portraits | photo-1494790108377-be9c29b29330, photo-1507003211169-0a1dd7228f2d, photo-1534528741775-53994a69daeb, photo-1500648767791-00dcc994a43e, photo-1438761681033-6461ffad8d80, photo-1472099645785-5658abf4ff4e |

Every image has alt text, `loading="lazy"` (except the hero, which loads eagerly), and an `onerror` fallback via `SmartImage` — a failed image shows a pastel placeholder instead of breaking the layout.

## API (small)

| Method | Path | What it does |
|---|---|---|
| GET | `/api/health` | `{"ok":true}` — health check |
| GET | `/api/testimonials` | Dummy testimonials from SQLite |
| POST | `/api/contact` | Validates name/email/message, saves to `contacts` table, returns `{"ok":true,"id":…}` |
| GET | `/api/grades` | Grades/tracks with nested subjects, syllabus items and past papers |
| POST | `/api/admin/login` | Admin login — password → token (demo-grade auth) |
| GET/POST/PUT/DELETE | `/api/admin/subjects`, `/api/admin/syllabus`, `/api/admin/past-papers` | Admin CRUD (needs `Authorization: Bearer <token>`) |
| GET/POST/DELETE | `/api/admin/uploads`, `/api/admin/upload` | Admin file list / upload / delete (needs token; PDF/Word/images, max 10 MB) |

The contact form posts to `/api/contact` and shows success/error without reloading the page.

## Deploying

- **Free demo:** GitHub + Render free tier — full step-by-step in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Suggested repo name: **`brightpath-academy-v2`**.
- **Dedicated server:** Ubuntu + Node + PM2 + Nginx + HTTPS (Certbot) — also in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Performance notes

- System fonts only; no external fonts/CDN scripts. The only external requests are the Unsplash photos listed above.
- The React build is one JS bundle (~253 KB, ~77 KB gzipped) and one CSS file (~9 KB). Keep it light: do not add heavy libraries or large images without a reason (see `AGENTS.md`).
- SQLite reads are local-file reads; the grades query is a few `SELECT`s nested in code.
