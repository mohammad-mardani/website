'use strict';
/** Query helpers for blog content (language-aware, publish-state aware). */
const { db } = require('./db');

const BASE_SELECT = `
  SELECT p.*,
         c.slug AS category_slug,
         CASE WHEN p.lang = 'fa' THEN c.name_fa ELSE c.name_en END AS category_name,
         CASE WHEN p.lang = 'fa' THEN c.name_fa ELSE c.name_en END AS category_label
    FROM posts p
    LEFT JOIN categories c ON c.id = p.category_id
`;

const LIVE = `p.status = 'published' AND p.published_at IS NOT NULL AND p.published_at <= datetime('now')`;

function tagsFor(postId, lang) {
  return db
    .prepare(
      `SELECT t.id, t.slug, CASE WHEN ? = 'fa' THEN t.name_fa ELSE t.name_en END AS name
         FROM tags t JOIN post_tags pt ON pt.tag_id = t.id
        WHERE pt.post_id = ? ORDER BY t.name_en`
    )
    .all(lang, postId);
}

function hydrate(post, lang) {
  if (!post) return null;
  return { ...post, tags: tagsFor(post.id, lang), word_count: undefined };
}

function listPosts({ lang, category = null, tag = null, q = null, page = 1, perPage = 9, includeDrafts = false }) {
  const where = [includeDrafts ? '1=1' : LIVE, 'p.lang = ?'];
  const params = [lang];
  if (category) {
    where.push('c.slug = ?');
    params.push(category);
  }
  if (tag) {
    where.push(`EXISTS (SELECT 1 FROM post_tags pt JOIN tags t ON t.id = pt.tag_id WHERE pt.post_id = p.id AND t.slug = ?)`);
    params.push(tag);
  }
  if (q) {
    where.push('(p.title LIKE ? OR p.excerpt LIKE ? OR p.body_md LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like);
  }
  const whereSql = where.join(' AND ');

  const total = db.prepare(`SELECT COUNT(*) AS n FROM posts p LEFT JOIN categories c ON c.id = p.category_id WHERE ${whereSql}`).get(...params).n;
  const pageNum = Math.max(1, Number(page) || 1);
  const offset = (pageNum - 1) * perPage;
  const rows = db
    .prepare(`${BASE_SELECT} WHERE ${whereSql} ORDER BY p.published_at DESC LIMIT ? OFFSET ?`)
    .all(...params, perPage, offset);

  return {
    rows: rows.map((r) => hydrate(r, lang)),
    total,
    page: pageNum,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

function bySlug(lang, slug, { includeDrafts = false } = {}) {
  const row = db
    .prepare(`${BASE_SELECT} WHERE p.lang = ? AND p.slug = ? ${includeDrafts ? '' : `AND ${LIVE}`}`)
    .get(lang, slug);
  return hydrate(row, lang);
}

function byId(id) {
  const row = db.prepare(`${BASE_SELECT} WHERE p.id = ?`).get(id);
  return row ? hydrate(row, row.lang) : null;
}

function translationOf(post) {
  if (!post) return null;
  return db
    .prepare(`SELECT * FROM posts WHERE translation_key = ? AND lang != ? LIMIT 1`)
    .get(post.translation_key, post.lang);
}

function featured(lang) {
  const row = db
    .prepare(`${BASE_SELECT} WHERE ${LIVE.replace(/p\./g, 'p.')} AND p.lang = ? AND p.featured = 1 ORDER BY p.published_at DESC LIMIT 1`)
    .get(lang);
  if (row) return hydrate(row, lang);
  const fallback = db.prepare(`${BASE_SELECT} WHERE ${LIVE} AND p.lang = ? ORDER BY p.published_at DESC LIMIT 1`).get(lang);
  return hydrate(fallback, lang);
}

function latest(lang, limit = 3) {
  return db
    .prepare(`${BASE_SELECT} WHERE ${LIVE} AND p.lang = ? ORDER BY p.published_at DESC LIMIT ?`)
    .all(lang, limit)
    .map((r) => hydrate(r, lang));
}

function popular(lang, limit = 5) {
  return db
    .prepare(`${BASE_SELECT} WHERE ${LIVE} AND p.lang = ? ORDER BY p.views DESC, p.published_at DESC LIMIT ?`)
    .all(lang, limit)
    .map((r) => hydrate(r, lang));
}

function related(post, limit = 3) {
  const rows = db
    .prepare(
      `${BASE_SELECT} WHERE ${LIVE} AND p.lang = ? AND p.id != ? AND (p.category_id = ? OR p.category_id IS NULL)
       ORDER BY (p.category_id = ? ) DESC, p.published_at DESC LIMIT ?`
    )
    .all(post.lang, post.id, post.category_id, post.category_id, limit);
  if (rows.length >= limit) return rows.map((r) => hydrate(r, post.lang));
  const extra = db
    .prepare(`${BASE_SELECT} WHERE ${LIVE} AND p.lang = ? AND p.id != ? ORDER BY p.published_at DESC LIMIT ?`)
    .all(post.lang, post.id, limit);
  const seen = new Set(rows.map((r) => r.id));
  const merged = [...rows];
  for (const r of extra) {
    if (merged.length >= limit) break;
    if (!seen.has(r.id)) merged.push(r);
  }
  return merged.map((r) => hydrate(r, post.lang));
}

function neighbours(post) {
  const prev = db
    .prepare(`${BASE_SELECT} WHERE ${LIVE} AND p.lang = ? AND p.published_at < ? ORDER BY p.published_at DESC LIMIT 1`)
    .get(post.lang, post.published_at);
  const next = db
    .prepare(`${BASE_SELECT} WHERE ${LIVE} AND p.lang = ? AND p.published_at > ? ORDER BY p.published_at ASC LIMIT 1`)
    .get(post.lang, post.published_at);
  return { prev, next };
}

function categories(lang) {
  const rows = db
    .prepare(
      `SELECT c.id, c.slug,
              CASE WHEN ? = 'fa' THEN c.name_fa ELSE c.name_en END AS name,
              CASE WHEN ? = 'fa' THEN c.description_fa ELSE c.description_en END AS description,
              (SELECT COUNT(*) FROM posts p WHERE p.category_id = c.id AND p.lang = ? AND ${LIVE}) AS count
         FROM categories c ORDER BY c.sort, c.id`
    )
    .all(lang, lang, lang);
  return rows.filter((r) => r.count > 0 || true);
}

function countPublished(lang) {
  return db.prepare(`SELECT COUNT(*) AS n FROM posts p WHERE ${LIVE} AND p.lang = ?`).get(lang).n;
}

function allPublishedSlugs(lang) {
  return db.prepare(`SELECT slug, published_at, updated_at, translation_key FROM posts p WHERE ${LIVE} AND p.lang = ?`).all(lang);
}

function incrementViews(id) {
  db.prepare('UPDATE posts SET views = views + 1 WHERE id = ?').run(id);
}

module.exports = {
  listPosts, bySlug, byId, translationOf, featured, latest, popular, related, neighbours,
  categories, countPublished, allPublishedSlugs, incrementViews, tagsFor,
};
