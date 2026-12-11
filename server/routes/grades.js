// Public grades API — GET /api/grades
// Returns grades/tracks with their nested subjects, each subject with
// its syllabus items and past papers (or practice material for Quran).
// MODEL: GCSE, IGCSE, A Levels are GRADES; Quran is a TRACK.
// A grade/track HAS MANY subjects — never the other way round.
// This is a read-only public route (no auth needed).

const express = require('express');

function getGradesNested(db) {
  const grades = db
    .prepare('SELECT id, slug, name, kind, tag, description FROM grades ORDER BY sort_order, id')
    .all();
  const subjects = db
    .prepare('SELECT id, grade_id, name, description FROM subjects ORDER BY sort_order, id')
    .all();
  const syllabus = db
    .prepare('SELECT id, subject_id, title, detail FROM syllabus_items ORDER BY sort_order, id')
    .all();
  const papers = db
    .prepare(
      'SELECT id, subject_id, title, board, year, session, kind, file_url, external_url FROM past_papers ORDER BY sort_order, id'
    )
    .all();

  const syllabusBySubject = new Map();
  syllabus.forEach((item) => {
    if (!syllabusBySubject.has(item.subject_id)) syllabusBySubject.set(item.subject_id, []);
    syllabusBySubject.get(item.subject_id).push(item);
  });
  const papersBySubject = new Map();
  papers.forEach((p) => {
    if (!papersBySubject.has(p.subject_id)) papersBySubject.set(p.subject_id, []);
    papersBySubject.get(p.subject_id).push(p);
  });
  const subjectsByGrade = new Map();
  subjects.forEach((s) => {
    if (!subjectsByGrade.has(s.grade_id)) subjectsByGrade.set(s.grade_id, []);
    subjectsByGrade.get(s.grade_id).push({
      ...s,
      syllabus: syllabusBySubject.get(s.id) || [],
      past_papers: papersBySubject.get(s.id) || [],
    });
  });
  return grades.map((g) => ({ ...g, subjects: subjectsByGrade.get(g.id) || [] }));
}

function createGradesRouter(db) {
  const router = express.Router();
  router.get('/', (req, res) => {
    try {
      res.json({ ok: true, grades: getGradesNested(db) });
    } catch (err) {
      res.status(500).json({ ok: false, error: 'Could not load grades.' });
    }
  });
  return router;
}

module.exports = { createGradesRouter, getGradesNested };
