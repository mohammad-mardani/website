'use strict';
/**
 * Editorial content with a database overlay.
 * ---------------------------------------------------------------------------
 * The files in `content/` stay the source of truth and the git-tracked baseline.
 * When the dashboard saves a section, only that section is written to
 * `content_overrides` and merged on top of the file at read time — so clearing
 * an override (or losing the database) always falls back to the file, never to
 * an empty page.
 *
 * Merge rules: plain objects merge key by key; arrays and scalars replace the
 * file value wholesale (a stats list or a timeline is edited as one unit).
 */
const { db } = require('./db');

const FILES = {
  en: require('../content/en'),
  fa: require('../content/fa'),
};

const cache = new Map();

const isPlainObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function merge(base, patch) {
  if (patch === undefined) return base;
  if (!isPlainObject(base) || !isPlainObject(patch)) return patch;
  const out = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    out[key] = isPlainObject(value) && isPlainObject(base[key]) ? merge(base[key], value) : value;
  }
  return out;
}

function readOverlay(lang) {
  const row = db.prepare('SELECT data FROM content_overrides WHERE lang = ?').get(lang);
  if (!row) return {};
  try {
    const parsed = JSON.parse(row.data);
    return isPlainObject(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/** Fully merged content for a language (file ⊕ overlay). Cached per process. */
function get(lang) {
  const key = lang === 'fa' ? 'fa' : 'en';
  if (cache.has(key)) return cache.get(key);
  const merged = merge(FILES[key], readOverlay(key));
  cache.set(key, merged);
  return merged;
}

/** The file-only version, used by the editor to show the default values. */
function base(lang) {
  return FILES[lang === 'fa' ? 'fa' : 'en'];
}

function writeOverlay(lang, data) {
  const key = lang === 'fa' ? 'fa' : 'en';
  const json = JSON.stringify(data);
  if (!json || json === '{}') {
    db.prepare('DELETE FROM content_overrides WHERE lang = ?').run(key);
  } else {
    db.prepare(
      `INSERT INTO content_overrides (lang, data, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(lang) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`
    ).run(key, json, new Date().toISOString().replace('T', ' ').slice(0, 19));
  }
  cache.delete(key);
}

/** Save one section (profile, stats, experience, education) for one language. */
function saveSection(lang, section, value) {
  const overlay = readOverlay(lang);
  overlay[section] = value;
  writeOverlay(lang, overlay);
  return get(lang);
}

/** Drop one section's override, or every override for the language. */
function resetSection(lang, section = null) {
  const overlay = readOverlay(lang);
  if (section) delete overlay[section];
  else for (const key of Object.keys(overlay)) delete overlay[key];
  writeOverlay(lang, overlay);
  return get(lang);
}

/** Which sections are currently overridden, per language. */
function status() {
  const out = { en: {}, fa: {} };
  for (const lang of ['en', 'fa']) {
    const overlay = readOverlay(lang);
    for (const section of ['profile', 'stats', 'experience', 'education']) {
      out[lang][section] = Object.prototype.hasOwnProperty.call(overlay, section);
    }
  }
  const row = db.prepare('SELECT lang, updated_at FROM content_overrides').all();
  out.updatedAt = Object.fromEntries(row.map((r) => [r.lang, r.updated_at]));
  return out;
}

module.exports = { get, base, merge, saveSection, resetSection, status, SECTIONS: ['profile', 'stats', 'experience', 'education'] };
