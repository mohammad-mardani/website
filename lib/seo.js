'use strict';
/**
 * Structured data (schema.org) + sitemap/robots generation.
 * Person/WebSite nodes are referenced by @id so every page reuses one identity
 * graph — this is what makes the "search my name" branding effort coherent.
 */
const config = require('./config');

const base = config.siteUrl;
const PERSON_ID = `${base}/#person`;
const SITE_ID = `${base}/#website`;

const clean = (arr) => arr.filter(Boolean);

/** DB times are 'YYYY-MM-DD HH:MM:SS' (UTC); schema.org wants ISO-8601. */
function isoDate(value) {
  if (!value) return undefined;
  const base = String(value).trim().replace('T', ' ').replace(/Z$/, '').slice(0, 19);
  return base.replace(' ', 'T') + 'Z';
}

function person(lang = 'en') {
  const p = config.person;
  /* Roles and expertise are read from the same content the page renders, so the
     structured data can never drift from what a visitor sees. */
  let c = null;
  try {
    c = require('./content').get(lang);
  } catch {
    c = null;
  }
  const roles = (c && c.profile && c.profile.roles && c.profile.roles.length) ? c.profile.roles : lang === 'fa' ? p.jobTitlesFa : p.jobTitles;
  const expertiseTitles = c && c.expertise ? c.expertise.map((e) => e.title) : [];
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: p.name,
    alternateName: p.altNames,
    url: `${base}/${lang}/`,
    mainEntityOfPage: `${base}/${lang}/`,
    image: `${base}/images/portrait-1100.jpg`,
    email: `mailto:${p.email}`,
    jobTitle: roles,
    sameAs: clean([p.linkedin]),
    worksFor: { '@type': 'Organization', name: p.worksFor },
    /* The board seat is a governance relationship, not employment — schema.org
       models it as membership of the same organisation. */
    memberOf: { '@type': 'Organization', name: p.worksFor },
    alumniOf: { '@type': 'CollegeOrUniversity', name: p.alumniOf },
    address: {
      '@type': 'PostalAddress',
      addressLocality: p.locality,
      addressCountry: p.country,
    },
    knowsLanguage: ['fa', 'en', 'de'],
    knowsAbout: (expertiseTitles.length
      ? expertiseTitles
      : [
          'Electrical Engineering',
          'Power Systems Engineering',
          'Industrial Automation',
          'PLC & SCADA',
          'Instrumentation and Control',
          'IT Management',
          'Digital Transformation',
        ]
    ).filter(Boolean),
    nationality: { '@type': 'Country', name: 'Iran' },
  };
}

function website(lang = 'en') {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: `${base}/${lang}/`,
    name: lang === 'fa' ? 'محمد مردانی کرانی' : 'Mohammad Mardani Korani',
    alternateName: lang === 'fa' ? 'Mohammad Mardani Korani' : 'محمد مردانی کرانی',
    description:
      lang === 'fa'
        ? 'وب‌سایت رسمی محمد مردانی کرانی، مهندس برق، مدیر فناوری اطلاعات و عضو هیئت مدیره.'
        : 'Official website of Mohammad Mardani Korani, electrical engineer, IT manager and board member.',
    publisher: { '@id': PERSON_ID },
    inLanguage: lang,
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${base}/${lang}/blog/?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

function profilePage(lang = 'en', path) {
  return {
    '@type': 'ProfilePage',
    '@id': `${base}${path}#profilepage`,
    url: `${base}${path}`,
    name: lang === 'fa' ? 'درباره محمد مردانی کرانی' : 'About Mohammad Mardani Korani',
    isPartOf: { '@id': SITE_ID },
    mainEntity: { '@id': PERSON_ID },
    inLanguage: lang,
  };
}

function webPage({ lang = 'en', path, name, description, modified }) {
  return {
    '@type': 'WebPage',
    '@id': `${base}${path}#webpage`,
    url: `${base}${path}`,
    name,
    description,
    inLanguage: lang,
    isPartOf: { '@id': SITE_ID },
    about: { '@id': PERSON_ID },
    primaryImageOfPage: { '@type': 'ImageObject', url: `${base}/images/avatar-640.jpg` },
    ...(modified ? { dateModified: isoDate(modified) } : {}),
  };
}

function breadcrumb(lang, items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      item: base + (item.href || item.path || '/'),
    })),
  };
}

function blogPosting({ lang, post, path, authorName }) {
  const img = post.cover_image
    ? post.cover_image.startsWith('http')
      ? post.cover_image
      : base + post.cover_image
    : `${base}/images/og-cover-${lang}.jpg`;
  return {
    '@type': 'BlogPosting',
    '@id': `${base}${path}#article`,
    headline: post.title.slice(0, 110),
    description: (post.seo_description || post.excerpt || '').slice(0, 300),
    image: [img],
    datePublished: isoDate(post.published_at),
    dateModified: isoDate(post.updated_at || post.published_at),
    inLanguage: lang,
    author: { '@type': 'Person', '@id': PERSON_ID, name: authorName || config.person.name, url: `${base}/${lang}/about/` },
    publisher: { '@id': PERSON_ID },
    isPartOf: { '@id': SITE_ID },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${base}${path}` },
    keywords: post.tags && post.tags.length ? post.tags.map((t) => t.name || t.name_en || t.name_fa).filter(Boolean).join(', ') : undefined,
    articleSection: post.category_name || undefined,
    wordCount: post.word_count || undefined,
  };
}

function itemList(lang, { name, items, path }) {
  return {
    '@type': 'ItemList',
    '@id': `${base}${path}#list`,
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: base + it.path,
      name: it.name,
    })),
    inLanguage: lang,
  };
}

function graph(nodes) {
  return { '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) };
}

/* ------------------------------------------------------------ sitemap / robots */

function sitemap({ langs, pages, posts, expertise, projects }) {
  const now = new Date().toISOString().slice(0, 10);
  const urlEntry = ({ loc, changefreq, priority, alts }) => `  <url>
    <loc>${base}${loc}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
${(alts || [])
  .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.lang}" href="${base}${a.href}"/>`)
  .join('\n')}
  </url>`;

  const entries = [];
  for (const lang of langs) {
    entries.push(urlEntry({ loc: `/${lang}/`, changefreq: 'monthly', priority: '1.0', alts: altsFor(`/${lang}/`) }));
    for (const p of pages) {
      entries.push(
        urlEntry({
          loc: `/${lang}/${p}/`,
          changefreq: p === 'blog' ? 'weekly' : 'yearly',
          priority: p === 'blog' ? '0.9' : '0.7',
          alts: altsFor(`/${lang}/${p}/`),
        })
      );
    }
    for (const e of expertise) {
      entries.push(urlEntry({ loc: `/${lang}/expertise/${e.slug}/`, changefreq: 'yearly', priority: '0.8', alts: altsFor(`/${lang}/expertise/${e.slug}/`) }));
    }
    for (const pr of projects) {
      entries.push(urlEntry({ loc: `/${lang}/projects/${pr.slug}/`, changefreq: 'yearly', priority: '0.7', alts: altsFor(`/${lang}/projects/${pr.slug}/`) }));
    }
    /* `posts` carries both languages; emit each article once, under its own
       language prefix only. Prefixing every post with every language produced
       404 URLs in the sitemap. */
    for (const post of posts.filter((p) => p.lang === lang)) {
      entries.push(urlEntry({ loc: `/${lang}/blog/${encodeURIComponent(post.slug)}/`, changefreq: 'monthly', priority: '0.8', alts: post.alts || [] }));
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>`;
}

function altsFor(path) {
  const m = /^\/(en|fa)(\/.*)?$/.exec(path);
  if (!m) return [];
  const rest = m[2] || '/';
  return [
    { lang: 'en', href: `/en${rest}` },
    { lang: 'fa', href: `/fa${rest}` },
    { lang: 'x-default', href: `/en${rest}` },
  ];
}

function robots() {
  return `# robots.txt — mmardani.ir
User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /*?q=
Disallow: /*?page=
Disallow: /*&q=
Disallow: /en/newsletter/confirm/
Disallow: /fa/newsletter/confirm/
Disallow: /en/newsletter/unsubscribe/
Disallow: /fa/newsletter/unsubscribe/
Disallow: /en/message/
Disallow: /fa/message/

Sitemap: ${base}/sitemap.xml
`;
}

module.exports = {
  webPage, person, website, profilePage, breadcrumb, blogPosting, itemList, graph, sitemap, robots, isoDate, PERSON_ID, SITE_ID };
