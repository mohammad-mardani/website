'use strict';
/** Admin UI (English, noindex, session protected). */
const config = require('../lib/config');
const { esc } = require('../lib/markdown');
const { icon } = require('./icons');

const fmt = (iso) => (iso ? String(iso).replace('T', ' ').slice(0, 16) : '—');

/* The signed-in administrator, set once per request by routes/admin.js. */
let currentUser = null;
function setUser(u) {
  currentUser = u;
}

function doc({ title, body, active = '', user = currentUser, extraHead = '' }) {
  const nav = [
    ['dashboard', '/admin', 'Dashboard', 'trend'],
    ['analytics', '/admin/analytics', 'Analytics', 'chart'],
    ['content', '/admin/content', 'Content', 'layers'],
    ['posts', '/admin/posts', 'Posts', 'file'],
    ['categories', '/admin/categories', 'Categories', 'tag'],
    ['media', '/admin/media', 'Media', 'image'],
    ['subscribers', '/admin/subscribers', 'Subscribers', 'users'],
    ['newsletter', '/admin/newsletter', 'Newsletter', 'mail'],
    ['queue', '/admin/queue', 'Email queue', 'queue'],
    ['messages', '/admin/messages', 'Messages', 'inbox'],
    ['outbox', '/admin/outbox', 'Outbox (dev)', 'send'],
    ['settings', '/admin/settings', 'Settings', 'settings'],
  ];
  return `<!doctype html>
<html lang="en" dir="ltr" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)} · admin · mmardani.ir</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/css/main.css">
<link rel="stylesheet" href="/css/admin.css">
${extraHead}
</head>
<body class="adm-body">
<div class="adm-shell">
  <aside class="adm-side">
    <a class="adm-brand" href="/admin">
      <span class="adm-brand-mark">MM</span>
      <span><strong>mmardani.ir</strong><small>content studio</small></span>
    </a>
    <nav class="adm-nav">
      ${nav.map(([key, href, label, ic]) => `<a href="${href}" class="${active === key ? 'is-active' : ''}">${icon(ic, { size: 17 })} <span>${label}</span></a>`).join('')}
    </nav>
    <div class="adm-side-foot">
      <a href="/en/" target="_blank" rel="noopener">${icon('external', { size: 15 })} View site</a>
      ${user ? `<form method="post" action="/admin/logout"><button type="submit">${icon('logout', { size: 15 })} Sign out</button></form>` : ''}
    </div>
  </aside>
  <main class="adm-main">
    ${body}
  </main>
</div>
</body>
</html>`;
}

function flash(req) {
  return '';
}

/* -------------------------------------------------------------------- login */
function loginPage({ error = null }) {
  return `<!doctype html>
<html lang="en" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Sign in · mmardani.ir admin</title>
<link rel="stylesheet" href="/css/main.css"><link rel="stylesheet" href="/css/admin.css"></head>
<body class="adm-body adm-login-body">
  <form class="adm-login" method="post" action="/admin/login">
    <div class="adm-login-head">
      <span class="adm-brand-mark">MM</span>
      <h1>Content studio</h1>
      <p>Sign in to manage posts, subscribers and the newsletter.</p>
    </div>
    ${error ? `<p class="adm-alert adm-alert-error">${esc(error)}</p>` : ''}
    <label class="field"><span>Email</span><input type="email" name="email" required autocomplete="username" autofocus></label>
    <label class="field"><span>Password</span><input type="password" name="password" required autocomplete="current-password"></label>
    <button class="btn btn-primary btn-block" type="submit">${icon('lock', { size: 16 })} Sign in</button>
    <p class="adm-hint">Default credentials come from <code>.env</code>. Change the password in Settings after first login.</p>
  </form>
</body></html>`;
}

/* ---------------------------------------------------------------- dashboard */
function dashboard({ stats, recent, queue, messages, subscribersByLang }) {
  const card = (label, value, href, ic, tone = '') => `<a class="adm-stat ${tone}" href="${href}">
    <span class="adm-stat-icon">${icon(ic, { size: 20 })}</span>
    <span class="adm-stat-value">${value}</span>
    <span class="adm-stat-label">${label}</span>
  </a>`;

  return doc({
    title: 'Dashboard',
    active: 'dashboard',
    body: `<header class="adm-head"><div><h1>Dashboard</h1><p class="adm-sub">Everything worth knowing before you publish.</p></div>
      <a class="btn btn-primary" href="/admin/posts/new">${icon('plus', { size: 16 })} New post</a></header>

    <div class="adm-stats">
      ${card('Published', stats.published, '/admin/posts?status=published', 'file')}
      ${card('Drafts', stats.drafts, '/admin/posts?status=draft', 'edit')}
      ${card('Scheduled', stats.scheduled, '/admin/posts?status=scheduled', 'calendar')}
      ${card('Active subscribers', subscribersByLang.active, '/admin/subscribers', 'users', 'tone-teal')}
      ${card('Pending opt-in', subscribersByLang.pending, '/admin/subscribers?status=pending', 'mail', 'tone-amber')}
      ${card('Emails queued', queue.queued, '/admin/queue', 'queue', queue.failed ? 'tone-red' : '')}
      ${card('New messages', messages.newCount, '/admin/messages', 'inbox')}
      ${card('Failed sends', queue.failed, '/admin/queue?status=failed', 'shield', queue.failed ? 'tone-red' : '')}
    </div>

    <div class="adm-grid-2">
      <section class="adm-card">
        <div class="adm-card-head"><h2>Recent posts</h2><a href="/admin/posts">All posts →</a></div>
        <table class="adm-table">
          <thead><tr><th>Title</th><th>Lang</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            ${recent
              .map(
                (p) => `<tr>
              <td><a href="/admin/posts/${p.id}/edit">${esc(p.title)}</a></td>
              <td><span class="adm-badge">${p.lang.toUpperCase()}</span></td>
              <td><span class="adm-status adm-status-${p.status}">${p.status}</span></td>
              <td class="adm-nowrap">${fmt(p.published_at)}</td>
            </tr>`
              )
              .join('') || '<tr><td colspan="4" class="adm-empty">No posts yet.</td></tr>'}
          </tbody>
        </table>
      </section>

      <section class="adm-card">
        <div class="adm-card-head"><h2>System</h2></div>
        <ul class="adm-kv">
          <li><span>Mail provider</span><strong>${esc(config.mail.provider)}</strong></li>
          <li><span>Double opt-in</span><strong>${config.mail.doubleOptIn ? 'enabled' : 'disabled'}</strong></li>
          <li><span>Rate limit</span><strong>${config.mail.ratePerMinute}/min</strong></li>
          <li><span>Site URL</span><strong>${esc(config.siteUrl)}</strong></li>
          <li><span>Node</span><strong>${process.version}</strong></li>
          <li><span>Version</span><strong>${config.version}</strong></li>
        </ul>
        <form method="post" action="/admin/queue/process" class="adm-inline-form">
          <button class="btn btn-ghost btn-sm" type="submit">${icon('send', { size: 15 })} Process queue now</button>
        </form>
      </section>
    </div>`,
  });
}

/* -------------------------------------------------------------------- posts */
function postsList({ rows, filters, categories }) {
  const statuses = ['all', 'published', 'draft', 'scheduled'];
  return doc({
    title: 'Posts',
    active: 'posts',
    body: `<header class="adm-head"><div><h1>Posts</h1><p class="adm-sub">${rows.length} post(s) shown.</p></div>
      <a class="btn btn-primary" href="/admin/posts/new">${icon('plus', { size: 16 })} New post</a></header>

    <form class="adm-filters" method="get" action="/admin/posts">
      <select name="status" onchange="this.form.submit()">
        ${statuses.map((s) => `<option value="${s}" ${filters.status === s ? 'selected' : ''}>${s === 'all' ? 'All statuses' : s}</option>`).join('')}
      </select>
      <select name="lang" onchange="this.form.submit()">
        <option value="">All languages</option>
        <option value="en" ${filters.lang === 'en' ? 'selected' : ''}>English</option>
        <option value="fa" ${filters.lang === 'fa' ? 'selected' : ''}>Persian</option>
      </select>
      <input type="search" name="q" value="${esc(filters.q || '')}" placeholder="Search titles…">
      <button class="btn btn-ghost btn-sm" type="submit">Filter</button>
    </form>

    <section class="adm-card adm-card-flush">
      <table class="adm-table adm-table-wide">
        <thead><tr><th>Title</th><th>Lang</th><th>Category</th><th>Status</th><th>Published</th><th>Views</th><th></th></tr></thead>
        <tbody>
          ${rows
            .map(
              (p) => `<tr>
            <td>
              <a class="adm-title" href="/admin/posts/${p.id}/edit">${esc(p.title)}</a>
              <span class="adm-slug">/${p.lang}/blog/${encodeURIComponent(p.slug)}/</span>
              ${p.featured ? '<span class="adm-badge adm-badge-teal">featured</span>' : ''}
              ${p.newsletter_sent_at ? '<span class="adm-badge">notified</span>' : ''}
            </td>
            <td><span class="adm-badge">${p.lang.toUpperCase()}</span></td>
            <td>${esc(p.category_name || '—')}</td>
            <td><span class="adm-status adm-status-${p.status}">${p.status}</span></td>
            <td class="adm-nowrap">${fmt(p.published_at)}</td>
            <td>${p.views}</td>
            <td class="adm-row-actions">
              ${p.status === 'published' ? `<a href="/${p.lang}/blog/${encodeURIComponent(p.slug)}/" target="_blank" rel="noopener" title="View">${icon('eye', { size: 15 })}</a>` : ''}
              <a href="/admin/posts/${p.id}/edit" title="Edit">${icon('edit', { size: 15 })}</a>
              <form method="post" action="/admin/posts/${p.id}/delete" onsubmit="return confirm('Delete this post?')">
                <button type="submit" title="Delete">${icon('trash', { size: 15 })}</button>
              </form>
            </td>
          </tr>`
            )
            .join('') || '<tr><td colspan="7" class="adm-empty">No posts match those filters.</td></tr>'}
        </tbody>
      </table>
    </section>`,
  });
}

function langPanel(lang, post = {}, { isNew = true, media = [] } = {}) {
  const v = (k, d = '') => esc(post[k] ?? d);
  return `<div class="adm-lang-panel" data-panel="${lang}" ${lang === 'fa' ? 'hidden' : ''}>
    <div class="adm-field-row">
      <label class="field"><span>Title (${lang.toUpperCase()})</span>
        <input type="text" name="title_${lang}" value="${v('title')}" maxlength="180" ${lang === 'en' ? '' : 'dir="rtl"'}>
      </label>
      <label class="field"><span>Slug</span>
        <input type="text" name="slug_${lang}" value="${v('slug')}" placeholder="auto from title" ${lang === 'fa' ? 'dir="rtl"' : ''}>
      </label>
    </div>
    <label class="field"><span>Subtitle</span>
      <input type="text" name="subtitle_${lang}" value="${v('subtitle')}" maxlength="220" ${lang === 'fa' ? 'dir="rtl"' : ''}>
    </label>
    <label class="field"><span>Excerpt / summary <em>(used in cards, OG description and the newsletter)</em></span>
      <textarea name="excerpt_${lang}" rows="2" maxlength="400" ${lang === 'fa' ? 'dir="rtl"' : ''}>${v('excerpt')}</textarea>
    </label>
    <div class="adm-md" data-md-editor data-md-lang="${lang}">
      <div class="adm-md-bar">
        <span class="adm-md-label">Body — Markdown</span>
        <button type="button" class="btn btn-sm" data-md-toggle aria-pressed="false">${icon('eye', { size: 14 })} Preview</button>
      </div>
      <textarea name="body_${lang}" rows="18" class="adm-mono" data-md-input ${lang === 'fa' ? 'dir="rtl"' : ''}>${v('body_md')}</textarea>
      <div class="adm-md-preview" data-md-preview hidden aria-live="polite"></div>
      <small class="hint">Supported: # headings, **bold**, *italic*, lists, &gt; quotes, tables, \`code\`, fenced code, [links](url), ![images](url). Reading time is calculated automatically.</small>
      ${
        media.length
          ? `<div class="adm-inserter">
        <span class="adm-inserter-label">Insert an image from the media library</span>
        <div class="adm-inserter-grid">
          ${media
            .slice(0, 12)
            .map(
              (m) => `<button type="button" class="adm-media-thumb" title="${esc(m.filename)}"
              data-md-insert="${esc(`![${(lang === 'fa' ? m.alt_fa : m.alt_en) || m.filename}](${m.url})`)}"
              data-md-target="${lang}"><img src="${esc(m.url)}" alt=""></button>`
            )
            .join('')}
        </div>
      </div>`
          : `<p class="hint">No media yet — <a href="/admin/media">upload an image</a> and it will appear here for insertion.</p>`
      }
    </div>
    <div class="adm-field-row">
      <label class="field"><span>SEO title</span>
        <input type="text" name="seo_title_${lang}" value="${v('seo_title')}" maxlength="70">
      </label>
      <label class="field"><span>Meta description</span>
        <input type="text" name="seo_description_${lang}" value="${v('seo_description')}" maxlength="175">
      </label>
    </div>
  </div>`;
}

function postForm({ post = null, categories, media, tags, isNew = true, error = null }) {
  const p = post || {};
  const tagList = (post && post.tags ? post.tags.map((t) => t.name_en) : []).join(', ');
  const publishedLocal = p.published_at ? String(p.published_at).replace(' ', 'T').slice(0, 16) : '';
  return doc({
    title: isNew ? 'New post' : 'Edit post',
    active: 'posts',
    body: `<header class="adm-head">
      <div><h1>${isNew ? 'New post' : 'Edit post'}</h1>
      <p class="adm-sub">One record per language, linked by a shared translation key so hreflang stays correct.</p></div>
      ${p.id ? `<a class="btn btn-ghost btn-sm" href="/${p.lang}/blog/${encodeURIComponent(p.slug)}/" target="_blank" rel="noopener">${icon('eye', { size: 15 })} View live</a>` : ''}
    </header>

    ${error ? `<p class="adm-alert adm-alert-error">${esc(error)}</p>` : ''}

    <form method="post" action="${p.id ? `/admin/posts/${p.id}` : '/admin/posts'}" class="adm-form" id="post-form" enctype="application/x-www-form-urlencoded">
      <input type="hidden" name="translation_key" value="${esc(p.translation_key || '')}">
      <input type="hidden" name="tags" value="" id="tags-hidden">

      <div class="adm-grid-post">
        <div class="adm-col-main">
          <div class="adm-lang-tabs" role="tablist">
            <button type="button" class="adm-tab is-active" data-lang-tab="en">English</button>
            <button type="button" class="adm-tab" data-lang-tab="fa">فارسی</button>
            <span class="adm-tab-note">Empty language = version not created</span>
          </div>

          ${langPanel('en', isNew ? {} : (p.lang === 'en' ? p : (p.translation || {})), { isNew, media })}
          ${langPanel('fa', isNew ? {} : (p.lang === 'fa' ? p : (p.translation || {})), { isNew, media })}
        </div>

        <aside class="adm-col-side">
          <section class="adm-card">
            <h2>Publishing</h2>
            <label class="field"><span>Status</span>
              <select name="status">
                ${['draft', 'published', 'scheduled'].map((s) => `<option value="${s}" ${p.status === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </label>
            <label class="field"><span>Publish date/time <em>(UTC)</em></span>
              <input type="datetime-local" name="published_at" value="${esc(publishedLocal)}">
            </label>
            <label class="check-line"><input type="checkbox" name="featured" value="1" ${p.featured ? 'checked' : ''}> <span>Featured on the blog index</span></label>
            <label class="check-line"><input type="checkbox" name="notify_subscribers" value="1" ${p.notify_subscribers ? 'checked' : ''}> <span>Offer newsletter notification for this post</span></label>
          </section>

          <section class="adm-card">
            <h2>Organisation</h2>
            <label class="field"><span>Category</span>
              <select name="category_id">
                <option value="">— none —</option>
                ${categories.map((c) => `<option value="${c.id}" ${p.category_id === c.id ? 'selected' : ''}>${esc(c.name_en)} / ${esc(c.name_fa)}</option>`).join('')}
              </select>
            </label>
            <label class="field"><span>Tags <em>(comma separated)</em></span>
              <input type="text" name="tags_input" value="${esc(tagList)}" list="tag-list">
              <datalist id="tag-list">${tags.map((t) => `<option value="${esc(t.name_en)}">`).join('')}</datalist>
            </label>
          </section>

          <section class="adm-card">
            <h2>Cover image</h2>
            <label class="field"><span>Image URL</span>
              <input type="text" name="cover_image" value="${esc(p.cover_image || '')}" placeholder="/uploads/… or https://…">
            </label>
            <div class="adm-media-pick">
              ${media.slice(0, 8).map((m) => `<button type="button" class="adm-media-thumb" data-cover="${esc(m.url)}" title="${esc(m.filename)}"><img src="${esc(m.url)}" alt=""></button>`).join('')}
            </div>
            <p class="hint">Or upload from <a href="/admin/media">Media</a>.</p>
            <label class="field"><span>Cover alt text (EN)</span><input type="text" name="cover_alt_en" value="${esc(p.cover_alt || '')}"></label>
            <label class="field"><span>Cover alt text (FA)</span><input type="text" name="cover_alt_fa" value="${esc((p.translation && p.translation.cover_alt) || '')}" dir="rtl"></label>
          </section>

          <button class="btn btn-primary btn-block" type="submit">${icon('check', { size: 16 })} ${isNew ? 'Create post' : 'Save changes'}</button>
          ${p.id ? `<form method="post" action="/admin/posts/${p.id}/delete" onsubmit="return confirm('Delete this post permanently?')"><button class="btn btn-ghost btn-block btn-sm adm-danger" type="submit">${icon('trash', { size: 15 })} Delete</button></form>` : ''}
        </aside>
      </div>
    </form>
    <script>
      document.querySelectorAll('[data-lang-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var lang = btn.getAttribute('data-lang-tab');
          document.querySelectorAll('[data-lang-tab]').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
          document.querySelectorAll('[data-panel]').forEach(function (panel) {
            panel.hidden = panel.getAttribute('data-panel') !== lang;
          });
        });
      });
      document.querySelectorAll('[data-cover]').forEach(function (el) {
        el.addEventListener('click', function () {
          document.querySelector('input[name="cover_image"]').value = el.getAttribute('data-cover');
        });
      });

      /* live markdown preview — posts to the server so the output is identical
         to what the public article page will render */
      document.querySelectorAll('[data-md-editor]').forEach(function (editor) {
        var input = editor.querySelector('[data-md-input]');
        var pane = editor.querySelector('[data-md-preview]');
        var toggle = editor.querySelector('[data-md-toggle]');
        var lang = editor.getAttribute('data-md-lang');
        var timer = null;
        var seq = 0;

        function render() {
          var body = input.value;
          var mine = ++seq;
          if (!body.trim()) {
            pane.innerHTML = '<p class="adm-md-empty">Nothing to preview yet.</p>';
            return;
          }
          fetch('/admin/preview/markdown', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ lang: lang, body: body }).toString(),
          })
            .then(function (r) { return r.json(); })
            .then(function (data) {
              if (mine !== seq) return;
              pane.innerHTML = data.ok ? data.html : '<p class="adm-md-empty">' + (data.message || 'Preview failed.') + '</p>';
            })
            .catch(function () {
              if (mine === seq) pane.innerHTML = '<p class="adm-md-empty">Preview failed.</p>';
            });
        }

        toggle.addEventListener('click', function () {
          var showing = !pane.hidden;
          if (showing) {
            pane.hidden = true;
            input.hidden = false;
            toggle.setAttribute('aria-pressed', 'false');
            toggle.innerHTML = 'Preview';
          } else {
            render();
            pane.hidden = false;
            input.hidden = true;
            toggle.setAttribute('aria-pressed', 'true');
            toggle.innerHTML = 'Back to editor';
          }
        });

        input.addEventListener('input', function () {
          if (pane.hidden) return;
          clearTimeout(timer);
          timer = setTimeout(render, 450);
        });
      });

      /* insert a media file at the caret as an image tag */
      document.querySelectorAll('[data-md-insert]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var lang = btn.getAttribute('data-md-target');
          var editor = document.querySelector('[data-md-editor][data-md-lang="' + lang + '"]');
          if (!editor) return;
          var input = editor.querySelector('[data-md-input]');
          var snippet = btn.getAttribute('data-md-insert');
          var start = input.selectionStart || 0;
          var end = input.selectionEnd || 0;
          var before = input.value.slice(0, start);
          var after = input.value.slice(end);
          var pad = before && !/\n$/.test(before) ? '\n\n' : '';
          input.value = before + pad + snippet + '\n' + after;
          input.focus();
          input.selectionStart = input.selectionEnd = (before + pad + snippet).length;
        });
      });
    </script>`,
  });
}

/* -------------------------------------------------------------- simple lists */
function categoriesPage({ rows }) {
  return doc({
    title: 'Categories',
    active: 'categories',
    body: `<header class="adm-head"><div><h1>Categories</h1><p class="adm-sub">Shown in both languages; the blog filters use the slug.</p></div></header>
    <div class="adm-grid-2">
      <section class="adm-card adm-card-flush">
        <table class="adm-table">
          <thead><tr><th>English</th><th>Persian</th><th>Slug</th><th>Posts</th><th></th></tr></thead>
          <tbody>
            ${rows
              .map(
                (c) => `<tr>
              <td><input form="cat-${c.id}" name="name_en" value="${esc(c.name_en)}"></td>
              <td><input form="cat-${c.id}" name="name_fa" value="${esc(c.name_fa)}" dir="rtl"></td>
              <td class="adm-mono">${esc(c.slug)}</td>
              <td>${c.count}</td>
              <td class="adm-row-actions">
                <button form="cat-${c.id}" type="submit" title="Save">${icon('check', { size: 15 })}</button>
                <form method="post" action="/admin/categories/${c.id}/delete" onsubmit="return confirm('Delete category? Posts keep existing and become uncategorised.')"><button type="submit" title="Delete">${icon('trash', { size: 15 })}</button></form>
                <form id="cat-${c.id}" method="post" action="/admin/categories/${c.id}"></form>
              </td>
            </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </section>
      <section class="adm-card">
        <h2>Add category</h2>
        <form method="post" action="/admin/categories" class="adm-stack">
          <label class="field"><span>English name</span><input type="text" name="name_en" required></label>
          <label class="field"><span>Persian name</span><input type="text" name="name_fa" required dir="rtl"></label>
          <label class="field"><span>Slug <em>(optional)</em></span><input type="text" name="slug"></label>
          <button class="btn btn-primary" type="submit">${icon('plus', { size: 16 })} Add</button>
        </form>
      </section>
    </div>`,
  });
}

function tagsPage({ rows }) {
  return doc({
    title: 'Tags',
    active: 'categories',
    body: `<header class="adm-head"><div><h1>Tags</h1><p class="adm-sub">Free-form labels shared across both languages.</p></div></header>
    <div class="adm-grid-2">
      <section class="adm-card adm-card-flush">
        <table class="adm-table">
          <thead><tr><th>English</th><th>Persian</th><th>Slug</th><th>Uses</th><th></th></tr></thead>
          <tbody>${rows
            .map(
              (t) => `<tr>
            <td>${esc(t.name_en)}</td><td dir="rtl">${esc(t.name_fa)}</td>
            <td class="adm-mono">${esc(t.slug)}</td><td>${t.count}</td>
            <td class="adm-row-actions"><form method="post" action="/admin/tags/${t.id}/delete" onsubmit="return confirm('Delete tag?')"><button type="submit">${icon('trash', { size: 15 })}</button></form></td>
          </tr>`
            )
            .join('')}</tbody>
        </table>
      </section>
      <section class="adm-card">
        <h2>Add tag</h2>
        <form method="post" action="/admin/tags" class="adm-stack">
          <label class="field"><span>English name</span><input type="text" name="name_en" required></label>
          <label class="field"><span>Persian name</span><input type="text" name="name_fa" required dir="rtl"></label>
          <button class="btn btn-primary" type="submit">${icon('plus', { size: 16 })} Add</button>
        </form>
      </section>
    </div>`,
  });
}

function subscribersPage({ rows, filters, counts, settings }) {
  return doc({
    title: 'Subscribers',
    active: 'subscribers',
    body: `<header class="adm-head">
      <div><h1>Subscribers</h1><p class="adm-sub">${counts.active} active · ${counts.pending} pending · ${counts.unsubscribed} unsubscribed</p></div>
      <a class="btn btn-ghost" href="/admin/subscribers/export.csv?status=${esc(filters.status)}&lang=${esc(filters.lang)}">${icon('download', { size: 16 })} Export CSV</a>
    </header>

    <form class="adm-filters" method="get" action="/admin/subscribers">
      <select name="status" onchange="this.form.submit()">
        ${['all', 'active', 'pending', 'unsubscribed'].map((s) => `<option value="${s}" ${filters.status === s ? 'selected' : ''}>${s}</option>`).join('')}
      </select>
      <select name="lang" onchange="this.form.submit()">
        <option value="">All languages</option>
        <option value="en" ${filters.lang === 'en' ? 'selected' : ''}>English</option>
        <option value="fa" ${filters.lang === 'fa' ? 'selected' : ''}>Persian</option>
      </select>
      <input type="search" name="q" value="${esc(filters.q || '')}" placeholder="Search email or name…">
      <button class="btn btn-ghost btn-sm" type="submit">Search</button>
    </form>

    <section class="adm-card adm-card-flush">
      <table class="adm-table adm-table-wide">
        <thead><tr><th>Email</th><th>Name</th><th>Lang</th><th>Interests</th><th>Status</th><th>Joined</th><th>Confirmed</th><th></th></tr></thead>
        <tbody>${rows
          .map(
            (s) => `<tr>
          <td>${esc(s.email)}</td>
          <td>${esc(s.first_name || '—')}</td>
          <td><span class="adm-badge">${s.lang.toUpperCase()}</span></td>
          <td class="adm-small">${esc(s.interests || '—')}</td>
          <td><span class="adm-status adm-status-${s.status === 'active' ? 'published' : s.status === 'pending' ? 'scheduled' : 'draft'}">${s.status}</span></td>
          <td class="adm-nowrap">${fmt(s.created_at)}</td>
          <td class="adm-nowrap">${fmt(s.confirmed_at)}</td>
          <td class="adm-row-actions">
            <form method="post" action="/admin/subscribers/${s.id}/delete" onsubmit="return confirm('Delete this subscriber and all their data?')">
              <button type="submit" title="Delete">${icon('trash', { size: 15 })}</button>
            </form>
          </td>
        </tr>`
          )
          .join('') || '<tr><td colspan="8" class="adm-empty">No subscribers yet.</td></tr>'}</tbody>
      </table>
    </section>
    <p class="adm-note">${icon('shield', { size: 15 })} Subscriber data is private. Export only for a legitimate, consent-based purpose — every email contains a one-click unsubscribe link.</p>`,
  });
}

function newsletterPage({ rows, sends, counts }) {
  return doc({
    title: 'Newsletter',
    active: 'newsletter',
    body: `<header class="adm-head"><div><h1>Newsletter</h1>
      <p class="adm-sub">${counts.en} English + ${counts.fa} Persian active subscribers. Sending goes through the queue, one email at a time.</p></div></header>

    <section class="adm-card adm-card-flush">
      <div class="adm-card-head"><h2>Published posts</h2></div>
      <table class="adm-table adm-table-wide">
        <thead><tr><th>Post</th><th>Lang</th><th>Published</th><th>Audience</th><th>Sent</th><th></th></tr></thead>
        <tbody>${rows
          .map(
            (p) => `<tr>
          <td><a href="/${p.lang}/blog/${encodeURIComponent(p.slug)}/" target="_blank" rel="noopener">${esc(p.title)}</a></td>
          <td><span class="adm-badge">${p.lang.toUpperCase()}</span></td>
          <td class="adm-nowrap">${fmt(p.published_at)}</td>
          <td>${p.lang === 'fa' ? counts.fa : counts.en} subscribers</td>
          <td>${p.newsletter_sent_at ? `<span class="adm-status adm-status-published">${fmt(p.newsletter_sent_at)}</span>` : '<span class="adm-muted">—</span>'}</td>
          <td class="adm-row-actions">
            <a href="/admin/newsletter/${p.id}/preview" title="Preview">${icon('eye', { size: 15 })}</a>
          </td>
        </tr>`
          )
          .join('') || '<tr><td colspan="6" class="adm-empty">Publish a post first.</td></tr>'}</tbody>
      </table>
    </section>

    <section class="adm-card adm-card-flush">
      <div class="adm-card-head"><h2>Send history</h2></div>
      <table class="adm-table">
        <thead><tr><th>When</th><th>Subject</th><th>Lang</th><th>Recipients</th><th>Status</th></tr></thead>
        <tbody>${sends
          .map(
            (s) => `<tr><td class="adm-nowrap">${fmt(s.created_at)}</td><td>${esc(s.subject)}</td>
          <td><span class="adm-badge">${s.lang.toUpperCase()}</span></td><td>${s.recipients}</td>
          <td><span class="adm-status adm-status-published">${esc(s.status)}</span></td></tr>`
          )
          .join('') || '<tr><td colspan="5" class="adm-empty">Nothing sent yet.</td></tr>'}</tbody>
      </table>
    </section>`,
  });
}

function newsletterPreview({ post, subject, htmlPreview, audience, alreadySent }) {
  return doc({
    title: 'Preview send',
    active: 'newsletter',
    body: `<header class="adm-head"><div><h1>Preview newsletter</h1><p class="adm-sub">${esc(post.title)} · ${audience} active subscribers in ${post.lang.toUpperCase()}</p></div></header>
    ${alreadySent ? `<p class="adm-alert adm-alert-warn">This post was already emailed on ${fmt(post.newsletter_sent_at)}. Sending again will reach the list a second time.</p>` : ''}
    <div class="adm-grid-preview">
      <div class="adm-preview-frame"><iframe title="Email preview" srcdoc="${esc(htmlPreview)}"></iframe></div>
      <aside class="adm-card">
        <h2>Send</h2>
        <p class="adm-sub">Subject: <strong>${esc(subject)}</strong></p>
        <form method="post" action="/admin/newsletter/send">
          <input type="hidden" name="post_id" value="${post.id}">
          <label class="check-line"><input type="checkbox" name="confirm" value="1" required> <span>I have reviewed the email and want to send it to ${audience} subscribers.</span></label>
          <button class="btn btn-primary btn-block" type="submit">${icon('send', { size: 16 })} Queue ${audience} emails</button>
        </form>
        <p class="hint">Emails are queued and delivered by the worker at ${config.mail.ratePerMinute}/minute with retries. Unsubscribe links are per subscriber.</p>
        <hr class="adm-sep">
        <h3 class="adm-h3">Send a test first</h3>
        <p class="adm-sub">One copy to yourself, with a working unsubscribe link. Nothing is marked as sent and no subscriber is touched.</p>
        <form method="post" action="/admin/newsletter/${post.id}/test" class="adm-stack">
          <label class="field"><span>Send to</span>
            <input type="email" name="email" value="${esc(config.admin.email)}" required>
          </label>
          <button class="btn btn-block" type="submit">${icon('send', { size: 15 })} Send test copy</button>
        </form>
        <p class="hint">In development (<code>MAIL_PROVIDER=outbox</code>) the message is written to <a href="/admin/outbox">the outbox</a> instead of being delivered.</p>
        <a class="btn btn-ghost btn-block btn-sm" href="/admin/newsletter">Cancel</a>
      </aside>
    </div>`,
  });
}

function queuePage({ rows, stats, filters }) {
  return doc({
    title: 'Email queue',
    active: 'queue',
    body: `<header class="adm-head"><div><h1>Email queue</h1>
      <p class="adm-sub">${stats.queued} queued · ${stats.sent} sent · ${stats.failed} failed · provider: ${esc(config.mail.provider)}</p></div>
      <form method="post" action="/admin/queue/process"><button class="btn btn-primary" type="submit">${icon('send', { size: 16 })} Process now</button></form>
    </header>
    <form class="adm-filters" method="get" action="/admin/queue">
      <select name="status" onchange="this.form.submit()">
        ${['all', 'queued', 'sent', 'failed'].map((s) => `<option value="${s}" ${filters.status === s ? 'selected' : ''}>${s}</option>`).join('')}
      </select>
    </form>
    <section class="adm-card adm-card-flush">
      <table class="adm-table adm-table-wide">
        <thead><tr><th>#</th><th>To</th><th>Subject</th><th>Kind</th><th>Status</th><th>Attempts</th><th>Scheduled</th><th>Sent</th><th>Error</th><th></th></tr></thead>
        <tbody>${rows
          .map(
            (m) => `<tr>
          <td>${m.id}</td><td>${esc(m.to_email)}</td><td class="adm-clip">${esc(m.subject)}</td>
          <td><span class="adm-badge">${esc(m.kind)}</span></td>
          <td><span class="adm-status adm-status-${m.status === 'sent' ? 'published' : m.status === 'failed' ? 'draft' : 'scheduled'}">${m.status}</span></td>
          <td>${m.attempts}/${m.max_attempts}</td>
          <td class="adm-nowrap">${fmt(m.scheduled_at)}</td>
          <td class="adm-nowrap">${fmt(m.sent_at)}</td>
          <td class="adm-small adm-error">${esc(m.last_error || '')}</td>
          <td class="adm-row-actions">${m.status === 'failed' ? `<form method="post" action="/admin/queue/${m.id}/retry"><button title="Retry">${icon('queue', { size: 15 })}</button></form>` : ''}</td>
        </tr>`
          )
          .join('') || '<tr><td colspan="10" class="adm-empty">Queue is empty.</td></tr>'}</tbody>
      </table>
    </section>`,
  });
}

function messagesPage({ rows }) {
  return doc({
    title: 'Messages',
    active: 'messages',
    body: `<header class="adm-head"><div><h1>Contact messages</h1><p class="adm-sub">${rows.length} message(s).</p></div></header>
    <div class="adm-msg-list">
      ${rows
        .map(
          (m) => `<article class="adm-card adm-msg ${m.status === 'new' ? 'is-new' : ''}">
        <div class="adm-msg-head">
          <div><strong>${esc(m.name)}</strong> <span class="adm-muted">&lt;${esc(m.email)}&gt;</span></div>
          <div class="adm-msg-meta">
            <span class="adm-badge">${esc(m.lang || '—')}</span>
            <span class="adm-nowrap">${fmt(m.created_at)}</span>
            <form method="post" action="/admin/messages/${m.id}/delete" onsubmit="return confirm('Delete message?')"><button title="Delete">${icon('trash', { size: 15 })}</button></form>
          </div>
        </div>
        <p class="adm-msg-subject">${esc(m.subject || '(no subject)')}</p>
        <p class="adm-msg-body">${esc(m.message)}</p>
        <div class="adm-msg-foot">
          <a class="btn btn-ghost btn-sm" href="mailto:${esc(m.email)}?subject=Re: ${encodeURIComponent(m.subject || '')}">${icon('mail', { size: 15 })} Reply</a>
          ${m.status === 'new' ? `<form method="post" action="/admin/messages/${m.id}/read"><button class="btn btn-ghost btn-sm" type="submit">${icon('check', { size: 15 })} Mark read</button></form>` : ''}
        </div>
      </article>`
        )
        .join('') || '<p class="adm-empty">No messages yet.</p>'}
    </div>`,
  });
}

function mediaPage({ rows }) {
  return doc({
    title: 'Media',
    active: 'media',
    body: `<header class="adm-head"><div><h1>Media library</h1><p class="adm-sub">${rows.length} file(s). Uploads are stored in <code>data/uploads</code>.</p></div></header>
    <section class="adm-card">
      <h2>Upload</h2>
      <form method="post" action="/admin/media" enctype="multipart/form-data" class="adm-upload">
        <input type="file" name="file" accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml" required>
        <label class="field"><span>Alt text (EN)</span><input type="text" name="alt_en"></label>
        <label class="field"><span>Alt text (FA)</span><input type="text" name="alt_fa" dir="rtl"></label>
        <button class="btn btn-primary" type="submit">${icon('image', { size: 16 })} Upload</button>
      </form>
      <p class="hint">Max 8 MB. Images are served from <code>/uploads/…</code>; use the URL as a post cover or inside Markdown.</p>
    </section>
    <section class="adm-card">
      <h2>Files</h2>
      <div class="adm-media-grid">
        ${rows
          .map(
            (m) => `<figure class="adm-media-item">
          <img src="${esc(m.url)}" alt="${esc(m.alt_en || '')}" loading="lazy">
          <figcaption>
            <code class="adm-clip">${esc(m.url)}</code>
            <span class="adm-small">${Math.round((m.size || 0) / 1024)} KB</span>
            <form method="post" action="/admin/media/${m.id}/delete" onsubmit="return confirm('Delete file?')"><button title="Delete">${icon('trash', { size: 14 })}</button></form>
          </figcaption>
        </figure>`
          )
          .join('') || '<p class="adm-empty">No uploads yet.</p>'}
      </div>
    </section>`,
  });
}

function outboxPage({ rows }) {
  return doc({
    title: 'Outbox',
    active: 'outbox',
    body: `<header class="adm-head"><div><h1>Outbox (development)</h1>
      <p class="adm-sub">With <code>MAIL_PROVIDER=outbox</code> every email is written to <code>data/outbox/</code> instead of being delivered. Use the links below to walk through the double opt-in flow.</p></div></header>
    <section class="adm-card adm-card-flush">
      <table class="adm-table adm-table-wide">
        <thead><tr><th>#</th><th>To</th><th>Subject</th><th>Kind</th><th>Status</th><th>Sent</th><th></th></tr></thead>
        <tbody>${rows
          .map(
            (m) => `<tr>
          <td>${m.id}</td><td>${esc(m.to_email)}</td><td class="adm-clip">${esc(m.subject)}</td>
          <td><span class="adm-badge">${esc(m.kind)}</span></td>
          <td><span class="adm-status adm-status-${m.status === 'sent' ? 'published' : 'scheduled'}">${m.status}</span></td>
          <td class="adm-nowrap">${fmt(m.sent_at)}</td>
          <td class="adm-row-actions">
            ${extractLink(m.html) ? `<a href="${esc(extractLink(m.html))}" target="_blank" rel="noopener" title="Open contained link">${icon('external', { size: 15 })}</a>` : ''}
            <details><summary>${icon('eye', { size: 15 })}</summary><div class="adm-email-preview">${m.html}</div></details>
          </td>
        </tr>`
          )
          .join('') || '<tr><td colspan="7" class="adm-empty">No emails yet — subscribe on the site to generate one.</td></tr>'}</tbody>
      </table>
    </section>`,
  });
}

function extractLink(html) {
  const m = /href="([^"]*(?:confirm|unsubscribe)[^"]*)"/i.exec(html || '');
  return m ? m[1] : null;
}

function settingsPage({ settings, user }) {
  return doc({
    title: 'Settings',
    active: 'settings',
    body: `<header class="adm-head"><div><h1>Settings</h1><p class="adm-sub">Values here override the defaults stored in the database (env still wins for secrets).</p></div></header>
    <div class="adm-grid-2">
      <section class="adm-card">
        <h2>Site & newsletter</h2>
        <form method="post" action="/admin/settings" class="adm-stack">
          <label class="field"><span>Newsletter heading (EN)</span><input type="text" name="nl_title_en" value="${esc(settings.nl_title_en || 'Stay Connected')}"></label>
          <label class="field"><span>Newsletter heading (FA)</span><input type="text" name="nl_title_fa" value="${esc(settings.nl_title_fa || 'در ارتباط بمانیم')}" dir="rtl"></label>
          <label class="field"><span>Show subscriber count publicly?</span>
            <select name="show_subscriber_count">
              <option value="0" ${settings.show_subscriber_count !== '1' ? 'selected' : ''}>No (recommended until the list is real and large)</option>
              <option value="1" ${settings.show_subscriber_count === '1' ? 'selected' : ''}>Yes</option>
            </select>
          </label>
          <label class="field"><span>Contact notification email</span><input type="email" name="contact_email" value="${esc(settings.contact_email || config.person.email)}"></label>
          <button class="btn btn-primary" type="submit">${icon('check', { size: 16 })} Save</button>
        </form>
      </section>

      <section class="adm-card">
        <h2>Administrator</h2>
        <ul class="adm-kv">
          <li><span>Signed in as</span><strong>${esc(user.email)}</strong></li>
          <li><span>Mail provider</span><strong>${esc(config.mail.provider)}</strong></li>
          <li><span>Double opt-in</span><strong>${config.mail.doubleOptIn ? 'on' : 'off'} <em>(MAIL_DOUBLE_OPT_IN)</em></strong></li>
        </ul>
        <form method="post" action="/admin/password" class="adm-stack">
          <h3>Change password</h3>
          <label class="field"><span>Current password</span><input type="password" name="current" required autocomplete="current-password"></label>
          <label class="field"><span>New password (min 10 chars)</span><input type="password" name="next" required minlength="10" autocomplete="new-password"></label>
          <label class="field"><span>Repeat new password</span><input type="password" name="confirm" required minlength="10" autocomplete="new-password"></label>
          <button class="btn btn-primary" type="submit">Update password</button>
        </form>
      </section>
    </div>

    <section class="adm-card">
      <h2>Email deliverability checklist</h2>
      <p class="adm-sub">These live in DNS, not in the app — but the site is built to satisfy them.</p>
      <ul class="adm-checklist">
        <li><strong>SPF</strong> — authorise your sending provider in the domain's TXT record.</li>
        <li><strong>DKIM</strong> — publish the selector record your provider gives you (rotate yearly).</li>
        <li><strong>DMARC</strong> — start with <code>p=none</code>, monitor, then move to <code>quarantine</code>.</li>
        <li><strong>List-Unsubscribe</strong> — sent automatically with every campaign email.</li>
        <li><strong>Rate limiting</strong> — currently ${config.mail.ratePerMinute} messages/minute.</li>
      </ul>
    </section>`,
  });
}


/* ------------------------------------------------------------------ content */

const SECTIONS = [
  { key: 'profile', label: 'Profile', hint: 'Name, roles, bio, contact details and spoken languages.' },
  { key: 'stats', label: 'Hero figures', hint: 'The four numbers in the hero. Keep them countable, not estimates.' },
  { key: 'experience', label: 'Experience', hint: 'Timeline entries and the areas of responsibility list.' },
  { key: 'education', label: 'Education', hint: 'Degrees and the training / tools list.' },
];

function linesField(name, label, values, { hint = '', rows = 3 } = {}) {
  return `<label class="field"><span>${esc(label)}</span>
    ${hint ? `<small class="adm-hint">${esc(hint)}</small>` : ''}
    <textarea name="${name}" rows="${Math.max(rows, (values || []).length + 1)}" spellcheck="false">${esc((values || []).join('\n'))}</textarea>
  </label>`;
}

function textField(name, label, value, { type = 'text', dir = '', hint = '', placeholder = '' } = {}) {
  return `<label class="field"><span>${esc(label)}</span>
    ${hint ? `<small class="adm-hint">${esc(hint)}</small>` : ''}
    <input type="${type}" name="${name}" value="${esc(value || '')}"${dir ? ` dir="${dir}"` : ''}${placeholder ? ` placeholder="${esc(placeholder)}"` : ''}>
  </label>`;
}

function contentIndex({ status }) {
  const cards = SECTIONS.map((section) => {
    const bits = ['en', 'fa']
      .map((lang) => {
        const on = status[lang][section.key];
        return `<span class="adm-badge ${on ? 'is-on' : ''}">${lang.toUpperCase()} · ${on ? 'edited here' : 'from file'}</span>`;
      })
      .join(' ');
    return `<article class="adm-card">
      <h2>${esc(section.label)} ${bits}</h2>
      <p class="adm-sub">${esc(section.hint)}</p>
      <div class="adm-row">
        <a class="btn btn-sm" href="/admin/content/${section.key}?lang=en">Edit English</a>
        <a class="btn btn-sm" href="/admin/content/${section.key}?lang=fa">ویرایش فارسی</a>
      </div>
    </article>`;
  }).join('');

  return doc({
    title: 'Content',
    active: 'content',
    body: `<header class="adm-head"><div><h1>Content</h1><p class="adm-sub">These are the sections that change most often. The files in <code>content/</code> stay the baseline; saving here stores an override in the database and merges it on top.</p></div></header>
    <div class="adm-alert adm-alert-ok">
      <strong>How the overlay works:</strong> nothing is lost by experimenting — “Reset to file” deletes the override and the page returns to the text in <code>content/en.js</code> or <code>content/fa.js</code>.
    </div>
    <div class="adm-grid-2">${cards}</div>
    <section class="adm-card">
      <h2>Sections that stay in files</h2>
      <p class="adm-sub">Expertise pages, projects, the “Beyond Engineering” cards, About narrative, and the interface labels in <code>lib/i18n.js</code> are edited as files. Ask for an editor if you want them here too.</p>
      ${status.updatedAt.en || status.updatedAt.fa ? `<p class="adm-sub">Last save — EN: ${esc(status.updatedAt.en || '—')} · FA: ${esc(status.updatedAt.fa || '—')}</p>` : ''}
    </section>`,
  });
}

function contentEditor({ section, lang, values, isOverridden }) {
  const meta = SECTIONS.find((x) => x.key === section);
  const action = `/admin/content/${section}`;
  const head = `<header class="adm-head">
    <div><h1>${esc(meta.label)} — ${lang.toUpperCase()}</h1>
    <p class="adm-sub">${esc(meta.hint)}</p></div>
    <div class="adm-row">
      <a class="btn btn-sm" href="/admin/content/${section}?lang=${lang === 'en' ? 'fa' : 'en'}">${lang === 'en' ? 'ویرایش فارسی' : 'Edit English'}</a>
      <a class="btn btn-sm" href="/admin/content">All content</a>
    </div>
  </header>
  ${isOverridden ? `<p class="adm-alert adm-alert-ok">This section is currently overridden in the database.</p>` : `<p class="adm-alert">Showing the text from the content file. Saving will create an override.</p>`}`;

  const hidden = `<input type="hidden" name="lang" value="${lang}"><input type="hidden" name="section" value="${section}">`;
  const rtl = lang === 'fa' ? ' dir="rtl"' : '';
  let form = '';

  if (section === 'profile') {
    form = `<div class="adm-grid-2">
      <label class="field"><span>Full name</span><input type="text" name="name" value="${esc(values.name)}"${rtl}></label>
      <label class="field"><span>First name</span><input type="text" name="firstName" value="${esc(values.firstName)}"${rtl}></label>
      <label class="field"><span>Initials</span><input type="text" name="initials" value="${esc(values.initials)}" maxlength="4"${rtl}></label>
      <label class="field"><span>Location</span><input type="text" name="location" value="${esc(values.location)}"${rtl}></label>
      <label class="field"><span>Public email</span><input type="email" name="email" value="${esc(values.email)}"></label>
      <label class="field"><span>LinkedIn URL</span><input type="url" name="linkedin" value="${esc(values.linkedin)}"></label>
    </div>
    ${linesField('roles', 'Roles (one per line)', values.roles, { hint: 'Shown in the schema and in the About facts.' })}
    ${textField('eyebrow', 'Eyebrow line', values.eyebrow, { dir: lang === 'fa' ? 'rtl' : '', hint: 'The small line above the hero headline, separated by ·' })}
    <label class="field"><span>Short bio</span>
      <small class="adm-hint">One sentence, used in the meta description and the author box.</small>
      <textarea name="shortBio" rows="2"${rtl}>${esc(values.shortBio)}</textarea></label>
    <label class="field"><span>Photo alt text</span>
      <small class="adm-hint">Describe the photograph for screen readers and Google Images. Do not describe it as anything other than what it is.</small>
      <textarea name="photoAlt" rows="2"${rtl}>${esc(values.photoAlt)}</textarea></label>
    ${linesField('languages', 'Languages (one per line as "Name | Level")', (values.languages || []).map((l) => `${l.name} | ${l.level}`), {
      hint: 'Example: Persian | Native',
      rows: 4,
    })}`;
  }

  if (section === 'stats') {
    const rows = values.map(
      (s, i) => `<div class="adm-grid-2">
        <label class="field"><span>Figure ${i + 1}</span><input type="text" name="stat_value_${i}" value="${esc(s.value)}"${rtl}></label>
        <label class="field"><span>Label ${i + 1}</span><input type="text" name="stat_label_${i}" value="${esc(s.label)}"${rtl}></label>
      </div>`
    ).join('');
    form = `${rows}
      <p class="adm-sub">Use <code>auto</code> as a figure to print the number of published posts instead of a fixed value.</p>`;
  }

  if (section === 'experience') {
    const entries = values.entries
      .map(
        (e, i) => `<fieldset class="adm-fieldset">
        <legend>Entry ${i + 1}</legend>
        <div class="adm-grid-2">
          <label class="field"><span>Period</span><input type="text" name="exp_${i}_period" value="${esc(e.period)}"${rtl}></label>
          <label class="field"><span>Role</span><input type="text" name="exp_${i}_role" value="${esc(e.role)}"${rtl}></label>
          <label class="field"><span>Organisation</span><input type="text" name="exp_${i}_org" value="${esc(e.org || '')}"${rtl}></label>
          <label class="field"><span>Start date still unconfirmed?</span>
            <select name="exp_${i}_pending">
              <option value="0" ${e.pending ? '' : 'selected'}>No — period is final</option>
              <option value="1" ${e.pending ? 'selected' : ''}>Yes — show the “to confirm” chip</option>
            </select>
          </label>
        </div>
        <label class="field"><span>Summary</span><textarea name="exp_${i}_summary" rows="2"${rtl}>${esc(e.summary)}</textarea></label>
        ${linesField(`exp_${i}_points`, 'Points (one per line)', e.points, { rows: 4 })}
        <label class="adm-check"><input type="checkbox" name="exp_${i}_delete" value="1"> <span>Delete this entry</span></label>
      </fieldset>`
      )
      .join('');

    const areas = values.areas
      .map(
        (a, i) => `<fieldset class="adm-fieldset">
        <legend>Area ${i + 1}</legend>
        <div class="adm-grid-2">
          <label class="field"><span>Title</span><input type="text" name="area_${i}_title" value="${esc(a.title)}"${rtl}></label>
          <label class="field"><span>Body</span><input type="text" name="area_${i}_body" value="${esc(a.body)}"${rtl}></label>
        </div>
        <label class="adm-check"><input type="checkbox" name="area_${i}_delete" value="1"> <span>Delete this area</span></label>
      </fieldset>`
      )
      .join('');

    form = `<h2 class="adm-h3">Timeline</h2>${entries}
      <p class="adm-sub">To add an entry, save first, then use “Add entry” on the list.</p>
      <h2 class="adm-h3">Areas of responsibility</h2>${areas}`;
  }

  if (section === 'education') {
    const entries = values.entries
      .map(
        (e, i) => `<fieldset class="adm-fieldset">
        <legend>Qualification ${i + 1}</legend>
        <div class="adm-grid-2">
          <label class="field"><span>Degree</span><input type="text" name="edu_${i}_degree" value="${esc(e.degree)}"${rtl}></label>
          <label class="field"><span>Field</span><input type="text" name="edu_${i}_field" value="${esc(e.field)}"${rtl}></label>
          <label class="field"><span>Institution</span><input type="text" name="edu_${i}_institution" value="${esc(e.institution)}"${rtl}></label>
          <label class="field"><span>Period</span><input type="text" name="edu_${i}_period" value="${esc(e.period)}"${rtl}></label>
        </div>
        <label class="adm-check"><input type="checkbox" name="edu_${i}_delete" value="1"> <span>Delete this qualification</span></label>
      </fieldset>`
      )
      .join('');
    form = `${entries}
      ${linesField('courses', 'Training & tools (one per line)', values.courses, { hint: 'Course titles, tools and standards. Keep the original spelling of proper names.', rows: 5 })}`;
  }

  return doc({
    title: `Content · ${meta.label}`,
    active: 'content',
    body: `${head}
    <form method="post" action="${action}" class="adm-card adm-stack">
      ${hidden}
      ${form}
      <div class="adm-row">
        <button class="btn btn-primary" type="submit">${icon('check', { size: 16 })} Save ${lang.toUpperCase()} ${esc(meta.label.toLowerCase())}</button>
        <a class="btn" href="/admin/content">Cancel</a>
      </div>
    </form>
    <form method="post" action="/admin/content/${section}/reset" class="adm-card adm-stack">
      ${hidden}
      <h2>Reset to file</h2>
      <p class="adm-sub">Deletes the database override for this section in ${lang.toUpperCase()} and returns to the text in <code>content/${lang}.js</code>.</p>
      <button class="btn" type="submit">Reset ${lang.toUpperCase()} to file</button>
    </form>`,
  });
}


/* ---------------------------------------------------------------- analytics */
function analyticsPage({ days, kpis, daily, topPages, topPosts, byLang, sources, byStatus, recent, firstEvent }) {
  const max = Math.max(1, ...daily.map((d) => d.n));
  const W = 720;
  const H = 180;
  const gap = daily.length > 30 ? 1 : 3;
  const barW = Math.max(1.5, (W - gap * (daily.length - 1)) / Math.max(1, daily.length));

  const bars = daily
    .map((d, i) => {
      const h = Math.round((d.n / max) * (H - 26));
      const x = i * (barW + gap);
      const y = H - 22 - h;
      return `<g><rect x="${x.toFixed(1)}" y="${y}" width="${barW.toFixed(1)}" height="${Math.max(d.n ? 2 : 0, h)}" rx="1.5" class="adm-bar"></rect>
        <title>${esc(d.label)} — ${d.n} view${d.n === 1 ? '' : 's'}</title></g>`;
    })
    .join('');

  const labels = daily
    .map((d, i) => {
      const step = Math.ceil(daily.length / 6);
      if (i % step !== 0) return '';
      const x = i * (barW + gap) + barW / 2;
      return `<text x="${x.toFixed(1)}" y="${H - 6}" class="adm-bar-label" text-anchor="middle">${esc(d.short)}</text>`;
    })
    .join('');

  const spark = `<svg class="adm-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Page views per day for the last ${days} days">
    <line x1="0" y1="${H - 22}" x2="${W}" y2="${H - 22}" class="adm-bar-axis"></line>
    ${bars}${labels}
  </svg>`;

  const pct = (n) => (kpis.pageviews ? Math.round((n / kpis.pageviews) * 100) : 0);
  const langRows = byLang
    .map(
      (r) => `<li>
      <span class="adm-mini-bar"><i style="width:${pct(r.n)}%"></i></span>
      <span>${r.lang === 'fa' ? 'Persian' : r.lang === 'en' ? 'English' : 'Other / no prefix'}</span>
      <strong>${r.n}</strong>
      <small>${pct(r.n)}%</small>
    </li>`
    )
    .join('');

  const table = (head, rows, empty) =>
    `<table class="adm-table">
      <thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${rows || `<tr><td colspan="${head.length}" class="adm-empty">${empty}</td></tr>`}</tbody>
    </table>`;

  const rangeTab = (d, label) =>
    `<a class="adm-tab ${days === d ? 'is-active' : ''}" href="/admin/analytics?days=${d}">${label}</a>`;

  return doc({
    title: 'Analytics',
    active: 'analytics',
    body: `<header class="adm-head">
      <div><h1>Analytics</h1>
      <p class="adm-sub">First-party numbers, measured on your own server. No cookies, no IP addresses, no data leaves the box.</p></div>
      <div class="adm-tabs">${rangeTab(7, '7 days')}${rangeTab(30, '30 days')}${rangeTab(90, '90 days')}</div>
    </header>

    <div class="adm-stats">
      <div class="adm-stat"><span class="adm-stat-icon">${icon('eye', { size: 20 })}</span>
        <span class="adm-stat-value">${kpis.pageviews}</span><span class="adm-stat-label">Page views</span></div>
      <div class="adm-stat"><span class="adm-stat-icon">${icon('layers', { size: 20 })}</span>
        <span class="adm-stat-value">${kpis.pages}</span><span class="adm-stat-label">Distinct pages</span></div>
      <div class="adm-stat tone-teal"><span class="adm-stat-icon">${icon('file', { size: 20 })}</span>
        <span class="adm-stat-value">${kpis.postViews}</span><span class="adm-stat-label">Article reads</span></div>
      <div class="adm-stat ${kpis.errors ? 'tone-red' : ''}"><span class="adm-stat-icon">${icon('shield', { size: 20 })}</span>
        <span class="adm-stat-value">${kpis.errors}</span><span class="adm-stat-label">Error responses</span></div>
      <div class="adm-stat"><span class="adm-stat-icon">${icon('clock', { size: 20 })}</span>
        <span class="adm-stat-value">${kpis.avgMs}<small>ms</small></span><span class="adm-stat-label">Avg. response</span></div>
      <div class="adm-stat tone-teal"><span class="adm-stat-icon">${icon('mail', { size: 20 })}</span>
        <span class="adm-stat-value">${kpis.subscribers}</span><span class="adm-stat-label">New subscribers</span></div>
      <div class="adm-stat"><span class="adm-stat-icon">${icon('check', { size: 20 })}</span>
        <span class="adm-stat-value">${kpis.confirmed}</span><span class="adm-stat-label">Confirmed opt-ins</span></div>
      <div class="adm-stat"><span class="adm-stat-icon">${icon('logout', { size: 20 })}</span>
        <span class="adm-stat-value">${kpis.unsubscribed}</span><span class="adm-stat-label">Unsubscribes</span></div>
    </div>

    <section class="adm-card">
      <div class="adm-card-head"><h2>Page views per day</h2><span class="adm-muted">peak ${max} · last ${days} days</span></div>
      ${spark}
    </section>

    <div class="adm-grid-2">
      <section class="adm-card">
        <div class="adm-card-head"><h2>Top pages</h2><a href="/admin/posts">Posts →</a></div>
        ${table(
          ['Path', 'Views', 'Avg'],
          topPages
            .map(
              (r) => `<tr><td class="adm-mono"><a href="${esc(r.path)}" target="_blank" rel="noopener">${esc(r.path)}</a></td>
              <td>${r.n}</td><td class="adm-muted">${r.avgMs}ms</td></tr>`
            )
            .join(''),
          'No traffic recorded in this range yet.'
        )}
      </section>

      <section class="adm-card">
        <div class="adm-card-head"><h2>Most-read articles</h2><a href="/admin/posts">All posts →</a></div>
        ${table(
          ['Article', 'Lang', 'Reads'],
          topPosts
            .map(
              (r) => `<tr><td><a href="/admin/posts/${r.id}/edit">${esc(r.title)}</a></td>
              <td><span class="adm-badge">${r.lang.toUpperCase()}</span></td>
              <td>${r.reads}</td></tr>`
            )
            .join(''),
          'No article reads in this range yet.'
        )}
        <p class="adm-hint">Reads count unique-ish views; crawlers and previews are excluded at request time.</p>
      </section>

      <section class="adm-card">
        <div class="adm-card-head"><h2>Language split</h2></div>
        <ul class="adm-mini-list">${langRows || '<li class="adm-empty">Nothing yet.</li>'}</ul>
      </section>

      <section class="adm-card">
        <div class="adm-card-head"><h2>Where people come from</h2></div>
        ${table(
          ['Referrer', 'Visits'],
          sources.map((r) => `<tr><td class="adm-mono">${r.ref === 'direct' ? 'direct / none' : esc(r.ref)}</td><td>${r.n}</td></tr>`).join(''),
          'No referrers recorded yet.'
        )}
        <p class="adm-hint">Only the referring site's hostname is stored — never the full URL and never an IP address.</p>
      </section>

      <section class="adm-card">
        <div class="adm-card-head"><h2>Response codes</h2></div>
        ${table(
          ['Status', 'Count'],
          byStatus.map((r) => `<tr><td>${r.status}</td><td>${r.n}</td></tr>`).join(''),
          'Nothing recorded.'
        )}
      </section>

      <section class="adm-card">
        <div class="adm-card-head"><h2>Recent activity</h2></div>
        ${table(
          ['When', 'Event', 'Path'],
          recent
            .map(
              (r) => `<tr><td class="adm-nowrap adm-muted">${fmt(r.created_at)}</td>
              <td><span class="adm-badge">${esc(r.type)}${r.type === 'request' && r.status ? ` · ${r.status}` : ''}</span></td>
              <td class="adm-mono adm-truncate">${esc(r.path || '—')}</td></tr>`
            )
            .join(''),
          'No events yet.'
        )}
      </section>
    </div>

    <p class="adm-hint adm-foot-note">${icon('lock', { size: 14 })} Data lives in <code>data/site.db</code> → <code>events</code>. Raw request rows are pruned after 180 days.${firstEvent ? ` Oldest record on file: ${fmt(firstEvent.created_at)}.` : ''} Google Analytics is optional and off by default; if you enable it, add the measurement ID in <code>.env</code>.</p>`,
  });
}

module.exports = {
  setUser,
  loginPage, dashboard, postsList, postForm, categoriesPage, tagsPage,
  subscribersPage, newsletterPage, newsletterPreview, queuePage, messagesPage,
  mediaPage, outboxPage, settingsPage, contentIndex, contentEditor, analyticsPage,
};
