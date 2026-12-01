'use strict';
/** Blog index and article template. */
const config = require('../lib/config');
const { t, url, num} = require('../lib/i18n');
const { esc } = require('../lib/markdown');
const { icon } = require('./icons');
const { layout, breadcrumbs, postCard, formatDate, newsletterBand, postHref } = require('./layout');
const seo = require('../lib/seo');

function searchBox(lang, value = '') {
  return `<form class="blog-search" action="/${lang}/blog/" method="get" role="search">
    <label class="sr-only" for="blog-q">${esc(t(lang, 'common.search'))}</label>
    <span class="search-icon">${icon('search', { size: 17 })}</span>
    <input id="blog-q" type="search" name="q" value="${esc(value)}" placeholder="${esc(t(lang, 'common.searchPlaceholder'))}">
    <button type="submit" class="btn btn-primary btn-sm">${esc(t(lang, 'common.search'))}</button>
  </form>`;
}

function categoryChips(lang, categories, active) {
  const all = `<a class="chip${!active ? ' is-active' : ''}" href="/${lang}/blog/">${esc(t(lang, 'common.all'))}</a>`;
  return `<div class="chip-row chip-row-filters">${all}${categories
    .map(
      (cat) => `<a class="chip${active === cat.slug ? ' is-active' : ''}" href="/${lang}/blog/?category=${esc(cat.slug)}">${esc(cat.name)}</a>`
    )
    .join('')}</div>`;
}

function blogIndex({ lang, posts, featured, popular, categories, activeCategory, query, page, totalPages, total }) {
  const isFa = lang === 'fa';
  const path = `/${lang}/blog/`;
  const catName = activeCategory ? (categories.find((c) => c.slug === activeCategory) || {}).name : null;

  const listing = posts.length
    ? `<div class="post-grid">${posts.map((p) => postCard(lang, p)).join('')}</div>
       ${
         totalPages > 1
           ? `<nav class="pagination" aria-label="${esc(isFa ? 'صفحه‌بندی' : 'Pagination')}">
          ${
            page > 1
              ? `<a class="page-btn" href="/${lang}/blog/?page=${page - 1}${activeCategory ? `&category=${activeCategory}` : ''}${query ? `&q=${encodeURIComponent(query)}` : ''}">${icon(isFa ? 'arrowRight' : 'arrowLeft', { size: 16 })} ${esc(t(lang, 'common.prev'))}</a>`
              : ''
          }
          <span class="page-status">${esc(t(lang, 'common.page'))} ${num(page, lang)} ${esc(t(lang, 'common.of'))} ${num(totalPages, lang)}</span>
          ${
            page < totalPages
              ? `<a class="page-btn" href="/${lang}/blog/?page=${page + 1}${activeCategory ? `&category=${activeCategory}` : ''}${query ? `&q=${encodeURIComponent(query)}` : ''}">${esc(t(lang, 'common.next'))} ${icon(isFa ? 'arrowLeft' : 'arrowRight', { size: 16 })}</a>`
              : ''
          }
        </nav>`
           : ''
       }`
    : `<div class="empty-state">
        <div class="empty-icon">${icon('book', { size: 30 })}</div>
        <h3>${esc(t(lang, 'blog.emptyTitle'))}</h3>
        <p>${esc(t(lang, 'blog.emptyBody'))}</p>
        <a class="btn btn-primary" href="${url(lang, 'newsletter')}">${icon('mail', { size: 16 })} ${esc(t(lang, 'nav.subscribe'))}</a>
      </div>`;

  const featuredBlock = featured
    ? `<a class="featured-post" href="${postHref(lang, featured.slug)}" data-reveal>
        <div class="featured-media">
          ${
            featured.cover_image
              ? `<img src="${esc(featured.cover_image)}" alt="${esc(featured.cover_alt || featured.title)}" width="1200" height="630" fetchpriority="high" decoding="async">`
              : `<div class="featured-fallback">${icon('file', { size: 40 })}</div>`
          }
        </div>
        <div class="featured-body">
          <p class="eyebrow">${icon('star', { size: 14 })} ${esc(t(lang, 'blog.featured'))}</p>
          <h2>${esc(featured.title)}</h2>
          <p class="featured-excerpt">${esc(featured.excerpt || '')}</p>
          <div class="card-meta">
            ${featured.category_name ? `<span class="pill">${esc(featured.category_name)}</span>` : ''}
            <span class="meta-item">${icon('calendar', { size: 14 })} ${esc(formatDate(featured.published_at, lang))}</span>
            <span class="meta-item">${icon('clock', { size: 14 })} ${num(featured.reading_time, lang)} ${esc(t(lang, 'common.min'))}</span>
          </div>
          <span class="btn btn-primary btn-sm read-btn">${esc(t(lang, 'common.readArticle'))} ${icon(isFa ? 'arrowLeft' : 'arrowRight', { size: 15 })}</span>
        </div>
      </a>`
    : '';

  const content = `
<header class="page-head page-head-blog">
  <div class="container">
    ${breadcrumbs(lang, [
      { label: t(lang, 'seo.breadcrumbHome'), href: url(lang, 'home') },
      { label: t(lang, 'nav.blog'), href: path },
    ])}
    <p class="eyebrow">${esc(t(lang, 'blog.eyebrow'))}</p>
    <h1>${esc(t(lang, 'blog.title'))}</h1>
    <p class="page-lead">${esc(t(lang, 'blog.lead'))}</p>
    <div class="blog-head-tools">
      ${searchBox(lang, query || '')}
      <p class="muted small">${num(total, lang)} ${esc(t(lang, 'blog.postsCount'))}${catName ? ` · ${esc(t(lang, 'blog.filterBy'))}: ${esc(catName)}` : ''}</p>
    </div>
  </div>
</header>

<section class="section">
  <div class="container blog-layout">
    <div class="blog-main">
      ${featuredBlock}
      ${categoryChips(lang, categories, activeCategory)}
      ${catName || query ? `<div class="filter-note">${icon('filter', { size: 15 })} ${esc(t(lang, 'blog.filterBy'))}: <strong>${esc(catName || query)}</strong> <a href="/${lang}/blog/">${esc(t(lang, 'blog.clear'))} ✕</a></div>` : ''}
      ${listing}
    </div>

    <aside class="blog-side">
      <div class="side-card">
        <h2 class="side-card-title">${esc(t(lang, 'blog.topics'))}</h2>
        <ul class="side-links side-links-cats">
          ${categories
            .map(
              (cat) => `<li><a href="/${lang}/blog/?category=${esc(cat.slug)}" class="${activeCategory === cat.slug ? 'is-active' : ''}">
            <span>${esc(cat.name)}</span><span class="count">${num(cat.count, lang)}</span>
          </a></li>`
            )
            .join('')}
        </ul>
      </div>

      ${
        popular.length
          ? `<div class="side-card">
        <h2 class="side-card-title">${esc(t(lang, 'blog.popular'))}</h2>
        <ol class="side-posts side-posts-num">
          ${popular
            .map(
              (p) => `<li><a href="${postHref(lang, p.slug)}">
              <span class="side-post-title">${esc(p.title)}</span>
              <span class="side-post-meta">${icon('eye', { size: 13 })} ${num(p.views, lang)} · ${num(p.reading_time, lang)} ${esc(t(lang, 'common.min'))}</span>
            </a></li>`
            )
            .join('')}
        </ol>
      </div>`
          : ''
      }

      <div class="side-card side-card-nl">
        <h2 class="side-card-title">${esc(t(lang, 'blog.newsletterTitle'))}</h2>
        <p class="small">${esc(t(lang, 'blog.newsletterLead'))}</p>
        <form class="mini-nl" method="post" action="/api/newsletter/subscribe" data-newsletter-form data-lang="${lang}">
          <input type="hidden" name="lang" value="${lang}">
          <input type="hidden" name="source" value="blog-sidebar">
          <input type="hidden" name="compact" value="1">
          <label class="sr-only" for="mini-email">${esc(t(lang, 'newsletter.emailLabel'))}</label>
          <input id="mini-email" type="email" name="email" required placeholder="${esc(t(lang, 'newsletter.emailLabel'))}" inputmode="email">
          <button class="btn btn-primary btn-block btn-sm" type="submit">${esc(t(lang, 'newsletter.submit'))}</button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </aside>
  </div>
</section>
${newsletterBand(lang, { source: 'blog' })}
`;

  const title = catName
    ? isFa
      ? `${catName} — یادداشت‌های محمد مردانی کرانی`
      : `${catName} — Notes by Mohammad Mardani Korani`
    : isFa
      ? 'یادداشت‌ها، ایده‌ها و دیدگاه‌ها — محمد مردانی کرانی'
      : 'Notes, Ideas & Perspectives — Mohammad Mardani Korani';

  return layout({
    lang,
    page: 'blog',
    title,
    description: isFa
      ? 'یادداشت‌های محمد مردانی کرانی دربارهٔ مهندسی، فناوری، برنامه‌نویسی، کسب‌وکار، کتاب‌ها و ایده‌ها.'
      : 'Notes by Mohammad Mardani Korani on engineering, technology, programming, business, books and ideas.',
    canonicalPath: path,
    noindex: Boolean(query) || page > 1,
    jsonLd: [
      seo.graph([
        seo.person(lang),
        seo.website(lang),
        seo.breadcrumb(lang, [
          { label: t(lang, 'seo.breadcrumbHome'), href: `/${lang}/` },
          { label: t(lang, 'nav.blog'), href: path },
        ]),
        {
          '@type': 'Blog',
          '@id': `${config.siteUrl}${path}#blog`,
          name: t(lang, 'blog.title'),
          description: t(lang, 'blog.lead'),
          url: config.siteUrl + path,
          inLanguage: lang,
          publisher: { '@id': seo.PERSON_ID },
          blogPost: posts.slice(0, 10).map((p) => ({
            '@type': 'BlogPosting',
            headline: p.title,
            url: `${config.siteUrl}${postHref(lang, p.slug)}`,
            datePublished: seo.isoDate(p.published_at),
          })),
        },
      ]),
    ],
    content,
  });
}

function postPage({ lang, post, html, toc, related, prev, next, tags, alternates = null }) {
  const isFa = lang === 'fa';
  const path = postHref(lang, post.slug);
  const shareUrl = encodeURIComponent(config.siteUrl + path);
  const shareTitle = encodeURIComponent(post.title);

  const tocBlock = toc.length >= 3
    ? `<nav class="toc" aria-label="${esc(t(lang, 'blog.tocTitle'))}">
        <p class="toc-title">${esc(t(lang, 'blog.tocTitle'))}</p>
        <ol>${toc.map((h) => `<li class="toc-l${h.level}"><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ol>
      </nav>`
    : '';

  const content = `
<article class="post">
  <header class="post-head">
    <div class="container narrow">
      ${breadcrumbs(lang, [
        { label: t(lang, 'seo.breadcrumbHome'), href: url(lang, 'home') },
        { label: t(lang, 'nav.blog'), href: url(lang, 'blog') },
        { label: post.title, href: path },
      ])}
      <div class="card-meta">
        ${post.category_name ? `<a class="pill" href="/${lang}/blog/?category=${esc(post.category_slug)}">${esc(post.category_name)}</a>` : ''}
        <span class="meta-item">${icon('calendar', { size: 14 })} <time datetime="${esc((post.published_at || '').slice(0, 10))}">${esc(formatDate(post.published_at, lang))}</time></span>
        <span class="meta-item">${icon('clock', { size: 14 })} ${num(post.reading_time, lang)} ${esc(t(lang, 'common.min'))}</span>
        ${post.updated_at && post.updated_at !== post.published_at ? `<span class="meta-item">${icon('edit', { size: 14 })} ${esc(t(lang, 'common.updated'))}: ${esc(formatDate(post.updated_at, lang))}</span>` : ''}
      </div>
      <h1>${esc(post.title)}</h1>
      ${post.subtitle ? `<p class="post-subtitle">${esc(post.subtitle)}</p>` : ''}
      <div class="post-author-row">
        <img src="/images/avatar-320.jpg" width="44" height="44" alt="${esc(isFa ? 'محمد مردانی کرانی' : 'Mohammad Mardani Korani')}" loading="lazy" class="avatar-round avatar-sm">
        <div>
          <p class="post-author-name">${esc(isFa ? 'محمد مردانی کرانی' : 'Mohammad Mardani Korani')}</p>
          <p class="post-author-role">${esc(t(lang, 'home.eyebrow'))}</p>
        </div>
      </div>
    </div>
  </header>

  ${
    post.cover_image
      ? `<div class="container post-cover">
      <img src="${esc(post.cover_image)}" alt="${esc(post.cover_alt || post.title)}" width="1200" height="630" fetchpriority="high" decoding="async">
    </div>`
      : ''
  }

  <div class="container post-layout">
    <div class="post-body">
      <div class="prose prose-article">${html}</div>

      ${
        tags && tags.length
          ? `<div class="post-tags">
          <span class="post-tags-label">${icon('tag', { size: 15 })} ${esc(t(lang, 'common.tags'))}</span>
          ${tags.map((tag) => `<a class="chip chip-sm" href="/${lang}/blog/?tag=${esc(tag.slug)}">${esc(tag.name)}</a>`).join('')}
        </div>`
          : ''
      }

      <div class="post-share">
        <span class="post-share-label">${icon('share', { size: 16 })} ${esc(t(lang, 'common.share'))}</span>
        <a class="share-btn" href="https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}" target="_blank" rel="noopener">X</a>
        <a class="share-btn" href="https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}" target="_blank" rel="noopener">LinkedIn</a>
        <a class="share-btn" href="https://t.me/share/url?url=${shareUrl}&text=${shareTitle}" target="_blank" rel="noopener">Telegram</a>
        <a class="share-btn" href="https://wa.me/?text=${shareTitle}%20${shareUrl}" target="_blank" rel="noopener">WhatsApp</a>
        <button class="share-btn" type="button" data-copy-link data-copied-label="${esc(t(lang, 'common.copied'))}">${icon('link', { size: 14 })} <span>${esc(t(lang, 'common.copyLink'))}</span></button>
      </div>

      <div class="author-box">
        <img src="/images/portrait-360.jpg" width="88" height="88" alt="${esc(isFa ? 'محمد مردانی کرانی' : 'Mohammad Mardani Korani')}" loading="lazy" class="avatar-round avatar-lg">
        <div>
          <p class="eyebrow">${esc(t(lang, 'blog.authorCard'))}</p>
          <h2 class="author-name">${esc(isFa ? 'محمد مردانی کرانی' : 'Mohammad Mardani Korani')}</h2>
          <p class="author-bio">${
            isFa
              ? 'مهندس برق، مدیر فناوری اطلاعات و عضو هیئت مدیره. می‌نویسم چون توضیح دادن، سریع‌ترین راه فهمیدن است.'
              : 'Electrical engineer, IT manager and board member. I write because explaining something is the fastest way to find out whether I understand it.'
          }</p>
          <div class="author-links">
            <a href="${url(lang, 'about')}">${esc(t(lang, 'nav.about'))}</a>
            <a href="${esc(config.person.linkedin)}" target="_blank" rel="noopener me">LinkedIn</a>
          </div>
        </div>
      </div>

      <nav class="post-nav">
        ${prev ? `<a class="post-nav-link" href="${postHref(lang, prev.slug)}">
          <span class="post-nav-label">${icon(isFa ? 'arrowRight' : 'arrowLeft', { size: 15 })} ${esc(t(lang, 'common.prev'))}</span>
          <span class="post-nav-title">${esc(prev.title)}</span>
        </a>` : '<span></span>'}
        ${next ? `<a class="post-nav-link post-nav-next" href="${postHref(lang, next.slug)}">
          <span class="post-nav-label">${esc(t(lang, 'common.next'))} ${icon(isFa ? 'arrowLeft' : 'arrowRight', { size: 15 })}</span>
          <span class="post-nav-title">${esc(next.title)}</span>
        </a>` : '<span></span>'}
      </nav>
    </div>

    <aside class="post-side">
      ${tocBlock}
      <div class="side-card side-card-nl">
        <h2 class="side-card-title">${esc(t(lang, 'blog.newsletterTitle'))}</h2>
        <p class="small">${esc(t(lang, 'blog.newsletterLead'))}</p>
        <form class="mini-nl" method="post" action="/api/newsletter/subscribe" data-newsletter-form data-lang="${lang}">
          <input type="hidden" name="lang" value="${lang}">
          <input type="hidden" name="source" value="post">
          <input type="hidden" name="compact" value="1">
          <label class="sr-only" for="post-nl-email">${esc(t(lang, 'newsletter.emailLabel'))}</label>
          <input id="post-nl-email" type="email" name="email" required placeholder="${esc(t(lang, 'newsletter.emailLabel'))}" inputmode="email">
          <button class="btn btn-primary btn-block btn-sm" type="submit">${esc(t(lang, 'newsletter.submit'))}</button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </aside>
  </div>
</article>

${
  related.length
    ? `<section class="section section-related">
    <div class="container">
      <h2 class="block-title">${esc(t(lang, 'common.related'))}</h2>
      <div class="post-grid">${related.map((p) => postCard(lang, p)).join('')}</div>
    </div>
  </section>`
    : ''
}
${newsletterBand(lang, { source: 'post' })}
`;

  return layout({
    lang,
    page: 'post',
    title: post.seo_title || `${post.title} — ${isFa ? 'محمد مردانی کرانی' : 'Mohammad Mardani Korani'}`,
    /* Search engines truncate around 160 characters; clamp at the source so the
       snippet is never cut mid-word by Google. */
    description: (() => {
      const raw = String(post.seo_description || post.excerpt || '').replace(/\s+/g, ' ').trim();
      if (raw.length <= 158) return raw;
      const cut = raw.slice(0, 158);
      return cut.replace(/\s+\S*$/, '') + '…';
    })(),
    canonicalPath: path,
    ogImage: post.cover_image || undefined,
    ogType: 'article',
    alternates,
    jsonLd: [
      seo.graph([
        seo.person(lang),
        seo.website(lang),
        seo.breadcrumb(lang, [
          { label: t(lang, 'seo.breadcrumbHome'), href: `/${lang}/` },
          { label: t(lang, 'nav.blog'), href: `/${lang}/blog/` },
          { label: post.title, href: path },
        ]),
        seo.blogPosting({ lang, post, path }),
      ]),
    ],
    content,
  });
}

module.exports = { blogIndex, postPage };
