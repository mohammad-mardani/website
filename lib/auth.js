'use strict';
/** Admin authentication: scrypt passwords, server-side sessions, CSRF tokens, login throttling. */
const crypto = require('crypto');
const { db } = require('./db');
const config = require('./config');
const { parseCookies, serializeCookie } = require('./http');

const COOKIE = 'mm_session';
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 32 };

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('base64')}$${key.toString('base64')}`;
}

function verifyPassword(password, stored) {
  try {
    const [algo, N, r, p, saltB64, keyB64] = String(stored).split('$');
    if (algo !== 'scrypt') return false;
    const salt = Buffer.from(saltB64, 'base64');
    const expected = Buffer.from(keyB64, 'base64');
    const actual = crypto.scryptSync(password, salt, expected.length, { N: +N, r: +r, p: +p });
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function ensureAdminUser() {
  const existing = db.prepare('SELECT id, email, password_hash FROM users WHERE role = ?').get('admin');
  if (existing) return existing;
  const info = db
    .prepare('INSERT INTO users (email, password_hash, name, role) VALUES (?,?,?,?)')
    .run(config.admin.email, hashPassword(config.admin.password), config.person.name, 'admin');
  return db.prepare('SELECT id, email, password_hash FROM users WHERE id = ?').get(info.lastInsertRowid);
}

function createSession(userId, req) {
  const token = crypto.randomBytes(32).toString('base64url');
  const csrf = crypto.randomBytes(24).toString('base64url');
  const days = config.admin.sessionDays;
  const expires = new Date(Date.now() + days * 864e5).toISOString();
  db.prepare('INSERT INTO sessions (token, user_id, csrf, ip, ua, expires_at) VALUES (?,?,?,?,?,?)').run(
    token,
    userId,
    csrf,
    require('./http').clientIp(req),
    String(req.headers['user-agent'] || '').slice(0, 200),
    expires
  );
  return { token, csrf, maxAge: days * 86400 };
}

function getSession(req) {
  const token = parseCookies(req)[COOKIE];
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT s.token, s.csrf, s.expires_at, u.id AS user_id, u.email, u.name, u.role
         FROM sessions s JOIN users u ON u.id = s.user_id
        WHERE s.token = ?`
    )
    .get(token);
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return row;
}

function sessionCookie(session) {
  return serializeCookie(COOKIE, session.token, {
    maxAge: session.maxAge,
    httpOnly: true,
    sameSite: 'Lax',
    secure: config.siteUrl.startsWith('https://'),
  });
}

function clearCookie() {
  return serializeCookie(COOKIE, '', { maxAge: 0, httpOnly: true, sameSite: 'Lax' });
}

function destroySession(token) {
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

/** Simple per-IP throttle backed by the events table (survives restarts). */
function tooManyAttempts(ip, type, { windowMinutes = 15, max = 8 } = {}) {
  const row = db
    .prepare(
      `SELECT COUNT(*) AS n FROM events
        WHERE type = ? AND ip = ? AND created_at >= datetime('now', ?)`
    )
    .get(type, ip, `-${windowMinutes} minutes`);
  return row.n > max;
}

function csrfValid(session, token) {
  if (!session || !token) return false;
  const a = Buffer.from(String(session.csrf));
  const b = Buffer.from(String(token));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { ensureAdminUser, hashPassword, verifyPassword, createSession, getSession, sessionCookie, clearCookie, destroySession, tooManyAttempts, csrfValid, COOKIE };
