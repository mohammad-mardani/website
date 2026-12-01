/**
 * Cloudflare Worker entry point for mmardani.ir
 * Serves static assets via env.ASSETS, queries Cloudflare D1 via env.DB,
 * and renders SSR pages using the existing views/* and content/* modules.
 */

const contentEn = require('./content/en');
const contentFa = require('./content/fa');
const homeView = require('./views/home');
const pagesView = require('./views/pages');
const blogView = require('./views/blog');
const seo = require('./lib/seo');
const md = require('./lib/markdown');

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function htmlResponse(html, status = 200, extraHeaders = {}) {
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

async function getContent(env, lang) {
  const base = lang === 'fa' ? contentFa : contentEn;
  try {
    const row = await env.DB.prepare('SELECT data FROM content_overrides WHERE lang = ?').bind(lang).first();
    if (row && row.data) {
      const over = JSON.parse(row.data);
      return { ...base, ...over };
    }
  } catch (_) {}
  return base;
}

async function getPublishedPosts(env, lang) {
  try {
    const { results } = await env.DB.prepare(
      "SELECT * FROM posts WHERE lang = ? AND status = 'published' ORDER BY published_at DESC, id DESC"
    ).bind(lang).all();
    return results || [];
  } catch (_) {
    return [];
  }
}

async function getPostBySlug(env, lang, slug) {
  try {
    return await env.DB.prepare(
      "SELECT * FROM posts WHERE lang = ? AND slug = ? AND status = 'published' LIMIT 1"
    ).bind(lang, slug).first();
  } catch (_) {
    return null;
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const siteUrl = (env.SITE_URL || url.origin).replace(/\/$/, '');

    // 1. Static assets (/css/*, /js/*, /img/*, /favicon*, etc.)
    if (
      pathname.startsWith('/css/') ||
      pathname.startsWith('/js/') ||
      pathname.startsWith('/img/') ||
      pathname === '/favicon.ico' ||
      pathname === '/favicon.svg'
    ) {
      return env.ASSETS.fetch(request);
    }

    // 2. Health check
    if (pathname === '/healthz') {
      let dbOk = false;
      try {
        await env.DB.prepare('SELECT 1 AS ok').first();
        dbOk = true;
      } catch (_) {}
      return jsonResponse(
        { ok: dbOk, runtime: 'cloudflare-workers', db: dbOk ? 'd1-ok' : 'd1-error' },
        dbOk ? 200 : 503,
        { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
      );
    }

    // 3. security.txt
    if (pathname === '/.well-known/security.txt') {
      const expires = new Date(Date.now() + 365 * 86400 * 1000).toISOString();
      const body = [
        'Contact: mailto:info@mmardani.ir',
        `Expires: ${expires}`,
        `Canonical: ${siteUrl}/.well-known/security.txt`,
        'Preferred-Languages: en, fa',
        `Policy: ${siteUrl}/en/privacy/`,
      ].join('\n');
      return new Response(body, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS },
      });
    }

    // 4. robots.txt & sitemap.xml
    if (pathname === '/robots.txt') {
      const body = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${siteUrl}/sitemap.xml\n`;
      return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }

    if (pathname === '/sitemap.xml') {
      const enPosts = await getPublishedPosts(env, 'en');
      const faPosts = await getPublishedPosts(env, 'fa');
      const staticPaths = ['', '/about/', '/experience/', '/projects/', '/writing/', '/beyond/', '/contact/', '/privacy/'];
      const urls = [];
      for (const l of ['en', 'fa']) {
        for (const p of staticPaths) urls.push(`${siteUrl}/${l}${p}`);
      }
      for (const p of enPosts) urls.push(`${siteUrl}/en/writing/${p.slug}/`);
      for (const p of faPosts) urls.push(`${siteUrl}/fa/writing/${p.slug}/`);
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `  <url><loc>${u}</loc></url>`)
        .join('\n')}\n</urlset>`;
      return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
    }

    // 5. API endpoints
    if (pathname === '/api/subscribe' && request.method === 'POST') {
      try {
        const body = await request.json();
        const email = String(body.email || '').trim().toLowerCase();
        const lang = body.lang === 'fa' ? 'fa' : 'en';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return jsonResponse({ ok: false, error: 'Invalid email' }, 400);
        }
        const token = crypto.randomUUID().replace(/-/g, '');
        await env.DB.prepare(
          "INSERT INTO subscribers (email, lang, status, token) VALUES (?, ?, 'pending', ?) ON CONFLICT(email) DO UPDATE SET lang = excluded.lang"
        ).bind(email, lang, token).run();
        return jsonResponse({ ok: true, status: 'pending' });
      } catch (err) {
        return jsonResponse({ ok: false, error: 'Server error' }, 500);
      }
    }

    if (pathname === '/api/contact' && request.method === 'POST') {
      try {
        const body = await request.json();
        const name = String(body.name || '').trim();
        const email = String(body.email || '').trim();
        const subject = String(body.subject || '').trim();
        const message = String(body.message || '').trim();
        const lang = body.lang === 'fa' ? 'fa' : 'en';
        if (!name || !email || !message) {
          return jsonResponse({ ok: false, error: 'Missing required fields' }, 400);
        }
        await env.DB.prepare(
          'INSERT INTO contact_messages (name, email, subject, message, lang) VALUES (?, ?, ?, ?, ?)'
        ).bind(name, email, subject, message, lang).run();
        return jsonResponse({ ok: true });
      } catch (err) {
        return jsonResponse({ ok: false, error: 'Server error' }, 500);
      }
    }

    // 6. Root redirect -> /en/
    if (pathname === '/') {
      return Response.redirect(`${siteUrl}/en/`, 302);
    }

    // 7. Public SSR pages (/en/... and /fa/...)
    const m = pathname.match(/^\/(en|fa)(\/.*)?$/);
    if (m) {
      const lang = m[1];
      const sub = m[2] || '/';
      const data = await getContent(env, lang);
      const ctxObj = { lang, data, siteUrl, pathname, query: Object.fromEntries(url.searchParams) };

      if (sub === '/' || sub === '') {
        const posts = await getPublishedPosts(env, lang);
        return htmlResponse(homeView.render({ ...ctxObj, posts: posts.slice(0, 3) }));
      }
      if (sub === '/about/' || sub === '/about') {
        return htmlResponse(pagesView.about(ctxObj));
      }
      if (sub === '/experience/' || sub === '/experience') {
        return htmlResponse(pagesView.experience(ctxObj));
      }
      if (sub === '/projects/' || sub === '/projects') {
        return htmlResponse(pagesView.projects(ctxObj));
      }
      if (sub === '/beyond/' || sub === '/beyond') {
        return htmlResponse(pagesView.beyond(ctxObj));
      }
      if (sub === '/contact/' || sub === '/contact') {
        return htmlResponse(pagesView.contact(ctxObj));
      }
      if (sub === '/privacy/' || sub === '/privacy') {
        return htmlResponse(pagesView.privacy(ctxObj));
      }
      if (sub === '/writing/' || sub === '/writing') {
        const posts = await getPublishedPosts(env, lang);
        return htmlResponse(blogView.list({ ...ctxObj, posts }));
      }
      const postMatch = sub.match(/^\/writing\/([^/]+)\/?$/);
      if (postMatch) {
        const post = await getPostBySlug(env, lang, postMatch[1]);
        if (!post) return htmlResponse('<h1>404 Not Found</h1>', 404);
        const rendered = md.render(post.body_md || '');
        return htmlResponse(blogView.detail({ ...ctxObj, post, html: rendered.html, toc: rendered.toc }));
      }
    }

    return htmlResponse('<h1>404 Not Found</h1>', 404);
  },
};
