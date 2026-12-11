// BrightPath Academy — server entry point.
// Express serves the built React frontend (client/dist) and a small JSON API.
// Frontend is React 19 + Vite (see client/); run `npm run build` first so
// client/dist exists. In dev, run the Vite server instead (see README).
// Run: npm start   (then open http://localhost:3000)

const fs = require('fs');
const path = require('path');
const express = require('express');

const db = require('./db');
const createContactRouter = require('./routes/contact');
const { createGradesRouter } = require('./routes/grades');
const { createAdminRouter, UPLOADS_DIR } = require('./routes/admin');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const DIST_DIR = path.join(__dirname, '..', 'client', 'dist');

app.use(express.json({ limit: '64kb' }));
app.use(express.urlencoded({ extended: false }));

// Health check — used by deployment checks and by agents after changes.
app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'brightpath-academy' });
});

// Testimonials come from the seeded SQLite table.
app.get('/api/testimonials', (req, res) => {
  try {
    const rows = db.prepare('SELECT id, name, country, course, quote FROM testimonials ORDER BY id').all();
    res.json({ ok: true, testimonials: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Could not load testimonials.' });
  }
});

// Contact form.
app.use('/api/contact', createContactRouter(db));

// Grades & subjects (public): grades -> subjects -> syllabus + past papers.
app.use('/api/grades', createGradesRouter(db));

// Admin panel (password login, see server/routes/admin.js).
// Uploaded files are served at /uploads/<filename> — see below.
app.use('/api/admin', createAdminRouter(db));
app.use('/uploads', express.static(UPLOADS_DIR));
// A missing upload must be a 404, NOT the SPA fallback below —
// otherwise a deleted file would still "load" as index.html.
app.use('/uploads', (req, res) => {
  res.status(404).json({ ok: false, error: 'File not found.' });
});

// Built React frontend — client/dist is created by `npm run build`.
// In production this serves the app; unknown (non-API) paths fall back
// to index.html so the single-page app can handle its own routes.
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
} else {
  // Helpful error in dev if the frontend has not been built yet.
  app.get('/', (req, res) => {
    res
      .status(503)
      .send('Frontend not built yet. Run "npm run build" first (see README.md).');
  });
}

app.listen(PORT, () => {
  // Single startup line only — keep console output quiet.
  // eslint-disable-next-line no-console
  console.log(`BrightPath Academy running at http://localhost:${PORT}`);
});
