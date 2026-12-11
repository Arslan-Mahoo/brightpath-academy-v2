-- BrightPath Academy — SQLite schema.
-- Runs automatically on first start via server/db.js.
-- Keep this file as the single source of truth for the schema.
-- If you change it, update docs/DATABASE.md in the same change.
--
-- MODEL — read this before touching grades/subjects (see AGENTS.md):
-- GCSE, IGCSE and A Levels are GRADES, not subjects.
-- Quran is a separate learning TRACK (kind = 'track'), not a grade.
-- A grade/track HAS MANY subjects; a subject HAS MANY syllabus items
-- and HAS MANY past papers (or, for Quran, practice material).
-- Never store a grade name in the subjects table as if it were a subject.

CREATE TABLE IF NOT EXISTS testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  course TEXT NOT NULL,
  quote TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Grades and the Quran track. kind is 'grade' or 'track'.
CREATE TABLE IF NOT EXISTS grades (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'grade',
  tag TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Subjects belong to exactly one grade/track (grade_id).
CREATE TABLE IF NOT EXISTS subjects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  grade_id INTEGER NOT NULL REFERENCES grades(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Syllabus (curriculum) topics for one subject.
CREATE TABLE IF NOT EXISTS syllabus_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Past papers for exam subjects; practice/recitation material for Quran.
-- kind is 'past_paper' or 'practice'. file_url is a /uploads/... path
-- (or '' when no file has been uploaded yet); external_url is an
-- optional link to a paper hosted elsewhere. Either may be empty —
-- the frontend then shows "Available soon — ask us" (never a dead link).
CREATE TABLE IF NOT EXISTS past_papers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  board TEXT NOT NULL DEFAULT '',
  year INTEGER,
  session TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'past_paper',
  file_url TEXT NOT NULL DEFAULT '',
  external_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Files uploaded through the admin panel (see server/routes/admin.js).
-- filename is the sanitised name stored on disk under uploads/;
-- original_name is what the admin's file was called.
CREATE TABLE IF NOT EXISTS uploads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT '',
  size_bytes INTEGER NOT NULL DEFAULT 0,
  url TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
