// Admin API — /api/admin/*
// Lets an admin upload content and documents to the website:
// subjects, syllabus items, past papers, and uploaded files.
// Everything here is protected by a demo-grade password login
// (see the ADMIN AUTH note below). All admin input is validated
// server-side — never trust the browser alone.
//
// ADMIN AUTH — DEMO-GRADE, read this before deploying:
// - The password comes from env ADMIN_PASSWORD, default "admin123"
//   for local demo ONLY. Change it before ANY real deployment
//   (see README + docs/DEPLOYMENT.md). Never commit a real password.
// - Login returns a random token kept in server memory only (a Map
//   with a 2-hour expiry). The token is NOT a JWT and is NOT stored
//   in the database; restarting the server logs everyone out.
// - The browser stores the token in sessionStorage only (never
//   localStorage), and sends it as `Authorization: Bearer <token>`.
// - This is NOT production auth: no per-user accounts, no rate
//   limiting, no password hashing. For a real launch, replace it
//   with proper accounts (see docs/ARCHITECTURE.md).

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');
// Tokens live in memory only: token -> expiry timestamp (ms).
const TOKENS = new Map();
const TOKEN_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

function adminPassword() {
  return process.env.ADMIN_PASSWORD || 'admin123';
}

function issueToken() {
  const token = crypto.randomBytes(32).toString('hex');
  TOKENS.set(token, Date.now() + TOKEN_TTL_MS);
  return token;
}

// Auth middleware: checks `Authorization: Bearer <token>`.
function requireAdmin(req, res, next) {
  const header = String(req.headers.authorization || '');
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const expiry = token ? TOKENS.get(token) : undefined;
  if (!expiry || expiry < Date.now()) {
    if (token) TOKENS.delete(token);
    return res.status(401).json({ ok: false, error: 'Not signed in. Please log in again.' });
  }
  return next();
}

// --- Validation helpers (small, plain, server-side) ---
function reqString(value, field, max = 200) {
  const s = String(value ?? '').trim();
  if (!s) throw new Error(`${field} is required.`);
  if (s.length > max) throw new Error(`${field} is too long.`);
  return s;
}
function optString(value, max = 500) {
  const s = String(value ?? '').trim();
  if (s.length > max) throw new Error('A field is too long.');
  return s;
}
function reqId(value, field) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new Error(`${field} must be a valid id.`);
  return n;
}
function optYear(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1900 || n > 2100) throw new Error('Year must be between 1900 and 2100.');
  return n;
}
function isHttpUrl(value) {
  return /^https?:\/\/[^\s]+$/i.test(value);
}

// --- File upload (multer) ---
// Files are stored in uploads/ (gitignored, never committed).
// Allowed types only: PDF, Word documents, images. Max 10 MB.
// Filenames are sanitised and made unique, so an uploaded filename
// can never overwrite another file or escape the uploads folder.
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
const ALLOWED_EXT = new Set(['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg', '.webp', '.gif']);
const ALLOWED_MIME = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png', 'image/jpeg', 'image/webp', 'image/gif',
]);
const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) => {
    // Keep only safe characters from the original name, then prefix
    // with a timestamp + random part so names never collide.
    const ext = path.extname(file.originalname || '').toLowerCase();
    const base = path.basename(file.originalname || 'file', ext).replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 60) || 'file';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${base}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ALLOWED_EXT.has(ext) && ALLOWED_MIME.has(file.mimetype)) return cb(null, true);
    return cb(new Error('Only PDF, Word (.doc/.docx) and image files are allowed.'));
  },
});

function createAdminRouter(db) {
  const router = express.Router();

  // --- Login (public) ---
  router.post('/login', (req, res) => {
    const password = String(req.body?.password || '');
    if (!password || password !== adminPassword()) {
      return res.status(401).json({ ok: false, error: 'Wrong password.' });
    }
    return res.json({ ok: true, token: issueToken() });
  });

  // Everything below needs a valid admin token.
  router.use(requireAdmin);

  // --- Grades (read-only here, for the admin dropdowns) ---
  router.get('/grades', (req, res) => {
    try {
      const grades = db.prepare('SELECT id, slug, name, kind, tag FROM grades ORDER BY sort_order, id').all();
      const subjects = db.prepare('SELECT id, grade_id, name FROM subjects ORDER BY sort_order, id').all();
      res.json({ ok: true, grades, subjects });
    } catch (err) {
      res.status(500).json({ ok: false, error: 'Could not load grades.' });
    }
  });

  // --- Subjects: create / update / delete ---
  router.post('/subjects', (req, res) => {
    try {
      const gradeId = reqId(req.body?.grade_id, 'Grade');
      const name = reqString(req.body?.name, 'Subject name', 100);
      const description = optString(req.body?.description, 500);
      const grade = db.prepare('SELECT id FROM grades WHERE id = ?').get(gradeId);
      if (!grade) return res.status(400).json({ ok: false, error: 'That grade does not exist.' });
      const info = db.prepare('INSERT INTO subjects (grade_id, name, description, sort_order) VALUES (?, ?, ?, (SELECT COALESCE(MAX(sort_order), -1) + 1 FROM subjects WHERE grade_id = ?))').run(gradeId, name, description, gradeId);
      return res.status(201).json({ ok: true, id: info.lastInsertRowid });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Could not save the subject.' });
    }
  });
  router.put('/subjects/:id', (req, res) => {
    try {
      const id = reqId(req.params.id, 'Subject');
      const name = reqString(req.body?.name, 'Subject name', 100);
      const description = optString(req.body?.description, 500);
      const info = db.prepare('UPDATE subjects SET name = ?, description = ? WHERE id = ?').run(name, description, id);
      if (info.changes === 0) return res.status(404).json({ ok: false, error: 'Subject not found.' });
      return res.json({ ok: true });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Could not update the subject.' });
    }
  });
  router.delete('/subjects/:id', (req, res) => {
    try {
      const id = reqId(req.params.id, 'Subject');
      // Syllabus items and past papers of this subject are deleted too
      // by the ON DELETE CASCADE foreign keys in schema.sql.
      const info = db.prepare('DELETE FROM subjects WHERE id = ?').run(id);
      if (info.changes === 0) return res.status(404).json({ ok: false, error: 'Subject not found.' });
      return res.json({ ok: true });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Could not delete the subject.' });
    }
  });

  // --- Syllabus items: create / update / delete ---
  router.post('/syllabus', (req, res) => {
    try {
      const subjectId = reqId(req.body?.subject_id, 'Subject');
      const title = reqString(req.body?.title, 'Syllabus topic', 200);
      const detail = optString(req.body?.detail, 1000);
      if (!db.prepare('SELECT id FROM subjects WHERE id = ?').get(subjectId)) {
        return res.status(400).json({ ok: false, error: 'That subject does not exist.' });
      }
      const info = db.prepare('INSERT INTO syllabus_items (subject_id, title, detail, sort_order) VALUES (?, ?, ?, (SELECT COALESCE(MAX(sort_order), -1) + 1 FROM syllabus_items WHERE subject_id = ?))').run(subjectId, title, detail, subjectId);
      return res.status(201).json({ ok: true, id: info.lastInsertRowid });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Could not save the syllabus topic.' });
    }
  });
  router.put('/syllabus/:id', (req, res) => {
    try {
      const id = reqId(req.params.id, 'Syllabus topic');
      const title = reqString(req.body?.title, 'Syllabus topic', 200);
      const detail = optString(req.body?.detail, 1000);
      const info = db.prepare('UPDATE syllabus_items SET title = ?, detail = ? WHERE id = ?').run(title, detail, id);
      if (info.changes === 0) return res.status(404).json({ ok: false, error: 'Syllabus topic not found.' });
      return res.json({ ok: true });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Could not update the syllabus topic.' });
    }
  });
  router.delete('/syllabus/:id', (req, res) => {
    try {
      const id = reqId(req.params.id, 'Syllabus topic');
      const info = db.prepare('DELETE FROM syllabus_items WHERE id = ?').run(id);
      if (info.changes === 0) return res.status(404).json({ ok: false, error: 'Syllabus topic not found.' });
      return res.json({ ok: true });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Could not delete the syllabus topic.' });
    }
  });

  // --- Past papers: create / update / delete ---
  // A paper is linked to a file either by file_url (a /uploads/... path
  // from the Documents tab) or by external_url (a link elsewhere).
  // Both may be empty — then the public site shows "Available soon".
  function validatePaper(body) {
    const subjectId = reqId(body?.subject_id, 'Subject');
    const title = reqString(body?.title, 'Past paper title', 200);
    const board = optString(body?.board, 100);
    const year = optYear(body?.year);
    const session = optString(body?.session, 50);
    const kind = String(body?.kind || 'past_paper');
    if (kind !== 'past_paper' && kind !== 'practice') throw new Error('Kind must be "past_paper" or "practice".');
    const fileUrl = optString(body?.file_url, 500);
    const externalUrl = optString(body?.external_url, 500);
    if (fileUrl && !fileUrl.startsWith('/uploads/')) throw new Error('File URL must be an uploaded file (/uploads/...).');
    if (externalUrl && !isHttpUrl(externalUrl)) throw new Error('External URL must start with http:// or https://.');
    return { subjectId, title, board, year, session, kind, fileUrl, externalUrl };
  }
  router.post('/past-papers', (req, res) => {
    try {
      const p = validatePaper(req.body);
      if (!db.prepare('SELECT id FROM subjects WHERE id = ?').get(p.subjectId)) {
        return res.status(400).json({ ok: false, error: 'That subject does not exist.' });
      }
      const info = db.prepare('INSERT INTO past_papers (subject_id, title, board, year, session, kind, file_url, external_url, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(sort_order), -1) + 1 FROM past_papers WHERE subject_id = ?))').run(p.subjectId, p.title, p.board, p.year, p.session, p.kind, p.fileUrl, p.externalUrl, p.subjectId);
      return res.status(201).json({ ok: true, id: info.lastInsertRowid });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Could not save the past paper.' });
    }
  });
  router.put('/past-papers/:id', (req, res) => {
    try {
      const id = reqId(req.params.id, 'Past paper');
      const p = validatePaper(req.body);
      const info = db.prepare('UPDATE past_papers SET subject_id = ?, title = ?, board = ?, year = ?, session = ?, kind = ?, file_url = ?, external_url = ? WHERE id = ?').run(p.subjectId, p.title, p.board, p.year, p.session, p.kind, p.fileUrl, p.externalUrl, id);
      if (info.changes === 0) return res.status(404).json({ ok: false, error: 'Past paper not found.' });
      return res.json({ ok: true });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Could not update the past paper.' });
    }
  });
  router.delete('/past-papers/:id', (req, res) => {
    try {
      const id = reqId(req.params.id, 'Past paper');
      const info = db.prepare('DELETE FROM past_papers WHERE id = ?').run(id);
      if (info.changes === 0) return res.status(404).json({ ok: false, error: 'Past paper not found.' });
      return res.json({ ok: true });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Could not delete the past paper.' });
    }
  });

  // --- Uploads: list / upload a file / delete ---
  router.get('/uploads', (req, res) => {
    try {
      const rows = db.prepare('SELECT id, filename, original_name, mime_type, size_bytes, url, created_at FROM uploads ORDER BY id DESC').all();
      res.json({ ok: true, uploads: rows });
    } catch (err) {
      res.status(500).json({ ok: false, error: 'Could not list uploads.' });
    }
  });
  router.post('/upload', (req, res) => {
    // multer runs here: a bad file type / oversize file arrives as `err`.
    upload.single('file')(req, res, (err) => {
      if (err) return res.status(400).json({ ok: false, error: err.message || 'Upload failed.' });
      if (!req.file) return res.status(400).json({ ok: false, error: 'Choose a file to upload.' });
      try {
        const url = `/uploads/${req.file.filename}`;
        const info = db.prepare('INSERT INTO uploads (filename, original_name, mime_type, size_bytes, url) VALUES (?, ?, ?, ?, ?)').run(req.file.filename, req.file.originalname, req.file.mimetype, req.file.size, url);
        return res.status(201).json({ ok: true, id: info.lastInsertRowid, url, original_name: req.file.originalname });
      } catch (dbErr) {
        // Keep disk and DB in sync: remove the file if the row failed.
        fs.unlink(req.file.path, () => {});
        return res.status(500).json({ ok: false, error: 'Could not save the upload.' });
      }
    });
  });
  router.delete('/uploads/:id', (req, res) => {
    try {
      const id = reqId(req.params.id, 'Upload');
      const row = db.prepare('SELECT filename FROM uploads WHERE id = ?').get(id);
      if (!row) return res.status(404).json({ ok: false, error: 'Upload not found.' });
      db.prepare('DELETE FROM uploads WHERE id = ?').run(id);
      // Delete the file too — but only inside uploads/ (filename is
      // sanitised on upload, and we join it to UPLOADS_DIR here).
      const filePath = path.join(UPLOADS_DIR, path.basename(row.filename));
      fs.unlink(filePath, () => {});
      return res.json({ ok: true });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Could not delete the upload.' });
    }
  });

  return router;
}

module.exports = { createAdminRouter, UPLOADS_DIR };
