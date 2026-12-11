// Database layer — SQLite via better-sqlite3.
// The database file is created automatically on first run.
// File: data/academy.db (gitignored — see docs/DATABASE.md).
// No database server is needed. A dedicated database (Postgres/MySQL)
// can replace this later; see docs/DATABASE.md "Migrating later".

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'academy.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Run schema.sql (safe to re-run: all statements use IF NOT EXISTS).
const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
db.exec(schema);

// Seed dummy data if the tables are empty.
// Seeding is idempotent — seed() only inserts when a table is empty,
// so calling it on every start also fills new tables in an existing
// database (e.g. grades added after the first run).
// eslint-disable-next-line global-require
require('./seed').seed(db);

module.exports = db;
