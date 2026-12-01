'use strict';
/**
 * Configuration — every runtime knob in one place.
 * Values come from process.env, optionally hydrated from a local .env file.
 */
const fs = require('fs');
const path = require('path');

const ROOT = typeof __dirname !== 'undefined' ? path.join(__dirname, '..') : '.';

function loadDotEnv() {
  if (typeof fs.existsSync !== 'function') return;
  const file = path.join(ROOT, '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!m) continue;
    let [, k, v] = m;
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
    if (process.env[k] === undefined) process.env[k] = v;
  }
}
loadDotEnv();

const env = (k, d = '') => (process.env[k] === undefined ? d : process.env[k]);
const bool = (k, d = false) => /^(1|true|yes|on)$/i.test(env(k, d ? 'true' : 'false'));

const config = {
  root: ROOT,
  port: Number(env('PORT', 3000)),
  host: env('HOST', '0.0.0.0'),

  siteUrl: env('SITE_URL', 'http://localhost:3000').replace(/\/$/, ''),
  defaultLang: 'en',
  langs: ['en', 'fa'],

  dbFile: env('DB_FILE', path.join(ROOT, 'data', 'site.db')),
  uploadsDir: env('UPLOADS_DIR', path.join(ROOT, 'data', 'uploads')),
  outboxDir: env('OUTBOX_DIR', path.join(ROOT, 'data', 'outbox')),
  publicDir: path.join(ROOT, 'public'),

  // identity used across schema.org, email footers and the UI
  person: {
    name: env('PERSON_NAME', 'Mohammad Mardani Korani'),
    nameFa: env('PERSON_NAME_FA', 'محمد مردانی کرانی'),
    altNames: ['Mohammad Mardani', 'محمد مردانی کرانی', 'محمد مردانی'],
    email: env('PERSON_EMAIL', 'info@mmardani.ir'),
    linkedin: env('PERSON_LINKEDIN', 'https://www.linkedin.com/in/mohammadmardani/'),
    jobTitles: ['Electrical Engineer', 'IT Manager', 'Board Member'],
    jobTitlesFa: ['مهندس برق', 'مدیر فناوری اطلاعات', 'عضو هیئت مدیره'],
    // Verified affiliations and education, used in the Person schema only.
    worksFor: env('PERSON_WORKS_FOR', 'Setak Pardaz Asia'),
    alumniOf: env('PERSON_ALUMNI_OF', 'Jahrom University'),
    locality: env('PERSON_LOCALITY', 'Tehran'),
    country: env('PERSON_COUNTRY', 'IR'),
  },

  mail: {
    provider: env('MAIL_PROVIDER', 'outbox').toLowerCase(), // outbox | resend | smtp
    from: env('MAIL_FROM', 'Mohammad Mardani Korani <newsletter@mmardani.ir>'),
    replyTo: env('MAIL_REPLY_TO', 'info@mmardani.ir'),
    resendKey: env('RESEND_API_KEY'),
    smtpUrl: env('SMTP_URL'), // smtps://user:pass@smtp.host:465
    ratePerMinute: Number(env('MAIL_RATE_PER_MINUTE', 25)),
    /* Hard ceiling per rolling 24h. Gmail over an external SMTP client allows
       roughly 100 recipients/day on a free account — exceeding it can suspend
       sending for a day, so the queue stops cleanly instead of trying harder. */
    dailyCap: Number(env('MAIL_DAILY_CAP', 0)),
    /* Local dev relays only (MailHog/Mailpit). Never true in production. */
    smtpInsecureAuth: bool('SMTP_ALLOW_INSECURE_AUTH', false),
    doubleOptIn: bool('MAIL_DOUBLE_OPT_IN', true),
  },

  admin: {
    email: env('ADMIN_EMAIL', 'info@mmardani.ir'),
    password: env('ADMIN_PASSWORD', 'ChangeMe!2026'),
    sessionDays: Number(env('ADMIN_SESSION_DAYS', 14)),
  },

  analytics: { ga4Id: env('GA4_ID', '') },

  /* Search-engine ownership proofs. Copy the token (not the whole meta tag)
     from Search Console / Bing Webmaster Tools. Empty = tag not rendered. */
  verification: {
    google: env('GOOGLE_SITE_VERIFICATION', ''),
    bing: env('BING_SITE_VERIFICATION', ''),
  },

  // shows "sample content — replace" hints for CV entries that still need real data
  draftNotes: bool('SITE_DRAFT_NOTES', true),
  // Shown at the bottom of the privacy page; update when the policy text changes.
  policyUpdated: process.env.POLICY_UPDATED || '2026-11-01',
  isProd: env('NODE_ENV', 'development') === 'production',
  version: '1.0.0',
};

config.siteUrl = config.siteUrl || `http://localhost:${config.port}`;
module.exports = config;
