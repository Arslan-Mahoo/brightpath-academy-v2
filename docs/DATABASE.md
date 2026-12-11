# Database

## What we use — and why

**SQLite, one local file: `data/academy.db`.** No database server to install, configure or pay for. The file is created automatically the first time the server starts (`server/db.js` runs `server/schema.sql` and seeds dummy data if the tables are empty).

This is a **local dummy/development database**. It is right for now — a beginner project, a demo, and a small contact form plus the admin panel. A dedicated database comes later, when the academy needs concurrent writes, a hosted service, or real user accounts.

**Do not commit the database file.** `*.db` and `data/` are in `.gitignore`. Only the schema (`server/schema.sql`) and seed data (`server/seed.js`) are committed — the database itself can always be rebuilt from them by deleting `data/academy.db` and restarting the server.

## Schema

Defined in `server/schema.sql` — that file is the single source of truth.

### `testimonials`

| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | |
| `name` | TEXT NOT NULL | e.g. "Ayesha Khan" |
| `country` | TEXT NOT NULL | e.g. "Pakistan" |
| `course` | TEXT NOT NULL | e.g. "IGCSE Chemistry" |
| `quote` | TEXT NOT NULL | The testimonial text |
| `created_at` | TEXT | Defaults to current time |

Seeded with 6 dummy testimonials (global names/countries) by `server/seed.js`. The frontend reads them via `GET /api/testimonials`.

### `contacts`

| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | |
| `name` | TEXT NOT NULL | From the contact form |
| `email` | TEXT NOT NULL | Validated format, server-side |
| `subject` | TEXT | GCSE / IGCSE / A Levels / Quran / Other |
| `message` | TEXT NOT NULL | Max 2000 characters (enforced in `server/routes/contact.js`) |
| `created_at` | TEXT | Defaults to current time |

Written by `POST /api/contact`. Nothing else writes to this table yet.

## Grades, subjects, syllabus, past papers — the catalogue model

**GCSE, IGCSE, A Level, AS-Levels and 11+ are GRADES, not subjects. Quran is a separate learning TRACK** (`kind = 'track'` in `grades`). A grade/track HAS MANY subjects; a subject HAS MANY syllabus items and HAS MANY past papers. Never store a grade name as a subject.

### `grades`

| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | |
| `slug` | TEXT NOT NULL UNIQUE | `gcse`, `igcse`, `a-levels`, `quran` |
| `name` | TEXT NOT NULL | e.g. "GCSE" |
| `kind` | TEXT NOT NULL | `'grade'` or `'track'` (Quran) |
| `tag` | TEXT NOT NULL | e.g. "Ages 14–16" |
| `description` | TEXT NOT NULL | Shown on the grade card |
| `sort_order` | INTEGER NOT NULL | Display order |
| `created_at` | TEXT | Defaults to current time |

Seeded with 4 rows: GCSE, IGCSE, A Levels (grades) and Quran (track).

### `subjects`

| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | |
| `grade_id` | INTEGER NOT NULL | Foreign key → `grades(id)`, `ON DELETE CASCADE` |
| `name` | TEXT NOT NULL | e.g. "Mathematics" — a subject, never a grade |
| `description` | TEXT NOT NULL | Shown on the subject card |
| `sort_order` | INTEGER NOT NULL | Display order within the grade |
| `created_at` | TEXT | Defaults to current time |

Seeded with 26 subjects (5 GCSE, 5 IGCSE, 4 A Levels, 4 AS-Levels, 4 11+, 4 Quran). Managed from the admin panel (Subjects tab) or by editing `server/seed.js` before the first run.

### `syllabus_items`

| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | |
| `subject_id` | INTEGER NOT NULL | Foreign key → `subjects(id)`, `ON DELETE CASCADE` |
| `title` | TEXT NOT NULL | e.g. "Number" |
| `detail` | TEXT NOT NULL | What the topic covers |
| `sort_order` | INTEGER NOT NULL | Display order |
| `created_at` | TEXT | Defaults to current time |

Seeded with 104 topics (4 per subject). Managed from the admin panel (Syllabus tab).

### `past_papers`

| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | |
| `subject_id` | INTEGER NOT NULL | Foreign key → `subjects(id)`, `ON DELETE CASCADE` |
| `title` | TEXT NOT NULL | e.g. "Mathematics Paper 1" |
| `board` | TEXT NOT NULL | e.g. "Cambridge", "Edexcel", "AQA" (Quran: "Academy") |
| `year` | INTEGER | e.g. 2024; `NULL` for Quran practice material |
| `session` | TEXT NOT NULL | e.g. "May/June", "Oct/Nov" (Quran: "Practice") |
| `kind` | TEXT NOT NULL | `'past_paper'` or `'practice'` (Quran only) |
| `file_url` | TEXT NOT NULL | `/uploads/...` path, or `''` when no file yet |
| `external_url` | TEXT NOT NULL | Link to a paper hosted elsewhere, or `''` |
| `sort_order` | INTEGER NOT NULL | Display order |
| `created_at` | TEXT | Defaults to current time |

Seeded with 78 items (3 per subject). **Quran items are practice material, not exam past papers** — never invent fake Quran exam papers. When both `file_url` and `external_url` are empty, the public site shows "Available soon — ask us" instead of a broken link. Managed from the admin panel (Past Papers tab).

### `uploads`

| Column | Type | Notes |
|---|---|---|
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | |
| `filename` | TEXT NOT NULL | Sanitised name stored on disk under `uploads/` |
| `original_name` | TEXT NOT NULL | What the admin's file was called |
| `mime_type` | TEXT NOT NULL | e.g. `application/pdf` |
| `size_bytes` | INTEGER NOT NULL | File size in bytes |
| `url` | TEXT NOT NULL | e.g. `/uploads/1234-abc-paper.pdf` |
| `created_at` | TEXT | Defaults to current time |

Written by `POST /api/admin/upload`. **The file itself is NOT in the database** — only this metadata row is. The file lives in `uploads/` (gitignored). Deleting an upload deletes both the row and the file.

## How to look at the data

From the project folder (server stopped, or it is fine while running — SQLite allows reads):

```bash
# List contact messages
node -e "
const db = require('./server/db');
console.log(db.prepare('SELECT id, name, email, subject, created_at FROM contacts ORDER BY id DESC').all());
db.close();
"

# Count testimonials
node -e "
const db = require('./server/db');
console.log(db.prepare('SELECT COUNT(*) AS n FROM testimonials').get());
db.close();
"

# List grades with their subject counts
node -e "
const db = require('./server/db');
console.log(db.prepare('SELECT g.name, g.kind, COUNT(s.id) AS subjects FROM grades g LEFT JOIN subjects s ON s.grade_id = g.id GROUP BY g.id ORDER BY g.sort_order').all());
db.close();
"
```

Or, if `sqlite3` is installed on your machine:

```bash
sqlite3 data/academy.db "SELECT * FROM contacts;"
```

## Changing the schema

1. Edit `server/schema.sql` (keep `IF NOT EXISTS`).
2. If existing databases need the new column/table, add a migration step in `server/db.js` (e.g. `ALTER TABLE …` guarded by a check) — do not just delete the file in production.
3. Update the seed data in `server/seed.js` if it is affected.
4. **Update this file (`docs/DATABASE.md`) in the same change** — see `AGENTS.md`.
5. Test locally: delete `data/academy.db`, run `npm start`, check `/api/health`, `/api/testimonials` and `/api/grades`, submit the contact form once.

To reset the database completely during development:

```bash
rm -f data/academy.db*
npm start   # recreates + reseeds automatically
```

## Migrating to a dedicated database later

When the academy outgrows SQLite (for example: a hosted deployment with multiple servers, or many simultaneous form submissions), the usual next step is **PostgreSQL** (or MySQL). The migration path is deliberately small:

1. **Keep the API the same.** `GET /api/testimonials` and `POST /api/contact` must keep the same URLs and JSON shapes, so the frontend does not change.
2. **Replace only the data layer.** `server/db.js` becomes a connection to Postgres (e.g. with the `pg` package), and `server/schema.sql` is translated to Postgres SQL (mostly: `AUTOINCREMENT` → `GENERATED ALWAYS AS IDENTITY`, `datetime('now')` → `now()`).
3. **Move the queries.** The prepared statements (testimonials `SELECT` in `server/index.js`, contact `INSERT` in `server/routes/contact.js`, grades queries in `server/routes/grades.js`, admin CRUD in `server/routes/admin.js`) become parameterised Postgres queries (`$1, $2…` placeholders).
4. **Set the connection string via env var** (e.g. `DATABASE_URL`) — never hard-code it. Add it to `.env.example` and `docs/DEPLOYMENT.md` in the same change.
5. **Migrate the data** by exporting the SQLite rows and importing them into Postgres (e.g. via a small one-off Node script) — do this once, verify row counts match, then switch over.
6. **Update this file and `README.md`** to describe the new database.

Until then, do not add Postgres/MySQL "just in case" — SQLite is the right choice for this stage, and the code is organised so the swap is contained in `server/db.js` + the two queries.
