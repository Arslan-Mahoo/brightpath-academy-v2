# Contributing

A beginner-friendly workflow for changing this project. If you are new here, start with `README.md`, then `AGENTS.md` (the rules), then `docs/ARCHITECTURE.md`.

## Before you start

- Node.js 20+ installed (`node --version`).
- The project runs locally (`npm install && npm install --prefix client && npm run build && npm start`, open http://localhost:3000).

## Workflow

1. **Pick one small change.** One concern per change (e.g. "add a subject", not "redesign the site and add payments").
2. **Check the rules** in `AGENTS.md` first — especially the 3-colour palette, the React + Vite stack, and the documentation rule.
3. **Make the change.** Prefer editing the existing file over creating a new one. Keep functions short and name things plainly.
4. **Update the docs in the same change.** See the Documentation Rule in `AGENTS.md` — every code change updates the relevant `.md` file(s). Never leave docs describing code that no longer exists.
5. **Test locally** (see below) and fix what fails before calling the change done.
6. **Summarise** what you changed, which files and docs, and the exact commands you ran to verify.

## Testing locally

```bash
npm run build
npm start
curl http://localhost:3000/api/health
# {"ok":true,"service":"brightpath-academy"}

curl http://localhost:3000/api/testimonials
# should list 6 testimonials

curl http://localhost:3000/api/grades
# should list 6 grades/tracks with nested subjects

# Admin login check (wrong password -> 401, admin123 -> token):
curl -X POST http://localhost:3000/api/admin/login -H "Content-Type: application/json" -d '{"password":"admin123"}'
# {"ok":true,"token":"..."}

# Submit a test contact message (replace the values if you like):
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","subject":"GCSE","message":"Testing the form."}'
# {"ok":true,"id":1}
```

Then open http://localhost:3000 in a browser and check:

- The page loads with no errors (open DevTools → Console).
- The Reviews view shows the dummy reviews grid with photos and stars.
- The contact form shows the success message without reloading.
- The Services view shows 6 service cards; expanding one shows its subjects with Syllabus and Past Papers.
- All 4 navbar buttons (Home, Services, Reviews, Contact us) switch views, and the active one is highlighted.
- On a narrow window (or phone width in DevTools), the nav buttons wrap and nothing overflows horizontally.
- The nav buttons look like pill buttons and every button has the same hover transition (lift + shadow).
- The site is light mode only — there is no dark mode or theme toggle.

Stop the server with `Ctrl+C` when done.

## Style notes

- **Frontend:** React 19 + Vite. Views in `client/src/views/`, shared components in `client/src/components/`. Mobile-first CSS (`client/src/index.css`). System fonts only. The only external requests are the Unsplash photos in `client/src/images.js`.
- **Frontend dev:** `npm run dev` runs Express on :3000 and Vite on :5173 (open the 5173 address). Vite proxies `/api` to Express.
- **Backend:** Express routes are small and do one thing. Validate all user input on the server (`server/routes/contact.js` is the example to copy).
- **Database:** schema lives in `server/schema.sql`; seed data in `server/seed.js`. Never commit `data/academy.db`.
- **Colours:** blue `#AEC6E8`, peach `#FFD6B3`, mint `#BFE3C6` + neutrals only.
- **Grades are not subjects:** GCSE/IGCSE/A Level/AS-Levels/11+ are grades, Quran is a track — see AGENTS.md rules 9–13 before touching the catalogue or the admin panel.
- **Views:** exactly 4 navbar views, state-based switching in `client/src/App.jsx` — no router, no 5th view, light mode only.
- **Buttons:** every button uses the shared `.btn` transition in `client/src/index.css` — no one-off hover styles.
- **Admin:** never commit `.env` or a real `ADMIN_PASSWORD`; the demo password is `admin123` only. Uploads go in `uploads/` (gitignored).
- **Writing:** short sentences, exact file paths and commands in docs and commit messages.

## What not to do

- Do not push to GitHub, create repos or deploy unless the user explicitly asks for that step.
- Do not add a framework, bundler, heavy dependency or new accent colour without user approval. (React + Vite are the approved frontend stack — see `AGENTS.md`.)
- Do not write real phone numbers, passwords or API keys into code, docs or examples — use placeholders.
- Do not invent features in docs. If it is not in the code, do not write that it exists.
