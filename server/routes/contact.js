// Contact form API — POST /api/contact
// Validates name / email / message, saves the message to the
// SQLite `contacts` table, and returns JSON. No email is sent yet;
// that is a future step (see docs/ARCHITECTURE.md).

const express = require('express');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createContactRouter(db) {
  const insert = db.prepare(
    'INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)'
  );

  router.post('/', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const subject = String(req.body?.subject || '').trim();
    const message = String(req.body?.message || '').trim();

    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: 'Name, email and message are required.' });
    }
    if (name.length > 100 || email.length > 200 || message.length > 2000) {
      return res.status(400).json({ ok: false, error: 'One of the fields is too long.' });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
    }

    try {
      const info = insert.run(name, email, subject, message);
      return res.status(201).json({ ok: true, id: info.lastInsertRowid });
    } catch (err) {
      return res.status(500).json({ ok: false, error: 'Could not save your message. Please try again.' });
    }
  });

  return router;
}

module.exports = createContactRouter;
