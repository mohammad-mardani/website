'use strict';
/**
 * SQLite persistence layer (better-sqlite3, synchronous, zero-latency reads).
 * Schema is created idempotently on boot; see docs/01-architecture-plan.md §5–6.
 */
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const config = require('./config');

fs.mkdirSync(path.dirname(config.dbFile), { recursive: true });
fs.mkdirSync(config.uploadsDir, { recursive: true });
fs.mkdirSync(config.outboxDir, { recursive: true });

const db = new Database(config.dbFile);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name          TEXT,
  role          TEXT NOT NULL DEFAULT 'admin',
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  csrf       TEXT NOT NULL,
  ip         TEXT,
  ua         TEXT,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS categories (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  slug           TEXT UNIQUE NOT NULL,
  name_en        TEXT NOT NULL,
  name_fa        TEXT NOT NULL,
  description_en TEXT,
  description_fa TEXT,
  sort           INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS tags (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  slug    TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_fa TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS posts (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  translation_key  TEXT NOT NULL,
  lang             TEXT NOT NULL CHECK (lang IN ('en','fa')),
  slug             TEXT NOT NULL,
  title            TEXT NOT NULL,
  subtitle         TEXT,
  excerpt          TEXT,
  body_md          TEXT NOT NULL DEFAULT '',
  cover_image      TEXT,
  cover_alt        TEXT,
  category_id      INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  status           TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','scheduled','published')),
  published_at     TEXT,
  created_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT NOT NULL DEFAULT (datetime('now')),
  reading_time     INTEGER NOT NULL DEFAULT 1,
  seo_title        TEXT,
  seo_description  TEXT,
  featured         INTEGER NOT NULL DEFAULT 0,
  notify_subscribers INTEGER NOT NULL DEFAULT 0,
  newsletter_sent_at TEXT,
  views            INTEGER NOT NULL DEFAULT 0,
  author_id        INTEGER REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (lang, slug)
);
CREATE INDEX IF NOT EXISTS idx_posts_lang_status ON posts(lang, status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_tkey ON posts(translation_key);

CREATE TABLE IF NOT EXISTS post_tags (
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  tag_id  INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

CREATE TABLE IF NOT EXISTS subscribers (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  email          TEXT NOT NULL,
  email_norm     TEXT UNIQUE NOT NULL,
  first_name     TEXT,
  lang           TEXT NOT NULL DEFAULT 'en',
  interests      TEXT,
  status         TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','unsubscribed','bounced')),
  token          TEXT UNIQUE NOT NULL,
  source         TEXT,
  ip             TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  confirmed_at   TEXT,
  unsubscribed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_sub_status ON subscribers(status, lang);

CREATE TABLE IF NOT EXISTS email_queue (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  to_email      TEXT NOT NULL,
  subject       TEXT NOT NULL,
  html          TEXT NOT NULL,
  text          TEXT,
  kind          TEXT NOT NULL DEFAULT 'transactional',
  status        TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sending','sent','failed')),
  attempts      INTEGER NOT NULL DEFAULT 0,
  max_attempts  INTEGER NOT NULL DEFAULT 5,
  last_error    TEXT,
  provider      TEXT,
  provider_id   TEXT,
  scheduled_at  TEXT NOT NULL DEFAULT (datetime('now')),
  sent_at       TEXT,
  subscriber_id INTEGER REFERENCES subscribers(id) ON DELETE SET NULL,
  post_id       INTEGER REFERENCES posts(id) ON DELETE SET NULL,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_queue_status ON email_queue(status, scheduled_at);

CREATE TABLE IF NOT EXISTS newsletter_sends (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id    INTEGER REFERENCES posts(id) ON DELETE SET NULL,
  lang       TEXT NOT NULL,
  subject    TEXT NOT NULL,
  recipients INTEGER NOT NULL DEFAULT 0,
  status     TEXT NOT NULL DEFAULT 'queued',
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  subject    TEXT,
  message    TEXT NOT NULL,
  lang       TEXT,
  status     TEXT NOT NULL DEFAULT 'new',
  ip         TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS media (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  filename   TEXT UNIQUE NOT NULL,
  url        TEXT NOT NULL,
  mime       TEXT,
  size       INTEGER,
  alt_en     TEXT,
  alt_fa     TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* Dashboard edits of the editorial sections that change most often. The files
   in content/ remain the baseline; rows here overlay a single section. */
CREATE TABLE IF NOT EXISTS content_overrides (
  lang       TEXT PRIMARY KEY,
  data       TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT
);

CREATE TABLE IF NOT EXISTS events (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  type       TEXT NOT NULL,
  path       TEXT,
  lang       TEXT,
  meta       TEXT,
  ip         TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(type, created_at);
`);

/* One-time normalisation of timestamps written by earlier builds: keep
   'YYYY-MM-DD HH:MM:SS' (SQLite's own format) so date comparisons stay correct. */
db.exec(`
UPDATE posts SET published_at = replace(replace(published_at,'T',' '),'Z','')
 WHERE published_at LIKE '%T%' OR published_at LIKE '%Z';
UPDATE posts SET updated_at = replace(replace(updated_at,'T',' '),'Z','')
 WHERE updated_at LIKE '%T%' OR updated_at LIKE '%Z';
`);

/* ------------------------------------------------------------------ helpers */

const nowIso = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

function getSetting(key, fallback = null) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : fallback;
}
function setSetting(key, value) {
  db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  ).run(key, String(value));
}

function logEvent(type, { path = null, lang = null, meta = null, ip = null } = {}) {
  try {
    db.prepare('INSERT INTO events (type, path, lang, meta, ip) VALUES (?,?,?,?,?)').run(
      type,
      path,
      lang,
      meta ? JSON.stringify(meta) : null,
      ip
    );
  } catch {
    /* analytics must never break a request */
  }
}

/** Published posts only: status=published, or scheduled whose time has arrived. */
const PUBLISHED_SQL = `status = 'published' AND published_at IS NOT NULL AND published_at <= datetime('now')`;

module.exports = { db, nowIso, getSetting, setSetting, logEvent, PUBLISHED_SQL };
