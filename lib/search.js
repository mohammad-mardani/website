'use strict';
/**
 * Site-wide search — one index, two languages, zero dependencies.
 *
 * Searches every public surface: static sections, expertise pages, project
 * pages, the Beyond Engineering cards and all published articles. Scoring is
 * deliberately simple and explainable (title > summary > body) so a match is
 * never mysterious.
 *
 * Persian normalisation matters more than scoring here: يو/ي vs ی, ك vs ک,
 * Arabic diacritics and the zero-width non-joiner all appear in real typing,
 * so both the index and the query pass through `norm()`.
 */
const { db } = require('./db');
const { url } = require('./i18n');
const md = require('./markdown');

/* --------------------------------------------------------------- normalising */

const AR_TO_FA = [
  [/[\u064A\u0649]/g, '\u06CC'], // ي / ى -> ی
  [/\u0643/g, '\u06A9'], // ك -> ک
  [/[\u0623\u0625\u0622]/g, '\u0627'], // أ إ آ -> ا
  [/[\u0629]/g, '\u0647'], // ة -> ه
  [/[\u064B-\u065F\u0670]/g, ''], // harakat
  [/[\u0640]/g, ''], // tatweel
];

function norm(value) {
  let s = String(value == null ? '' : value).toLowerCase();
  for (const [re, to] of AR_TO_FA) s = s.replace(re, to);
  s = s.replace(/[\u200c\u200d\u200e\u200f]/g, ' '); // ZWNJ & bidi marks
  s = s.replace(/[^\p{L}\p{N}\s]+/gu, ' ');
  return s.replace(/\s+/g, ' ').trim();
}

const terms = (q) => norm(q).split(' ').filter((w) => w.length > 1);

/**
 * Bilingual domain synonyms. Persian readers type transliterations ("اسکادا")
 * while the text often keeps the Latin abbreviation ("SCADA") — matching a
 * query against its twin is the difference between a useful search and none.
 */
const SYNONYMS = {
  'اسکادا': ['scada'],
  scada: ['اسکادا'],
  'پی ال سی': ['plc'],
  'پی‌ال‌سی': ['plc'],
  plc: ['پی ال سی'],
  'ابزار دقیق': ['instrumentation'],
  instrumentation: ['ابزار دقیق'],
  اتوماسیون: ['automation'],
  automation: ['اتوماسیون'],
  برق: ['electrical', 'power'],
  electrical: ['برق'],
  'کوهنوردی': ['mountaineering', 'mountain'],
  mountaineering: ['کوهنوردی'],
  مستندسازی: ['documentation'],
  documentation: ['مستندسازی'],
  شبکه: ['network'],
  network: ['شبکه'],
  'هوش مصنوعی': ['ai', 'artificial intelligence'],
  نرم‌افزار: ['software'],
  software: ['نرم‌افزار'],
  'مدیریت فناوری اطلاعات': ['it management'],
  'یادداشت': ['blog', 'note'],
};

/** Query terms plus their known twins, de-duplicated. */
function expand(needles) {
  const out = new Set(needles);
  for (const n of needles) {
    for (const [key, aliases] of Object.entries(SYNONYMS)) {
      const k = norm(key);
      if (n.includes(k) || k.includes(n)) {
        aliases.forEach((a) => norm(a).split(' ').forEach((w) => w.length > 1 && out.add(w)));
      }
    }
  }
  return [...out];
}

/* ------------------------------------------------------------------- scoring */

/** cd: how many of the query terms a normalised string contains. */
function score(needles, ...fields) {
  const weights = [6, 3, 2, 1, 1];
  let total = 0;
  fields.forEach((field, i) => {
    if (!field) return;
    const hay = norm(typeof field === 'string' ? field : JSON.stringify(field));
    if (!hay) return;
    for (const n of needles) if (hay.includes(n)) total += weights[Math.min(i, weights.length - 1)];
    if (hay === norm(needles.join(' '))) total += 10; // exact phrase in this field
  });
  return total;
}

/** Plain text around the first hit, trimmed to whole words. */
function snippet(source, needles, width = 200) {
  const plain = md
    .plainText(source, 0)
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return '';
  const hay = norm(plain);
  let at = -1;
  for (const n of needles) {
    const i = hay.indexOf(n);
    if (i !== -1 && (at === -1 || i < at)) at = i;
  }
  if (at === -1) return plain.length > width ? `${plain.slice(0, width).replace(/\s+\S*$/, '')}…` : plain;
  const start = Math.max(0, at - Math.floor(width / 3));
  let cut = plain.slice(start, start + width);
  if (start > 0) cut = `…${cut.replace(/^\S*\s/, '')}`;
  if (start + width < plain.length) cut = `${cut.replace(/\s+\S*$/, '')}…`;
  return cut;
}

/** Wrap query hits in <mark> — input is already plain text, so escape first. */
function highlight(text, needles) {
  let out = md.esc(text);
  for (const n of needles) {
    const safe = md.esc(n);
    if (!safe) continue;
    out = out.replace(new RegExp(`(${safe.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'giu'), '<mark>$1</mark>');
  }
  return out;
}

/* --------------------------------------------------------------------- index */

/** Defensive flattening: content editors hand back arrays, objects or strings. */
function flat(value, depth = 0) {
  if (value == null || depth > 4) return [];
  if (typeof value === 'string' || typeof value === 'number') return [String(value)];
  if (Array.isArray(value)) return value.flatMap((v) => flat(v, depth + 1));
  if (typeof value === 'object') return Object.values(value).flatMap((v) => flat(v, depth + 1));
  return [];
}

const SECTIONS = [
  ['about', (c) => [c.about.story, c.about.focus, (c.about.facts || []).map((f) => `${f.label} ${f.value}`)]],
  ['experience', (c) => [(c.experience.entries || []).map((e) => `${e.role} ${e.org} ${e.summary || ''} ${(e.points || []).join(' ')}`), (c.education.entries || []).map((e) => `${e.degree} ${e.field} ${e.institution}`), c.education.courses]],
  ['expertise', (c) => [(c.expertise || []).map((e) => `${e.title} ${e.summary}`)]],
  ['projects', (c) => [(c.projects || []).map((p) => `${p.title} ${p.role} ${p.scope} ${p.stack || ''}`)]],
  ['beyond', (c) => [(c.beyond || []).map((b) => `${b.title} ${b.kicker} ${b.body}`)]],
  ['contact', (c) => [c.contact.lead, c.contact.subjects]],
  ['newsletter', (c) => [c.newsletter.title, c.newsletter.lead, (c.newsletter.interests || []).map((i) => i.label || '')]],
];

/** Static pages + detail pages for the given language, ready to search. */
function pageIndex(lang) {
  const c = require('./content').get(lang);
  const out = [];

  for (const [route, pick] of SECTIONS) {
    const fields = flat(pick(c));
    out.push({
      kind: 'page',
      title: LABEL[lang][route] || route,
      href: url(lang, route),
      text: fields.slice(0, 4).join(' · ').slice(0, 220),
      raw: fields.join(' · '),
    });
  }

  for (const e of c.expertise || []) {
    out.push({
      kind: 'page',
      title: e.title,
      href: url(lang, 'expertiseItem', e.slug),
      text: e.summary || '',
      raw: flat([e.title, e.summary, e.intro, e.body, e.deliverables]).join(' '),
      parent: LABEL[lang].expertise,
    });
  }

  for (const p of c.projects || []) {
    out.push({
      kind: 'page',
      title: p.title,
      href: url(lang, 'project', p.slug),
      text: [p.role, p.scope].filter(Boolean).join(' · '),
      raw: flat([p.title, p.role, p.scope, p.stack, p.outcome, p.summary, p.body, p.tags]).join(' '),
      parent: LABEL[lang].projects,
    });
  }

  for (const b of c.beyond || []) {
    out.push({
      kind: 'page',
      title: b.title,
      href: `${url(lang, 'beyond')}#${b.slug}`,
      text: [b.kicker, b.body].filter(Boolean).join(' · '),
      raw: flat([b.title, b.kicker, b.body, b.notes]).join(' '),
      parent: LABEL[lang].beyond,
    });
  }

  return out;
}

const LABEL = {
  en: {
    about: 'About',
    experience: 'Experience',
    expertise: 'Expertise',
    projects: 'Projects',
    beyond: 'Beyond Engineering',
    contact: 'Contact',
    newsletter: 'Newsletter',
  },
  fa: {
    about: 'درباره من',
    experience: 'تجربه کاری',
    expertise: 'تخصص‌ها',
    projects: 'پروژه‌ها',
    beyond: 'فراتر از مهندسی',
    contact: 'تماس',
    newsletter: 'خبرنامه',
  },
};

/* -------------------------------------------------------------------- query */

/**
 * @returns {{query:string, total:number, pages:Array, posts:Array, took:number}}
 */
function search(lang, rawQuery, { limit = 12 } = {}) {
  const started = Date.now();
  const q = String(rawQuery || '').slice(0, 120).trim();
  const base = terms(q);
  if (!base.length) return { query: q, total: 0, pages: [], posts: [], took: 0 };
  const needles = expand(base);

  /* Pages */
  const pages = pageIndex(lang)
    .map((entry) => {
      const s = score(needles, entry.title, entry.text) + score(needles, entry.raw) * 0.5;
      return { ...entry, score: s, snippet: highlight(snippet(entry.raw, needles), needles) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  /* Articles */
  const rows = db
    .prepare(
      `SELECT id, lang, slug, title, subtitle, excerpt, body_md, cover_alt, published_at, reading_time
         FROM posts WHERE lang = ? AND status = 'published' AND published_at <= datetime('now')
        ORDER BY published_at DESC LIMIT 500`
    )
    .all(lang);

  const posts = rows
    .map((p) => {
      const s = score(needles, p.title, p.subtitle, p.excerpt, p.body_md);
      return {
        id: p.id,
        title: p.title,
        href: url(lang, 'post', p.slug),
        snippet: highlight(snippet(p.excerpt || p.body_md, needles), needles),
        published_at: p.published_at,
        reading_minutes: p.reading_time,
        score: s,
      };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return { query: q, total: pages.length + posts.length, pages, posts, took: Date.now() - started };
}

module.exports = { search, norm, terms, expand, snippet, highlight, pageIndex };
