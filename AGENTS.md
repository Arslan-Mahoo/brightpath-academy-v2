# AGENTS.md — Instructions for future coding agents

Read this file **before** changing anything in this project. It is the standing rulebook. If a user request conflicts with a rule here, follow the rule and tell the user what you did not do and why — do not silently break it.

## Project in one paragraph

BrightPath Academy v2 (dummy brand name) is a lightweight full-stack tutoring website: React 19 + Vite on the frontend, Express 4 + SQLite (`better-sqlite3`) on the backend. It is a SINGLE-PAGE APP with exactly 4 views — Home, Services, Reviews, Contact us — switched by React state, no router library (see rule 13). LIGHT MODE ONLY — no dark mode, no theme toggle. It has a Services catalogue (grades, not subjects — see rule 9) and a demo-grade admin panel at `/admin` (see rule 11). The owner is a beginner — keep every change small, obvious and documented.

> **History note:** v2 (December 2026) is a redesign of v0.3.0 (`~/workspace/online-academy`, scrolling sections), rebuilt because the user wanted the 4-view single-page structure. The backend was reused from v0.3.0 with AS-Levels and 11+ added; the frontend was rewritten. Do not copy v0.3.0 section components back in.

> **History note:** the frontend was vanilla HTML/CSS/JS until 7 December 2026, when the user explicitly approved React. That is the one exception to the old "no framework" rule — do not treat it as permission to add other frameworks.

## Hard rules

1. **Keep the stack.** JavaScript only, Node 20+, React 19 + Vite (frontend, in `client/`), Express 4, SQLite via `better-sqlite3`. Do **not** add another frontend framework (Vue/Next), a CSS framework, or a different database without the user's explicit approval.
2. **Keep the palette to 3 colours.** Pastel blue `#AEC6E8`, pastel peach `#FFD6B3`, pastel mint `#BFE3C6`, plus neutrals (white, `#F7F8FA`, dark slate `#1F2937`, muted `#5B6470`). No other accent colours. CSS variables live in `client/src/index.css`.
3. **Keep the site lightweight.** No heavy dependencies, no large images, no external fonts/CDN scripts. The ONLY external requests are the Unsplash photos listed in `client/src/images.js` (royalty-free, documented in README) — do not add other remote images, fonts or scripts. Every new dependency must be justified in the change summary and in `docs/ARCHITECTURE.md`.
4. **Keep the folder structure.** Do not move files or invent new top-level folders without updating `README.md` (folder map) and `docs/ARCHITECTURE.md` in the same change. File layout is defined in `README.md`.
5. **Keep the brand/logo/WhatsApp/social contract.**
   - Brand name lives in `client/src/config.js` (`name`). Do not hard-code the brand name in new components — import the config.
   - Logo is `client/public/logo.svg`. A future real logo replaces that file with the same filename; never make the header depend on a logo file existing.
   - WhatsApp number lives in `client/src/config.js` (`WHATSAPP_NUMBER`, empty = "coming soon"). Never hard-code a phone number in a component.
   - Social links live in `client/src/config.js` (`social`). `"#"` means placeholder.
6. **Do not commit the database or uploads.** `data/academy.db` and `*.db` are gitignored. Never commit a binary `.db` file. Uploaded files in `uploads/` are gitignored too — never commit them. Schema changes go in `server/schema.sql` (with `IF NOT EXISTS`) and are documented in `docs/DATABASE.md`.
7. **Validate on the server.** Any new form/API input gets server-side validation like `server/routes/contact.js` does — never trust the browser alone.
9. **Grades are NOT subjects.** GCSE, IGCSE, A Level, AS-Levels and 11+ are GRADES; Quran is a separate learning TRACK (kind = `'track'`), never a grade and never a subject. A grade/track HAS MANY subjects; a subject HAS MANY syllabus items and HAS MANY past papers (Quran subjects and 11+ have *practice material* instead — never invent fake exam papers). Do not list a grade as a subject, do not put a grade name in the `subjects` table. The catalogue lives on the Services view.
10. **Every button uses the shared hover transition.** All buttons and link-buttons use class `btn` (see the shared-transition block in `client/src/index.css`) and get the same 0.2s transition + hover lift/shadow/colour change. Do NOT add a one-off `:hover` style or a different transition to any button. The navbar has exactly 4 buttons (`btn btn-nav`, active one highlighted) — do not add a 5th nav button without the user's approval.
11. **Admin auth is demo-grade.** The admin panel (`/admin`, `server/routes/admin.js`) uses a single password from env `ADMIN_PASSWORD` (default `admin123` for local demo only) and an in-memory token (2 hours, `sessionStorage` only). It is NOT production auth: no per-user accounts, no rate limiting, no password hashing. `ADMIN_PASSWORD` MUST be changed before any real deployment — say so in any summary that mentions the admin panel. Uploads are gitignored and do NOT persist on Render free tier / ephemeral hosts.
12. **New tables/endpoints must be documented.** Any new table goes in `server/schema.sql` and `docs/DATABASE.md`; any new endpoint goes in `docs/ARCHITECTURE.md` (with its auth, if any) and in the README API table.
13. **Single-page app, 4 views, light mode only.** The navbar has exactly 4 buttons — Home, Services, Reviews, Contact us — and view switching is plain React state in `client/src/App.jsx`. Do NOT add a router library, a 5th view, or a dark mode / theme toggle without the user's explicit approval. Photos live only in `client/src/images.js` and go through `SmartImage` (pastel fallback on error) — never hard-code an image URL in a component, and never use a non-royalty-free image.

8. **Accessibility is not optional.** New UI needs semantic HTML, labels for inputs, alt text for images, visible focus styles, and `aria` attributes where the existing code uses them (carousel, nav toggle).

## Before finishing any change

1. Run the checks:
   ```bash
   npm install               # only if root package.json changed
   npm install --prefix client   # only if client/package.json changed
   npm run build             # the React build must succeed
   npm start
   curl http://localhost:3000/api/health
   curl http://localhost:3000/
   curl http://localhost:3000/api/grades
   ```
   The build must succeed, the page must load, `/api/health` must return `{"ok":true}`, `/api/grades` must return the 6 grades/tracks with nested subjects, and the contact form must still submit. Also click all 4 navbar buttons and confirm each view renders. Stop the server when done. If you changed React code, also check dev mode once: `npm run dev`, open http://localhost:5173, and confirm the page loads there too. If you changed the admin panel, test the login flow with curl (wrong password → 401, `admin123` → token) and one admin write, then delete the test data you created.
2. If you touched the database, verify the change with a real query (see `docs/DATABASE.md`), not by assuming it worked.
3. Check for external requests: the page must not load anything from a CDN or Google Fonts. The only remote images allowed are the Unsplash URLs in `client/src/images.js`. Search new HTML/CSS/JS for `http://` / `https://` links that are not the Unsplash URLs in `images.js` or the placeholder social/WhatsApp links in `config.js`.

## DOCUMENTATION RULE (mandatory)

**Every code change must update the relevant Markdown file(s) in the same change. Any future coding agent working on this project MUST update all relevant .MD files (README, ARCHITECTURE, DATABASE, DEPLOYMENT, CONTRIBUTING, AGENTS.md) in the same change as its code change, keep docs truthful and beginner-friendly, never invent features, and follow the rules in AGENTS.md.**

- Changed behaviour or setup → update `README.md`.
- Changed file/folder structure or how parts connect → update `docs/ARCHITECTURE.md`.
- Changed the database/schema/seed data → update `docs/DATABASE.md`.
- Changed deployment, env vars or hosting steps → update `docs/DEPLOYMENT.md`.
- Changed the workflow for contributors → update `docs/CONTRIBUTING.md`.
- Changed a standing rule in this file → update this file and say so in your summary.

Rules for the docs themselves:

- **Keep docs truthful.** Never invent features, endpoints, env vars or deployment steps that do not exist in the code. If you are unsure, check the code or write "not verified".
- **Keep docs beginner-friendly.** Short sentences, exact commands, exact file paths. A beginner should be able to follow them without guessing.
- **Keep docs in sync.** If a doc lists a file, endpoint or command, it must match the code after your change. Delete stale lines instead of leaving them.
- **Do not document secrets.** Never write a real phone number, password or API key into any doc or example — use placeholders such as `923001234567`.

## How to work here

- Small, reviewable changes. One concern per change.
- Prefer editing the existing file over creating a new one.
- Do not push to GitHub, do not create repos, do not deploy — unless the user explicitly asks for that step in the same request.
- When you finish, summarise: what changed, which files, which docs were updated, and the exact commands you ran to verify.
