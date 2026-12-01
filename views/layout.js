'use strict';
/** Page shell: <head> with full SEO, sticky glass header, footer, newsletter blocks. */
const config = require('../lib/config');
const contentStore = require('../lib/content');
const { t, url, absUrl, switchLangPath, ROUTES, num} = require('../lib/i18n');
const { esc } = require('../lib/markdown');
const { icon } = require('./icons');

const NAV = ['home', 'about', 'experience', 'expertise', 'projects', 'beyond', 'blog', 'contact'];

/** Post URLs are slug-based and slugs may be Persian, so always percent-encode. */
const postHref = (lang, slug) => `/${lang}/blog/${encodeURIComponent(slug)}/`;

/** Absolute URL for a site-relative path. */
const abs = (p) => (p.startsWith('http') ? p : config.siteUrl + p);

function head({
  lang,
  title,
  description,
  canonicalPath,
  ogImage,
  ogType = 'website',
  noindex = false,
  jsonLd = [],
  alternates = null,
  extraHead = '',
}) {
  const dir = lang === 'fa' ? 'rtl' : 'ltr';
  const alts = alternates || {
    en: switchLangPath(canonicalPath, 'en'),
    fa: switchLangPath(canonicalPath, 'fa'),
  };
  const image = abs(ogImage || `/images/og-cover-${lang}.jpg`);
  const siteName = lang === 'fa' ? 'محمد مردانی کرانی' : 'Mohammad Mardani Korani';
  const robots = noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1';

  /* Metadata hygiene, applied once for every page rather than page by page:
     - titles above ~70 characters drop the site-name suffix (Google truncates
       the tail first, and the brand is already in og:site_name + canonical);
     - descriptions are clamped at 158 characters on a word boundary. */
  let pageTitle = String(title || '');
  /* Two suffix styles exist (" — Name" and " | Name"); drop whichever applies
     once the title gets long enough to be truncated in search results. */
  for (const suffix of [` — ${siteName}`, ` | ${siteName}`]) {
    if (pageTitle.length > 62 && pageTitle.endsWith(suffix)) pageTitle = pageTitle.slice(0, -suffix.length);
  }
  let pageDesc = String(description || '').replace(/\s+/g, ' ').trim();
  if (pageDesc.length > 158) pageDesc = pageDesc.slice(0, 158).replace(/\s+\S*$/, '') + '…';
  const ga = config.analytics.ga4Id;

  return `<!doctype html>
<html lang="${lang}" dir="${dir}" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(pageDesc)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${abs(canonicalPath)}">
<link rel="alternate" hreflang="en" href="${abs(alts.en)}">
<link rel="alternate" hreflang="fa" href="${abs(alts.fa)}">
<link rel="alternate" hreflang="x-default" href="${abs(alts.en)}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${esc(siteName)}">
<meta property="og:locale" content="${lang === 'fa' ? 'fa_IR' : 'en_US'}">
<meta property="og:locale:alternate" content="${lang === 'fa' ? 'en_US' : 'fa_IR'}">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(pageDesc)}">
<meta property="og:url" content="${abs(canonicalPath)}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(siteName)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(pageTitle)}">
<meta name="twitter:description" content="${esc(pageDesc)}">
<meta name="twitter:image" content="${image}">
<meta name="author" content="Mohammad Mardani Korani">
${config.verification.google ? `<meta name="google-site-verification" content="${esc(config.verification.google)}">` : ''}
${config.verification.bing ? `<meta name="msvalidate.01" content="${esc(config.verification.bing)}">` : ''}
<meta name="theme-color" content="#070b14" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#f8fafc" media="(prefers-color-scheme: light)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/images/avatar-320.jpg">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="alternate" type="application/rss+xml" title="Mohammad Mardani Korani — RSS" href="/${lang}/feed.xml">
<link rel="preload" href="/fonts/${lang === 'fa' ? 'Vazirmatn-Regular' : 'inter-latin-400-normal'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/main.css">
<script>
  (function(){document.documentElement.classList.add('js');try{
    var s = localStorage.getItem('mm-theme');
    var d = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', s || d);
  }catch(e){}})();
</script>
${jsonLd.map((obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`).join('\n')}
${ga ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(ga)}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${esc(ga)}',{anonymize_ip:true});</script>` : ''}
${extraHead}
</head>`;
}

function header(lang, { page = '', currentPath = '', subscriber = false, alts = null } = {}) {
  const other = lang === 'fa' ? 'en' : 'fa';
  const alternates = alts || { en: switchLangPath(currentPath, 'en'), fa: switchLangPath(currentPath, 'fa') };
  const navLinks = NAV.map((key) => {
    const active = page === key;
    return `<li><a class="nav-link${active ? ' is-active' : ''}" href="${url(lang, key)}"${active ? ' aria-current="page"' : ''}>${esc(t(lang, `nav.${key}`))}</a></li>`;
  }).join('');

  return `<a class="skip-link" href="#main">${esc(t(lang, 'common.skipToContent'))}</a>
<header class="site-header" id="site-header">
  <div class="header-inner container">
    <a class="brand" href="${url(lang, 'home')}" aria-label="${esc(lang === 'fa' ? 'محمد مردانی کرانی — خانه' : 'Mohammad Mardani Korani — home')}">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="38" height="38" role="img" aria-hidden="true">
          <defs><linearGradient id="bm" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#5eead4"/><stop offset="1" stop-color="#38bdf8"/>
          </linearGradient></defs>
          <rect x="1.5" y="1.5" width="37" height="37" rx="11" fill="none" stroke="url(#bm)" stroke-width="1.6" opacity=".55"/>
          <path d="M11 27V14l9 7 9-7v13" fill="none" stroke="url(#bm)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </span>
      <span class="brand-text">
        <span class="brand-name">${esc(lang === 'fa' ? 'محمد مردانی کرانی' : 'Mohammad Mardani')}</span>
        <span class="brand-sub">${esc(lang === 'fa' ? 'مهندس برق · مدیر فناوری' : 'Engineer · Technology Leader')}</span>
      </span>
    </a>

    <nav class="main-nav" aria-label="${esc(lang === 'fa' ? 'منوی اصلی' : 'Main navigation')}">
      <ul>${navLinks}</ul>
    </nav>

    <div class="header-actions">
      <a class="icon-btn header-search" href="${url(lang, 'search')}" aria-label="${esc(t(lang, 'nav.search'))}" title="${esc(t(lang, 'nav.search'))}">${icon('search', { size: 18 })}</a>
      <div class="lang-switch" role="group" aria-label="${esc(t(lang, 'nav.language'))}">
        <a href="${alternates.en}" class="lang-opt${lang === 'en' ? ' is-active' : ''}" hreflang="en" lang="en" aria-current="${lang === 'en' ? 'true' : 'false'}">EN</a>
        <a href="${alternates.fa}" class="lang-opt${lang === 'fa' ? ' is-active' : ''}" hreflang="fa" lang="fa" aria-current="${lang === 'fa' ? 'true' : 'false'}">فا</a>
      </div>
      <button class="icon-btn theme-toggle" type="button" data-theme-toggle aria-label="${esc(t(lang, 'nav.theme'))}">
        <span class="theme-icon-sun">${icon('sun', { size: 18 })}</span>
        <span class="theme-icon-moon">${icon('moon', { size: 18 })}</span>
      </button>
      <a class="btn btn-sm btn-primary header-cta" href="${url(lang, 'newsletter')}">${icon('mail', { size: 16 })}<span>${esc(subscriber ? (lang === 'fa' ? 'خبرنامه' : 'Newsletter') : t(lang, 'nav.subscribe'))}</span></a>
      <button class="icon-btn nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="${esc(t(lang, 'nav.menu'))}" data-nav-toggle>
        <span class="nav-toggle-open">${icon('menu', { size: 22 })}</span>
        <span class="nav-toggle-close">${icon('close', { size: 22 })}</span>
      </button>
    </div>
  </div>

  <div class="mobile-nav" id="mobile-nav" hidden>
    <ul>
      ${NAV.map((key) => `<li><a href="${url(lang, key)}" class="${page === key ? 'is-active' : ''}">${esc(t(lang, `nav.${key}`))}</a></li>`).join('')}
    </ul>
    <div class="mobile-nav-foot">
      <form class="mobile-search" role="search" method="get" action="${url(lang, 'search')}">
        <label class="sr-only" for="mobile-search-input">${esc(t(lang, 'nav.search'))}</label>
        <input id="mobile-search-input" type="search" name="q" placeholder="${esc(t(lang, 'search.placeholder'))}" autocomplete="off">
        <button class="btn btn-sm" type="submit" aria-label="${esc(t(lang, 'search.submit'))}">${icon('search', { size: 16 })}</button>
      </form>
      <a class="btn btn-primary btn-block" href="${url(lang, 'newsletter')}">${icon('mail', { size: 16 })} ${esc(t(lang, 'nav.subscribe'))}</a>
      <div class="lang-switch lang-switch-wide">
        <a href="${alternates.en}" class="lang-opt${lang === 'en' ? ' is-active' : ''}" hreflang="en">English</a>
        <a href="${alternates.fa}" class="lang-opt${lang === 'fa' ? ' is-active' : ''}" hreflang="fa">فارسی</a>
      </div>
    </div>
  </div>
</header>`;
}

function newsletterForm(lang, { variant = 'section', compact = false, source = 'site' } = {}) {
  const c = contentStore.get(lang);
  const interests = c.newsletter.interests
    .map(
      (i) => `<label class="chip-check">
        <input type="checkbox" name="interests" value="${esc(i.key)}">
        <span>${esc(i.label)}</span>
      </label>`
    )
    .join('');

  return `<form class="nl-form ${variant === 'compact' ? 'nl-form-compact' : ''}" method="post" action="/api/newsletter/subscribe" data-newsletter-form data-lang="${lang}" novalidate>
    <input type="hidden" name="lang" value="${lang}">
    <input type="hidden" name="source" value="${esc(source)}">
    <input type="hidden" name="return" value="${esc('')}">
    <div class="field-row">
      <div class="field">
        <label for="nl-email-${variant}">${esc(t(lang, 'newsletter.emailLabel'))}<span class="req" aria-hidden="true">*</span></label>
        <input id="nl-email-${variant}" type="email" name="email" required autocomplete="email" placeholder="${lang === 'fa' ? 'you@example.com' : 'you@example.com'}" inputmode="email">
      </div>
      ${compact ? '' : `<div class="field">
        <label for="nl-name-${variant}">${esc(t(lang, 'newsletter.firstName'))} <span class="muted">(${esc(t(lang, 'common.optional'))})</span></label>
        <input id="nl-name-${variant}" type="text" name="first_name" autocomplete="given-name" maxlength="80">
      </div>`}
    </div>
    ${compact ? '' : `<fieldset class="field">
      <legend>${esc(t(lang, 'newsletter.interestsLabel'))} <span class="muted">(${esc(t(lang, 'common.optional'))})</span></legend>
      <div class="chip-row">${interests}</div>
      <p class="hint">${esc(t(lang, 'newsletter.interestsHint'))}</p>
    </fieldset>`}
    ${compact ? '' : `<label class="check-line">
      <input type="checkbox" name="consent" value="1" required>
      <span>${esc(t(lang, 'newsletter.consent'))}</span>
    </label>`}
    <div class="form-foot">
      <button class="btn btn-primary" type="submit" data-submit-label="${esc(t(lang, 'newsletter.submit'))}">
        ${icon('send', { size: 16 })} <span>${esc(t(lang, 'newsletter.submit'))}</span>
      </button>
      <p class="privacy-note">${esc(t(lang, 'newsletter.privacy'))}</p>
    </div>
    <p class="form-status" role="status" aria-live="polite"></p>
  </form>`;
}

function newsletterBand(lang, { source = 'band' } = {}) {
  return `<section class="nl-band" aria-labelledby="nl-band-title">
    <div class="nl-band-glow" aria-hidden="true"></div>
    <div class="container nl-band-inner">
      <div class="nl-band-copy">
        <p class="eyebrow">${icon('mail', { size: 14 })} ${esc(t(lang, 'newsletter.eyebrow'))}</p>
        <h2 id="nl-band-title">${esc(t(lang, 'newsletter.title'))}</h2>
        <p class="lead">${esc(t(lang, 'newsletter.lead'))}</p>
      </div>
      <div class="nl-band-form">${newsletterForm(lang, { variant: 'band', compact: true, source })}</div>
    </div>
  </section>`;
}

function footer(lang) {
  const c = contentStore.get(lang);
  const year = new Date().getFullYear();
  return `<footer class="site-footer footer-closing">
  <div class="container closing-inner">
    <p class="closing-eyebrow" data-reveal>${esc(t(lang, 'footer.closingEyebrow'))}</p>
    <h2 class="closing-title" data-reveal style="--delay:60ms">${esc(t(lang, 'footer.closingTitle'))}</h2>
    <p class="closing-lead" data-reveal style="--delay:110ms">${esc(t(lang, 'footer.closingLead'))}</p>
    <div class="closing-actions" data-reveal style="--delay:150ms">
      <a class="btn btn-primary btn-lg" href="${url(lang, 'contact')}">${icon('mail', { size: 18 })} ${esc(t(lang, 'nav.contact'))}</a>
      <a class="btn btn-ghost btn-lg" href="mailto:${esc(c.profile.email)}">${esc(c.profile.email)}</a>
    </div>

    <div class="closing-grid">
      <div class="footer-brand">
        <a class="brand brand-footer" href="${url(lang, 'home')}">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
              <rect x="1.5" y="1.5" width="37" height="37" rx="11" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".4"/>
              <path d="M11 27V14l9 7 9-7v13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <span class="brand-name">${esc(c.profile.name)}</span>
        </a>
        <p class="footer-tagline">${esc(t(lang, 'footer.tagline'))}</p>
        <div class="footer-social">
          <a href="${esc(c.profile.linkedin)}" target="_blank" rel="noopener me" aria-label="LinkedIn">${icon('linkedin', { size: 18 })}</a>
          <a href="mailto:${esc(c.profile.email)}" aria-label="${esc(t(lang, 'common.email'))}">${icon('mail', { size: 18 })}</a>
          <a href="/${lang}/feed.xml" aria-label="RSS">${icon('rss', { size: 18 })}</a>
        </div>
      </div>
      <nav class="footer-col" aria-label="${esc(t(lang, 'footer.explore'))}">
        <h3>${esc(t(lang, 'footer.explore'))}</h3>
        <ul>
          ${NAV.map((k) => `<li><a href="${url(lang, k)}">${esc(t(lang, `nav.${k}`))}</a></li>`).join('')}
        </ul>
      </nav>
      <div class="footer-col">
        <h3>${esc(t(lang, 'footer.newsletter'))}</h3>
        <p class="footer-nl-copy">${esc(lang === 'fa' ? 'هر چند وقت، یک ایمیل دربارهٔ آنچه ارزش خواندن دارد.' : 'One email, occasionally, when something is worth reading.')}</p>
        <a class="btn btn-outline btn-block" href="${url(lang, 'newsletter')}">${icon('mail', { size: 16 })} ${esc(t(lang, 'nav.subscribe'))}</a>
        <ul class="footer-links">
          <li><a href="${url(lang, 'contact')}">${esc(t(lang, 'nav.contact'))}</a></li>
          <li><a href="/${lang}/privacy/">${esc(t(lang, 'footer.privacy'))}</a></li>
          <li><a href="/sitemap.xml">${esc(t(lang, 'footer.sitemap'))}</a></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="container footer-bottom">
    <p>© ${year} ${esc(c.profile.name)}. ${esc(t(lang, 'footer.copyright'))}</p>
    <p class="footer-meta"><a href="${url(lang, 'privacy')}">${esc(t(lang, 'footer.privacy'))}</a> · <a href="/${lang}/feed.xml">RSS</a> · <a href="/sitemap.xml">Sitemap</a></p>
  </div>
  <div class="container">
    <details class="credit-line">
      <summary>${esc(t(lang, 'footer.credits'))}</summary>
      <p>${esc(t(lang, 'footer.creditsText'))}</p>
    </details>
  </div>
</footer>`;
}

/**
 * Render a complete document.
 */
function layout(opts) {
  const {
    lang,
    page = '',
    title,
    description,
    canonicalPath,
    ogImage,
    ogType,
    noindex,
    jsonLd,
    alternates,
    bodyClass = '',
    extraHead = '',
    content = '',
  } = opts;
  const isFa = lang === 'fa';
  const currentPath = opts.currentPath || canonicalPath;
  const alts = alternates || { en: switchLangPath(canonicalPath, 'en'), fa: switchLangPath(canonicalPath, 'fa') };
  return `${head({ lang, title, description, canonicalPath, ogImage, ogType, noindex, jsonLd, alternates: alts, extraHead })}
<body class="page-${page || 'default'} ${bodyClass}" data-lang="${lang}">
${config.draftNotes ? `<div class="draft-bar" role="status">${esc(
  isFa
    ? 'اطلاعات پروفایل واقعی است. شش مقالهٔ نمونه از مرحلهٔ طراحی عمداً نگه داشته شده‌اند؛ هر وقت خواستید با tools/clear-posts.js حذفشان کنید.'
    : 'Profile details are real. Six demo articles from the design phase are kept on purpose — remove them any time with tools/clear-posts.js.'
)}</div>` : ''}
${header(lang, { page, currentPath, alts })}
<main id="main">
${content}
</main>
${footer(lang)}
<script src="/js/site.js" defer></script>
</body>
</html>`;
}

/* --------------------------------------------------------------- components */

function breadcrumbs(lang, items) {
  const list = items
    .map((item, i) => {
      const last = i === items.length - 1;
      const inner = last
        ? `<span aria-current="page">${esc(item.label)}</span>`
        : `<a href="${item.href}">${esc(item.label)}</a>`;
      return `<li>${inner}</li>`;
    })
    .join('');
  return `<nav class="breadcrumbs" aria-label="${esc(lang === 'fa' ? 'مسیر صفحه' : 'Breadcrumb')}"><ol>${list}</ol></nav>`;
}

function sectionHeading(lang, { eyebrow, title, lead, align = 'start', id = '' }) {
  return `<div class="section-head align-${align}">
    ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}
    <h2${id ? ` id="${id}"` : ''}>${esc(title)}</h2>
    ${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
  </div>`;
}

function formatDate(iso, lang) {
  if (!iso) return '';
  const d = new Date(iso.replace(' ', 'T') + (iso.includes('Z') ? '' : 'Z'));
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

function postCard(lang, post, { featured = false } = {}) {
  const href = postHref(lang, post.slug);
  const cover = post.cover_image
    ? `<div class="card-media"><img src="${esc(post.cover_image)}" alt="${esc(post.cover_alt || post.title)}" loading="lazy" decoding="async"></div>`
    : `<div class="card-media card-media-fallback" aria-hidden="true"><span>${icon('file', { size: 28 })}</span></div>`;
  return `<article class="post-card${featured ? ' post-card-featured' : ''}" data-reveal>
    <a class="card-link" href="${href}" aria-label="${esc(post.title)}">
      ${cover}
      <div class="card-body">
        <div class="card-meta">
          ${post.category_name ? `<span class="pill">${esc(post.category_name)}</span>` : ''}
          <span class="meta-item">${icon('clock', { size: 14 })} ${num(post.reading_time, lang)} ${esc(t(lang, 'common.min'))}</span>
        </div>
        <h3 class="card-title">${esc(post.title)}</h3>
        <p class="card-excerpt">${esc(post.excerpt || '')}</p>
        <div class="card-foot">
          <time datetime="${esc((post.published_at || '').slice(0, 10))}">${esc(formatDate(post.published_at, lang))}</time>
          <span class="card-cta">${esc(t(lang, 'common.readMore'))} ${icon(lang === 'fa' ? 'arrowLeft' : 'arrowRight', { size: 16 })}</span>
        </div>
      </div>
    </a>
  </article>`;
}

module.exports = { layout, head, header, footer, newsletterForm, newsletterBand, breadcrumbs, sectionHeading, postCard, formatDate, abs, NAV, postHref };
