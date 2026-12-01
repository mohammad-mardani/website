'use strict';
/** Inner pages: about, experience, expertise, projects, beyond, contact, newsletter, utility. */
const config = require('../lib/config');
const contentStore = require('../lib/content');
const { t, url, num} = require('../lib/i18n');
const { esc } = require('../lib/markdown');
const { icon } = require('./icons');
const { layout, breadcrumbs, sectionHeading, newsletterBand, newsletterForm, postHref, formatDate } = require('./layout');
const seo = require('../lib/seo');

const EXPERTISE_ICONS = {
  'electrical-engineering': 'bolt',
  'power-systems-engineering': 'layers',
  'industrial-automation': 'settings',
  'plc-scada': 'cpu',
  'instrumentation-control': 'trend',
  'it-management': 'shield',
  'technology-digital-transformation': 'globe',
};

const crumbs = (lang, ...items) => breadcrumbs(lang, [
  { label: t(lang, 'seo.breadcrumbHome'), href: url(lang, 'home') },
  ...items,
]);

function pageHead(lang, { eyebrow, title, lead, crumbItems = [], meta = '' }) {
  return `<header class="page-head">
    <div class="container">
      ${crumbItems.length ? crumbs(lang, ...crumbItems) : ''}
      ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}
      <h1>${esc(title)}</h1>
      ${lead ? `<p class="page-lead">${esc(lead)}</p>` : ''}
      ${meta}
    </div>
  </header>`;
}

/* ------------------------------------------------------------------- about */


/* The facts panel is built from the profile, so editing the profile in the
   dashboard changes this page too — it is not a second copy of the same data. */
function aboutFacts(lang, c) {
  const p = c.profile;
  const edu = c.education && c.education.entries && c.education.entries[0];
  const languages = (p.languages || []).map((l) => l.name).join(' · ');
  const rows = [
    { label: t(lang, 'about.factFullName'), value: p.name },
    { label: t(lang, 'about.factAlsoKnown'), value: lang === 'fa' ? 'Mohammad Mardani · محمد مردانی' : 'Mohammad Mardani · محمد مردانی کرانی' },
    { label: t(lang, 'about.factRoles'), value: (p.roles || []).join(' · ') },
    edu ? { label: t(lang, 'about.factEducation'), value: `${edu.degree} ${edu.field}`.trim() } : null,
    p.location ? { label: t(lang, 'about.factBasedIn'), value: p.location } : null,
    languages ? { label: t(lang, 'about.factLanguages'), value: languages } : null,
  ];
  return rows.filter(Boolean);
}

function aboutPage({ lang }) {
  const c = contentStore.get(lang);
  const isFa = lang === 'fa';
  const path = `/${lang}/about/`;

  const content = `
${pageHead(lang, {
  eyebrow: t(lang, 'about.eyebrow'),
  title: t(lang, 'about.title'),
  lead: t(lang, 'about.lead'),
  crumbItems: [{ label: t(lang, 'nav.about'), href: path }],
})}
<section class="section">
  <div class="container about-grid">
    <div class="about-main">
      <div class="prose">
        <h2>${esc(t(lang, 'about.storyTitle'))}</h2>
        ${c.about.story.map((p) => `<p>${esc(p)}</p>`).join('')}
      </div>

      <div class="values-block">
        <h2>${esc(t(lang, 'about.valuesTitle'))}</h2>
        <div class="values-grid">
          ${(t(lang, 'about.values') || [])
            .map(
              (v, i) => `<article class="value-card" data-reveal style="--delay:${i * 60}ms">
            <span class="value-num">${num(String(i + 1).padStart(2, '0'), lang)}</span>
            <h3>${esc(v.title)}</h3>
            <p>${esc(v.body)}</p>
          </article>`
            )
            .join('')}
        </div>
      </div>

      <div class="focus-block">
        <h2>${esc(t(lang, 'about.focusTitle'))}</h2>
        <ul class="check-list">
          ${c.about.focus.map((f) => `<li>${icon('check', { size: 18 })} <span>${esc(f)}</span></li>`).join('')}
        </ul>
      </div>

      <div class="inline-cta">
        <a class="btn btn-primary" href="${url(lang, 'contact')}">${icon('mail', { size: 17 })} ${esc(isFa ? 'در تماس باشید' : 'Get in touch')}</a>
        <a class="btn btn-ghost" href="${url(lang, 'experience')}">${icon('layers', { size: 17 })} ${esc(t(lang, 'nav.experience'))}</a>
      </div>
    </div>

    <aside class="about-side">
      <div class="side-card portrait-card" data-reveal>
        <div class="portrait-frame portrait-frame-sm">
          <div class="portrait-inner">
            <picture>
              <source type="image/webp" srcset="/images/portrait-640.webp">
              <img src="/images/portrait-640.jpg" width="640" height="640" alt="${esc(c.profile.photoAlt)}" loading="lazy" decoding="async" class="portrait-img">
            </picture>
          </div>
          <div class="portrait-ring" aria-hidden="true"></div>
        </div>
        <h2 class="side-name">${esc(c.profile.name)}</h2>
        <p class="side-roles">${c.profile.roles.map((r) => esc(r)).join(' · ')}</p>
        <div class="side-social">
          <a href="${esc(c.profile.linkedin)}" target="_blank" rel="noopener me">${icon('linkedin', { size: 17 })} LinkedIn</a>
          <a href="mailto:${esc(c.profile.email)}">${icon('mail', { size: 17 })} ${esc(c.profile.email)}</a>
        </div>
      </div>

      <div class="side-card facts-card" data-reveal>
        <h2 class="side-card-title">${esc(t(lang, 'about.factsTitle'))}</h2>
        <dl class="facts-list">
          ${aboutFacts(lang, c)
            .map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`)
            .join('')}
        </dl>
      </div>
    </aside>
  </div>
</section>
${newsletterBand(lang, { source: 'about' })}
`;

  return layout({
    lang,
    page: 'about',
    title: isFa ? 'درباره محمد مردانی کرانی — مهندس برق و مدیر فناوری اطلاعات' : 'About Mohammad Mardani Korani — Electrical Engineer & IT Manager',
    description: isFa
      ? 'درباره محمد مردانی کرانی: مهندس برق، مدیر فناوری اطلاعات و عضو هیئت مدیره با تجربه در سیستم‌های قدرت، اتوماسیون صنعتی، PLC و SCADA.'
      : 'About Mohammad Mardani Korani — electrical engineer, IT manager and board member working across power systems, industrial automation, PLC & SCADA and technology leadership.',
    canonicalPath: path,
    jsonLd: [
      seo.graph([
        seo.person(lang),
        seo.website(lang),
        seo.profilePage(lang, path),
        seo.breadcrumb(lang, [
          { label: t(lang, 'seo.breadcrumbHome'), href: `/${lang}/` },
          { label: t(lang, 'nav.about'), href: path },
        ]),
      ]),
    ],
    content,
  });
}

/* -------------------------------------------------------------- experience */

function experiencePage({ lang }) {
  const c = contentStore.get(lang);
  const isFa = lang === 'fa';
  const path = `/${lang}/experience/`;

  const content = `
${pageHead(lang, {
  eyebrow: t(lang, 'experience.eyebrow'),
  title: t(lang, 'experience.title'),
  lead: t(lang, 'experience.lead'),
  crumbItems: [{ label: t(lang, 'nav.experience'), href: path }],
})}
<section class="section">
  <div class="container exp-grid">
    <div class="timeline-col">
      <h2 class="block-title">${esc(t(lang, 'experience.timelineTitle'))}</h2>
      <ol class="timeline">
        ${c.experience.entries
          .map(
            (e, i) => `<li class="timeline-item" data-reveal style="--delay:${i * 70}ms">
          <div class="timeline-dot" aria-hidden="true"></div>
          <div class="timeline-card">
            <div class="timeline-top">
              <span class="timeline-period">${esc(e.period)}</span>
              ${e.sample && config.draftNotes ? `<span class="sample-chip" title="${esc(t(lang, 'common.draftNote'))}">${esc(isFa ? 'نمونه' : 'sample')}</span>` : ''}
              ${e.pending ? `<span class="sample-chip is-pending" title="${esc(t(lang, 'common.pendingYear'))}">${icon('info', { size: 12 })} ${esc(t(lang, 'common.pendingYear'))}</span>` : ''}
            </div>
            <h3>${esc(e.role)}</h3>
            ${e.org ? `<p class="timeline-org">${esc(e.org)}</p>` : ''}
            <p class="timeline-summary">${esc(e.summary)}</p>
            <ul class="bullet-list">
              ${e.points.map((p) => `<li>${esc(p)}</li>`).join('')}
            </ul>
          </div>
        </li>`
          )
          .join('')}
      </ol>
      <p class="muted small timeline-note">${icon('file', { size: 15 })} ${esc(t(lang, 'experience.note'))}</p>
    </div>

    <aside class="exp-side">
      <div class="side-card" data-reveal>
        <h2 class="side-card-title">${esc(t(lang, 'experience.areasTitle'))}</h2>
        <ul class="area-list">
          ${c.experience.areas
            .map(
              (a) => `<li>
            <h3>${esc(a.title)}</h3>
            <p>${esc(a.body)}</p>
          </li>`
            )
            .join('')}
        </ul>
      </div>
      ${c.education
        ? `<div class="side-card" data-reveal>
        <h2 class="side-card-title">${esc(t(lang, 'experience.educationTitle'))}</h2>
        <ul class="edu-list">
          ${c.education.entries
            .map(
              (ed) => `<li>
            <h3>${esc(ed.degree)} · ${esc(ed.field)}</h3>
            <p class="timeline-org">${esc(ed.institution)}</p>
            <span class="timeline-period">${esc(ed.period)}</span>
          </li>`
            )
            .join('')}
        </ul>
        ${c.education.courses && c.education.courses.length
          ? `<h3 class="side-subtitle">${esc(t(lang, 'experience.coursesTitle'))}</h3>
        <ul class="chip-list">
          ${c.education.courses.map((x) => `<li class="pill pill-quiet">${esc(x)}</li>`).join('')}
        </ul>`
          : ''}
      </div>`
        : ''}
      <div class="side-card cta-card">
        <h2 class="side-card-title">${esc(t(lang, 'experience.download'))}</h2>
        <p>${esc(isFa ? 'برای دریافت رزومهٔ کامل با جزئیات کارفرمایان، پیام بدهید.' : 'Message me for the detailed CV with employer names and references.')}</p>
        <a class="btn btn-primary btn-block" href="${url(lang, 'contact')}">${icon('mail', { size: 16 })} ${esc(t(lang, 'nav.contact'))}</a>
      </div>
    </aside>
  </div>
</section>
`;

  return layout({
    lang,
    page: 'experience',
    title: isFa ? 'تجربه حرفه‌ای — محمد مردانی کرانی' : 'Experience — Mohammad Mardani Korani',
    description: isFa
      ? 'مسیر حرفه‌ای محمد مردانی کرانی در مهندسی برق، اتوماسیون صنعتی، مدیریت فناوری اطلاعات و عضویت در هیئت مدیره.'
      : 'The professional path of Mohammad Mardani Korani across electrical engineering, industrial automation, IT management and board-level responsibility.',
    canonicalPath: path,
    jsonLd: [
      seo.graph([
        seo.person(lang),
        seo.website(lang),
        seo.breadcrumb(lang, [
          { label: t(lang, 'seo.breadcrumbHome'), href: `/${lang}/` },
          { label: t(lang, 'nav.experience'), href: path },
        ]),
      ]),
    ],
    content,
  });
}

/* --------------------------------------------------------------- expertise */

function expertiseIndex({ lang }) {
  const c = contentStore.get(lang);
  const isFa = lang === 'fa';
  const path = `/${lang}/expertise/`;

  const content = `
${pageHead(lang, {
  eyebrow: t(lang, 'expertise.eyebrow'),
  title: t(lang, 'expertise.title'),
  lead: t(lang, 'expertise.lead'),
  crumbItems: [{ label: t(lang, 'nav.expertise'), href: path }],
})}
<section class="section">
  <div class="container">
    <div class="expertise-grid expertise-grid-lg">
      ${c.expertise
        .map(
          (e, i) => `<a class="expertise-card" href="/${lang}/expertise/${e.slug}/" data-reveal style="--delay:${i * 45}ms">
        <span class="expertise-num">${num(String(i + 1).padStart(2, '0'), lang)}</span>
        <span class="expertise-icon">${icon(EXPERTISE_ICONS[e.slug] || 'cpu', { size: 20 })}</span>
        <h2>${esc(e.title)}</h2>
        <p>${esc(e.summary)}</p>
        <span class="expertise-more">${icon(isFa ? 'arrowLeft' : 'arrowRight', { size: 15 })}</span>
      </a>`
        )
        .join('')}
    </div>
  </div>
</section>

<section class="section section-alt">
  <div class="container">
    ${sectionHeading(lang, { eyebrow: null, title: t(lang, 'expertise.approachTitle') })}
    <ol class="approach-grid">
      ${(t(lang, 'expertise.approach') || [])
        .map(
          (step, i) => `<li class="approach-step" data-reveal style="--delay:${i * 60}ms">
        <span class="approach-num">${num(String(i + 1).padStart(2, '0'), lang)}</span>
        <h3>${esc(step.title)}</h3>
        <p>${esc(step.body)}</p>
      </li>`
        )
        .join('')}
    </ol>
  </div>
</section>
${newsletterBand(lang, { source: 'expertise' })}
`;

  return layout({
    lang,
    page: 'expertise',
    title: isFa ? 'تخصص‌ها — محمد مردانی کرانی' : 'Expertise — Mohammad Mardani Korani',
    description: isFa
      ? 'تخصص‌های محمد مردانی کرانی: مهندسی برق، سیستم‌های قدرت، اتوماسیون صنعتی، PLC و SCADA، ابزار دقیق، مدیریت فناوری اطلاعات و تحول دیجیتال.'
      : 'Expertise of Mohammad Mardani Korani: electrical engineering, power systems, industrial automation, PLC & SCADA, instrumentation and control, IT management and digital transformation.',
    canonicalPath: path,
    jsonLd: [
      seo.graph([
        seo.person(lang),
        seo.website(lang),
        seo.breadcrumb(lang, [
          { label: t(lang, 'seo.breadcrumbHome'), href: `/${lang}/` },
          { label: t(lang, 'nav.expertise'), href: path },
        ]),
        seo.itemList(lang, {
          name: t(lang, 'expertise.title'),
          path,
          items: c.expertise.map((e) => ({ name: e.title, path: `/${lang}/expertise/${e.slug}/` })),
        }),
      ]),
    ],
    content,
  });
}

function expertiseDetail({ lang, slug }) {
  const c = contentStore.get(lang);
  const isFa = lang === 'fa';
  const item = c.expertise.find((e) => e.slug === slug);
  if (!item) return null;
  const path = `/${lang}/expertise/${slug}/`;
  const others = c.expertise.filter((e) => e.slug !== slug).slice(0, 3);

  const content = `
${pageHead(lang, {
  eyebrow: t(lang, 'expertise.eyebrow'),
  title: item.title,
  lead: item.summary,
  crumbItems: [
    { label: t(lang, 'nav.expertise'), href: url(lang, 'expertise') },
    { label: item.title, href: path },
  ],
})}
<section class="section">
  <div class="container detail-grid">
    <div class="detail-main">
      <p class="detail-intro">${esc(item.intro)}</p>
      ${item.note ? `<p class="level-note">${icon('info', { size: 15 })} <span>${esc(item.note)}</span></p>` : ''}
      <div class="prose">${item.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      <h2 class="block-title">${esc(isFa ? 'خروجی‌های معمول' : 'Typical deliverables')}</h2>
      <ul class="check-list two-col">
        ${item.deliverables.map((d) => `<li>${icon('check', { size: 18 })} <span>${esc(d)}</span></li>`).join('')}
      </ul>
      <div class="inline-cta">
        <a class="btn btn-primary" href="${url(lang, 'projects')}">${icon('layers', { size: 17 })} ${esc(t(lang, 'nav.projects'))}</a>
        <a class="btn btn-ghost" href="${url(lang, 'contact')}">${icon('mail', { size: 17 })} ${esc(t(lang, 'nav.contact'))}</a>
      </div>
    </div>
    <aside class="detail-side">
      <div class="side-card">
        <h2 class="side-card-title">${esc(isFa ? 'تخصص‌های دیگر' : 'Other areas')}</h2>
        <ul class="side-links">
          ${others
            .map(
              (o) => `<li><a href="/${lang}/expertise/${o.slug}/">${icon(EXPERTISE_ICONS[o.slug] || 'cpu', { size: 16 })} <span>${esc(o.title)}</span></a></li>`
            )
            .join('')}
        </ul>
      </div>
      <div class="side-card cta-card">
        <h2 class="side-card-title">${esc(isFa ? 'گفت‌وگو کنیم' : 'Let’s talk')}</h2>
        <p>${esc(isFa ? 'اگر این حوزه با نیاز شما هم‌پوشانی دارد، بنویسید.' : 'If this overlaps with something you are working on, write to me.')}</p>
        <a class="btn btn-primary btn-block" href="${url(lang, 'contact')}">${icon('mail', { size: 16 })} ${esc(t(lang, 'nav.contact'))}</a>
      </div>
    </aside>
  </div>
</section>
`;

  return layout({
    lang,
    page: 'expertise',
    title: isFa ? `${item.title} — محمد مردانی کرانی` : `${item.title} — Mohammad Mardani Korani`,
    description: item.summary,
    canonicalPath: path,
    jsonLd: [
      seo.graph([
        seo.person(lang),
        seo.website(lang),
        seo.breadcrumb(lang, [
          { label: t(lang, 'seo.breadcrumbHome'), href: `/${lang}/` },
          { label: t(lang, 'nav.expertise'), href: url(lang, 'expertise') },
          { label: item.title, href: path },
        ]),
        {
          '@type': 'Service',
          name: item.title,
          description: item.summary,
          serviceType: item.title,
          provider: { '@id': seo.PERSON_ID },
          areaServed: 'Worldwide',
          url: config.siteUrl + path,
          inLanguage: lang,
        },
      ]),
    ],
    content,
  });
}

/* ---------------------------------------------------------------- projects */

function projectsIndex({ lang }) {
  const c = contentStore.get(lang);
  const isFa = lang === 'fa';
  const path = `/${lang}/projects/`;

  const content = `
${pageHead(lang, {
  eyebrow: t(lang, 'projects.eyebrow'),
  title: t(lang, 'projects.title'),
  lead: t(lang, 'projects.lead'),
  crumbItems: [{ label: t(lang, 'nav.projects'), href: path }],
})}
<section class="section">
  <div class="container project-grid project-grid-lg">
    ${c.projects
      .map(
        (p, i) => `<article class="project-card project-card-lg" data-reveal style="--delay:${i * 60}ms">
      <div class="project-top">
        <span class="project-year">${esc(p.year)}</span>
        <span class="project-role">${esc(p.role)}</span>
      </div>
      <h2><a href="/${lang}/projects/${p.slug}/">${esc(p.title)}</a></h2>
      <p>${esc(p.summary)}</p>
      <dl class="project-meta">
        <div><dt>${esc(t(lang, 'projects.scope'))}</dt><dd>${esc(p.scope)}</dd></div>
        <div><dt>${esc(t(lang, 'projects.stack'))}</dt><dd>${esc(p.stack)}</dd></div>
      </dl>
      <ul class="tag-row">${(p.tags || []).map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>
      <a class="link-arrow small" href="/${lang}/projects/${p.slug}/">${esc(t(lang, 'common.viewProject'))} ${icon(isFa ? 'arrowLeft' : 'arrowRight', { size: 14 })}</a>
    </article>`
      )
      .join('')}
  </div>
</section>
${newsletterBand(lang, { source: 'projects' })}
`;

  return layout({
    lang,
    page: 'projects',
    title: isFa ? 'پروژه‌های منتخب — محمد مردانی کرانی' : 'Selected Projects — Mohammad Mardani Korani',
    description: isFa
      ? 'پروژه‌های منتخب محمد مردانی کرانی در سیستم‌های قدرت، اتوماسیون صنعتی، SCADA و زیرساخت فناوری اطلاعات.'
      : 'Selected projects by Mohammad Mardani Korani across power systems, industrial automation, SCADA and IT infrastructure.',
    canonicalPath: path,
    jsonLd: [
      seo.graph([
        seo.person(lang),
        seo.website(lang),
        seo.breadcrumb(lang, [
          { label: t(lang, 'seo.breadcrumbHome'), href: `/${lang}/` },
          { label: t(lang, 'nav.projects'), href: path },
        ]),
        seo.itemList(lang, {
          name: t(lang, 'projects.title'),
          path,
          items: c.projects.map((p) => ({ name: p.title, path: `/${lang}/projects/${p.slug}/` })),
        }),
      ]),
    ],
    content,
  });
}

function projectDetail({ lang, slug }) {
  const c = contentStore.get(lang);
  const isFa = lang === 'fa';
  const idx = c.projects.findIndex((p) => p.slug === slug);
  if (idx === -1) return null;
  const p = c.projects[idx];
  const next = c.projects[(idx + 1) % c.projects.length];
  const path = `/${lang}/projects/${slug}/`;

  const content = `
${pageHead(lang, {
  eyebrow: `${p.year} · ${p.role}`,
  title: p.title,
  lead: p.summary,
  crumbItems: [
    { label: t(lang, 'nav.projects'), href: url(lang, 'projects') },
    { label: p.title, href: path },
  ],
})}
<section class="section">
  <div class="container detail-grid">
    <div class="detail-main">
      <dl class="project-facts">
        <div><dt>${esc(t(lang, 'projects.role'))}</dt><dd>${esc(p.role)}</dd></div>
        <div><dt>${esc(t(lang, 'projects.year'))}</dt><dd>${esc(p.year)}</dd></div>
        <div><dt>${esc(t(lang, 'projects.scope'))}</dt><dd>${esc(p.scope)}</dd></div>
        <div><dt>${esc(t(lang, 'projects.stack'))}</dt><dd>${esc(p.stack)}</dd></div>
      </dl>
      <div class="prose">${p.body.map((par) => `<p>${esc(par)}</p>`).join('')}</div>
      <div class="outcome-card">
        <p class="eyebrow">${icon('trend', { size: 15 })} ${esc(t(lang, 'projects.outcome'))}</p>
        <p>${esc(p.outcome)}</p>
      </div>
      <ul class="tag-row">${(p.tags || []).map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>
      <nav class="post-nav">
        <a class="post-nav-link" href="/${lang}/projects/${next.slug}/">
          <span class="post-nav-label">${esc(isFa ? 'پروژهٔ بعدی' : 'Next project')}</span>
          <span class="post-nav-title">${esc(next.title)}</span>
        </a>
        <a class="post-nav-link post-nav-back" href="${url(lang, 'projects')}">
          <span class="post-nav-label">${icon(isFa ? 'arrowRight' : 'arrowLeft', { size: 15 })} ${esc(t(lang, 'projects.backToProjects'))}</span>
        </a>
      </nav>
    </div>
    <aside class="detail-side">
      <div class="side-card cta-card">
        <h2 class="side-card-title">${esc(isFa ? 'پروژهٔ مشابه دارید؟' : 'A similar project?')}</h2>
        <p>${esc(isFa ? 'دربارهٔ دامنه، محدودیت‌ها و زمان‌بندی صحبت کنیم.' : 'Let’s talk about scope, constraints and timing.')}</p>
        <a class="btn btn-primary btn-block" href="${url(lang, 'contact')}">${icon('mail', { size: 16 })} ${esc(t(lang, 'nav.contact'))}</a>
      </div>
      <div class="side-card">
        <h2 class="side-card-title">${esc(isFa ? 'تخصص مرتبط' : 'Related expertise')}</h2>
        <ul class="side-links">
          ${c.expertise.slice(0, 4).map((e) => `<li><a href="/${lang}/expertise/${e.slug}/">${icon(EXPERTISE_ICONS[e.slug] || 'cpu', { size: 16 })} <span>${esc(e.title)}</span></a></li>`).join('')}
        </ul>
      </div>
    </aside>
  </div>
</section>
`;

  return layout({
    lang,
    page: 'projects',
    title: isFa ? `${p.title} — پروژه` : `${p.title} — Project`,
    description: p.outcome.slice(0, 200),
    canonicalPath: path,
    jsonLd: [
      seo.graph([
        seo.person(lang),
        seo.website(lang),
        seo.breadcrumb(lang, [
          { label: t(lang, 'seo.breadcrumbHome'), href: `/${lang}/` },
          { label: t(lang, 'nav.projects'), href: url(lang, 'projects') },
          { label: p.title, href: path },
        ]),
        {
          '@type': 'CreativeWork',
          name: p.title,
          description: p.summary,
          dateCreated: p.year,
          creator: { '@id': seo.PERSON_ID },
          url: config.siteUrl + path,
          keywords: (p.tags || []).join(', '),
          inLanguage: lang,
        },
      ]),
    ],
    content,
  });
}

/* ------------------------------------------------------------------ beyond */

function beyondPage({ lang }) {
  const c = contentStore.get(lang);
  const isFa = lang === 'fa';
  const path = `/${lang}/beyond-engineering/`;

  const content = `
${pageHead(lang, {
  eyebrow: t(lang, 'beyond.eyebrow'),
  title: t(lang, 'beyond.title'),
  lead: t(lang, 'beyond.lead'),
  crumbItems: [{ label: t(lang, 'nav.beyond'), href: path }],
})}
<section class="section">
  <div class="container beyond-list">
    ${c.beyond
      .map(
        (b, i) => `<article class="beyond-row beyond-${b.slug}" id="${esc(b.slug)}" data-reveal style="--delay:${i * 50}ms">
      <div class="beyond-row-visual" aria-hidden="true">
        <span class="beyond-glow"></span>
        <span class="beyond-icon beyond-icon-lg">${icon(b.icon, { size: 40 })}</span>
      </div>
      <div class="beyond-row-body">
        <p class="eyebrow">${esc(b.kicker)}</p>
        <h2>${esc(b.title)}</h2>
        <p>${esc(b.body)}</p>
        <p class="beyond-notes">${icon('book', { size: 15 })} ${esc(b.notes)}</p>
        <a class="link-arrow small" href="${url(lang, 'blog')}">${esc(isFa ? 'یادداشت‌های مرتبط' : 'Related notes')} ${icon(isFa ? 'arrowLeft' : 'arrowRight', { size: 14 })}</a>
      </div>
    </article>`
      )
      .join('')}
  </div>
</section>
<section class="section section-alt">
  <div class="container narrow">
    <div class="quote-card">
      ${icon('quote', { size: 28, cls: 'quote-icon' })}
      <h2>${esc(t(lang, 'beyond.noteTitle'))}</h2>
      <p>${esc(t(lang, 'beyond.note'))}</p>
      <p class="quote-sign">${esc(c.profile.name)}</p>
    </div>
  </div>
</section>
${newsletterBand(lang, { source: 'beyond' })}
`;

  return layout({
    lang,
    page: 'beyond',
    title: isFa ? 'فراتر از مهندسی — موسیقی، کوه، کد و کسب‌وکار' : 'Beyond Engineering — Music, Mountains, Code & Business',
    description: isFa
      ? 'علایق شخصی محمد مردانی کرانی: موسیقی، کوه‌نوردی، برنامه‌نویسی و یادگیری MBA و کسب‌وکار.'
      : 'The personal interests of Mohammad Mardani Korani: music, mountaineering, programming and MBA / business learning.',
    canonicalPath: path,
    jsonLd: [
      seo.graph([
        seo.person(lang),
        seo.website(lang),
        seo.breadcrumb(lang, [
          { label: t(lang, 'seo.breadcrumbHome'), href: `/${lang}/` },
          { label: t(lang, 'nav.beyond'), href: path },
        ]),
      ]),
    ],
    content,
  });
}

/* ----------------------------------------------------------------- contact */

function contactPage({ lang, status = null }) {
  const c = contentStore.get(lang);
  const isFa = lang === 'fa';
  const path = `/${lang}/contact/`;

  const content = `
${pageHead(lang, {
  eyebrow: t(lang, 'contact.eyebrow'),
  title: t(lang, 'contact.title'),
  lead: t(lang, 'contact.lead'),
  crumbItems: [{ label: t(lang, 'nav.contact'), href: path }],
})}
<section class="section">
  <div class="container contact-grid">
    <div class="contact-form-col">
      <h2 class="block-title">${esc(t(lang, 'contact.formTitle'))}</h2>
      <form class="contact-form" method="post" action="/api/contact" data-contact-form novalidate>
        <input type="hidden" name="lang" value="${lang}">
        <div class="field-row">
          <div class="field">
            <label for="cf-name">${esc(t(lang, 'contact.name'))}<span class="req">*</span></label>
            <input id="cf-name" name="name" type="text" required autocomplete="name" maxlength="120">
          </div>
          <div class="field">
            <label for="cf-email">${esc(t(lang, 'contact.email'))}<span class="req">*</span></label>
            <input id="cf-email" name="email" type="email" required autocomplete="email" maxlength="160" inputmode="email">
          </div>
        </div>
        <div class="field">
          <label for="cf-subject">${esc(t(lang, 'contact.subject'))}</label>
          <select id="cf-subject" name="subject">
            ${c.contact.subjects.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}
            <option value="other">${esc(isFa ? 'دیگر' : 'Other')}</option>
          </select>
        </div>
        <div class="field">
          <label for="cf-message">${esc(t(lang, 'contact.message'))}<span class="req">*</span></label>
          <textarea id="cf-message" name="message" rows="7" required minlength="10" maxlength="5000"></textarea>
        </div>
        <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
        <div class="form-foot">
          <button class="btn btn-primary" type="submit" data-submit-label="${esc(t(lang, 'contact.submit'))}">
            ${icon('send', { size: 16 })} <span>${esc(t(lang, 'contact.submit'))}</span>
          </button>
          <p class="privacy-note">${esc(t(lang, 'contact.responseNote'))}</p>
        </div>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>
    </div>

    <aside class="contact-side">
      ${status === 'sent' ? `<div class="alert alert-success" role="status">${icon('check', { size: 18 })} <div><strong>${esc(t(lang, 'contact.successTitle'))}</strong><p>${esc(t(lang, 'contact.successBody'))}</p></div></div>` : ''}
      <div class="side-card">
        <h2 class="side-card-title">${esc(t(lang, 'contact.directTitle'))}</h2>
        <ul class="contact-list">
          <li><a href="mailto:${esc(c.profile.email)}">${icon('mail', { size: 18 })} <span>${esc(c.profile.email)}</span></a></li>
          <li><a href="${esc(c.profile.linkedin)}" target="_blank" rel="noopener me">${icon('linkedin', { size: 18 })} <span>linkedin.com/in/mohammadmardani</span></a></li>
        </ul>
        <p class="muted small">${esc(t(lang, 'contact.responseNote'))}</p>
      </div>
      <div class="side-card portrait-card-sm">
        <img src="/images/avatar-320.jpg" width="72" height="72" alt="${esc(c.profile.photoAlt)}" loading="lazy" class="avatar-round">
        <div>
          <p class="side-name">${esc(c.profile.name)}</p>
          <p class="side-roles">${c.profile.roles.map((r) => esc(r)).join(' · ')}</p>
        </div>
      </div>
    </aside>
  </div>
</section>
`;

  return layout({
    lang,
    page: 'contact',
    title: isFa ? 'تماس با محمد مردانی کرانی' : 'Contact Mohammad Mardani Korani',
    description: isFa
      ? 'برای همکاری مهندسی، مشاوره فناوری، سخنرانی یا هر پرسش دیگری با محمد مردانی کرانی در تماس باشید.'
      : 'Get in touch with Mohammad Mardani Korani for engineering collaboration, technology advisory, speaking or any good question.',
    canonicalPath: path,
    jsonLd: [
      seo.graph([
        seo.person(lang),
        seo.website(lang),
        seo.breadcrumb(lang, [
          { label: t(lang, 'seo.breadcrumbHome'), href: `/${lang}/` },
          { label: t(lang, 'nav.contact'), href: path },
        ]),
        {
          '@type': 'ContactPage',
          url: config.siteUrl + path,
          mainEntity: { '@id': seo.PERSON_ID },
          inLanguage: lang,
        },
      ]),
    ],
    content,
  });
}

/* -------------------------------------------------------------- newsletter */

function newsletterPage({ lang, posts = [] }) {
  const c = contentStore.get(lang);
  const isFa = lang === 'fa';
  const path = `/${lang}/newsletter/`;

  const content = `
${pageHead(lang, {
  eyebrow: t(lang, 'newsletter.eyebrow'),
  title: t(lang, 'newsletter.title'),
  lead: t(lang, 'newsletter.lead'),
  crumbItems: [{ label: t(lang, 'newsletter.eyebrow'), href: path }],
})}
<section class="section">
  <div class="container newsletter-grid">
    <div class="newsletter-form-col">
      ${newsletterForm(lang, { variant: 'page', source: 'newsletter-page' })}
    </div>
    <aside class="newsletter-side">
      <div class="side-card">
        <h2 class="side-card-title">${esc(t(lang, 'newsletter.archive'))}</h2>
        <ul class="side-posts">
          ${posts
            .slice(0, 5)
            .map(
              (p) => `<li><a href="${postHref(lang, p.slug)}">
            <span class="side-post-title">${esc(p.title)}</span>
            <span class="side-post-meta">${num(p.reading_time, lang)} ${esc(t(lang, 'common.min'))}</span>
          </a></li>`
            )
            .join('')}
        </ul>
      </div>
      <div class="side-card mini-author">
        <img src="/images/avatar-320.jpg" width="64" height="64" alt="${esc(c.profile.photoAlt)}" loading="lazy" class="avatar-round">
        <div>
          <p class="side-name">${esc(c.profile.name)}</p>
          <p class="muted small">${esc(c.profile.shortBio)}</p>
        </div>
      </div>
    </aside>
  </div>
</section>
`;

  return layout({
    lang,
    page: 'newsletter',
    title: isFa ? 'خبرنامه — در ارتباط بمانیم | محمد مردانی کرانی' : 'Newsletter — Stay Connected | Mohammad Mardani Korani',
    description: t(lang, 'newsletter.lead'),
    canonicalPath: path,
    jsonLd: [
      seo.graph([
        seo.person(lang),
        seo.website(lang),
        seo.breadcrumb(lang, [
          { label: t(lang, 'seo.breadcrumbHome'), href: `/${lang}/` },
          { label: t(lang, 'newsletter.eyebrow'), href: path },
        ]),
      ]),
    ],
    content,
  });
}

/* ------------------------------------------------------------ status pages */

function messagePage({ lang, kind = 'pending' }) {
  const isFa = lang === 'fa';
  const map = {
    confirmed: { t: 'newsletter.confirmedTitle', b: 'newsletter.confirmedBody', icon: 'check', tone: 'success' },
    already: { t: 'newsletter.alreadyTitle', b: 'newsletter.alreadyBody', icon: 'check', tone: 'success' },
    pending: { t: 'newsletter.pendingTitle', b: 'newsletter.pendingBody', icon: 'mail', tone: 'info' },
    unsubscribed: { t: 'newsletter.unsubTitle', b: 'newsletter.unsubBody', icon: 'inbox', tone: 'info' },
    invalid: { t: 'newsletter.invalidTitle', b: 'newsletter.invalidBody', icon: 'close', tone: 'error' },
    sent: { t: 'contact.successTitle', b: 'contact.successBody', icon: 'check', tone: 'success' },
  };
  const cfg = map[kind] || map.pending;

  const content = `<section class="section message-section">
    <div class="container narrow">
      <div class="message-card tone-${cfg.tone}">
        <div class="message-icon">${icon(cfg.icon, { size: 28 })}</div>
        <h1>${esc(t(lang, cfg.t))}</h1>
        <p>${esc(t(lang, cfg.b))}</p>
        <div class="message-actions">
          <a class="btn btn-primary" href="${url(lang, 'home')}">${esc(isFa ? 'بازگشت به خانه' : 'Back to home')}</a>
          <a class="btn btn-ghost" href="${url(lang, 'blog')}">${esc(t(lang, 'nav.blog'))}</a>
        </div>
      </div>
    </div>
  </section>`;

  return layout({
    lang,
    page: 'message',
    title: `${t(lang, cfg.t)} — ${t(lang, 'meta.suffix')}`,
    description: t(lang, cfg.b),
    canonicalPath: `/${lang}/message/${kind}/`,
    noindex: true,
    content,
  });
}

/* ----------------------------------------------------------------- privacy */

function privacyPage({ lang }) {
  const isFa = lang === 'fa';
  const path = `/${lang}/privacy/`;
  const blocks = isFa
    ? [
        ['چه چیزی جمع‌آوری می‌شود', 'اگر عضو خبرنامه شوید: نشانی ایمیل، نام اختیاری، زبان ترجیحی و موضوع‌های مورد علاقه. اگر فرم تماس را پر کنید: نام، ایمیل، موضوع و متن پیام. داده‌های فنی حداقلی (زمان، نشانی IP و نوع مرورگر) برای امنیت و جلوگیری از سوءاستفاده ثبت می‌شود.'],
        ['چرا جمع‌آوری می‌شود', 'فقط برای همان کاری که شما خواسته‌اید: ارسال یادداشت‌های خبرنامه یا پاسخ به پیام شما. هیچ پروفایل تبلیغاتی ساخته نمی‌شود.'],
        ['با چه کسی به اشتراک گذاشته می‌شود', 'هیچ‌کس. داده‌ها فروخته یا اجاره داده نمی‌شوند. تنها سرویس‌های فنی لازم برای ارسال ایمیل و میزبانی سایت به این داده‌ها دسترسی پردازشی دارند.'],
        ['تأیید دو مرحله‌ای', 'عضویت خبرنامه فقط پس از کلیک روی لینک تأیید در ایمیل فعال می‌شود. تا آن زمان هیچ ایمیلی جز همان تأیید ارسال نمی‌شود.'],
        ['لغو عضویت', 'هر ایمیل خبرنامه یک لینک لغو عضویت دارد که در یک کلیک عمل می‌کند. پس از لغو، دیگر ایمیلی ارسال نمی‌شود و داده‌ها در فهرست غیرفعال باقی می‌مانند.'],
        ['نگهداری و حذف', 'پیام‌های تماس و فهرست مشترکین بیش از نیاز نگه داشته نمی‌شوند. برای حذف کامل داده‌های خود به info@mmardani.ir ایمیل بزنید.'],
      ]
    : [
        ['What is collected', 'If you subscribe: email address, optional first name, preferred language and topics of interest. If you use the contact form: name, email, subject and message. Minimal technical data (timestamp, IP address, browser type) is logged for security and abuse prevention.'],
        ['Why it is collected', 'Only to do what you asked for: send the newsletter notes, or reply to your message. No advertising profiles are built.'],
        ['Who it is shared with', 'Nobody. Data is never sold or rented. Only the technical services required to send email and host this site process it on my behalf.'],
        ['Double opt-in', 'A subscription becomes active only after you click the confirmation link in the email. Until then, nothing except that confirmation is ever sent.'],
        ['Unsubscribing', 'Every newsletter email contains a one-click unsubscribe link. After unsubscribing no further emails are sent, and the record is kept only as an inactive entry to honour that choice.'],
        ['Retention and deletion', 'Contact messages and the subscriber list are not kept longer than needed. To have your data deleted, email info@mmardani.ir.'],
      ];

  const content = `
${pageHead(lang, {
  eyebrow: isFa ? 'حقوقی' : 'Legal',
  title: isFa ? 'حریم خصوصی' : 'Privacy',
  lead: isFa
    ? 'این سایت داده‌های کمی جمع می‌کند و همان مقدار را هم جدی می‌گیرد.'
    : 'This site collects very little data — and treats that little seriously.',
  crumbItems: [{ label: t(lang, 'footer.privacy'), href: path }],
})}
<section class="section">
  <div class="container narrow">
    <div class="prose">
      ${blocks.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}
      <p class="muted small">${esc(isFa ? 'آخرین به‌روزرسانی' : 'Last updated')}: <time datetime="${esc(config.policyUpdated)}">${esc(formatDate(config.policyUpdated, lang))}</time></p>
    </div>
  </div>
</section>
`;
  return layout({
    lang,
    page: 'privacy',
    title: isFa ? 'حریم خصوصی — محمد مردانی کرانی' : 'Privacy — Mohammad Mardani Korani',
    description: isFa
      ? 'سیاست حریم خصوصی mmardani.ir: چه داده‌ای جمع می‌شود، چرا، چه کسی به آن دسترسی دارد و چطور حذفش کنید.'
      : 'Privacy policy for mmardani.ir: what data is collected, why, who can access it, and how to have it deleted.',
    canonicalPath: path,
    jsonLd: [
      seo.webPage({
        lang,
        path,
        name: isFa ? 'حریم خصوصی' : 'Privacy',
        description: isFa ? 'سیاست حریم خصوصی سایت و خبرنامه' : 'Privacy policy for the site and newsletter',
      }),
    ],
    content,
  });
}

function notFoundPage({ lang = 'en' }) {
  const isFa = lang === 'fa';
  const content = `<section class="section message-section">
    <div class="container narrow">
      <div class="message-card tone-error">
        <p class="error-code">404</p>
        <h1>${esc(t(lang, 'errors.notFoundTitle'))}</h1>
        <p>${esc(t(lang, 'errors.notFoundBody'))}</p>
        <form class="inline-search" action="/${lang}/blog/" method="get" role="search">
          <label class="sr-only" for="nf-q">${esc(t(lang, 'common.search'))}</label>
          <input id="nf-q" type="search" name="q" placeholder="${esc(t(lang, 'common.searchPlaceholder'))}">
          <button class="btn btn-primary" type="submit">${icon('search', { size: 16 })} ${esc(t(lang, 'common.search'))}</button>
        </form>
        <div class="message-actions">
          <a class="btn btn-ghost" href="${url(lang, 'home')}">${esc(isFa ? 'بازگشت به خانه' : 'Back to home')}</a>
        </div>
      </div>
    </div>
  </section>`;
  return layout({
    lang,
    page: 'error',
    title: `${t(lang, 'errors.notFoundTitle')} — ${t(lang, 'meta.suffix')}`,
    description: t(lang, 'errors.notFoundBody'),
    canonicalPath: `/${lang}/`,
    noindex: true,
    content,
  });
}


/* ------------------------------------------------------------------ search */

function searchForm(lang, q = '') {
  return `<form class="search-form" role="search" method="get" action="/${lang}/search/">
    <label class="sr-only" for="site-search">${esc(t(lang, 'search.title'))}</label>
    <span class="search-icon" aria-hidden="true">${icon('search', { size: 18 })}</span>
    <input id="site-search" type="search" name="q" value="${esc(q)}" placeholder="${esc(t(lang, 'search.placeholder'))}" autocomplete="off" spellcheck="false">
    <button class="btn btn-primary" type="submit">${esc(t(lang, 'search.submit'))}</button>
  </form>`;
}

function searchPage({ lang, q = '', results }) {
  const isFa = lang === 'fa';
  const path = `/${lang}/search/`;
  const c = contentStore.get(lang);
  const hasQuery = Boolean(results.query);
  const suggestions = ['about', 'expertise', 'projects', 'beyond', 'blog']
    .map((k) => `<a class="chip" href="${url(lang, k)}">${esc(t(lang, `nav.${k}`))}</a>`)
    .join('');

  const resultRow = (r, kind) => `<li class="search-result">
    <a href="${esc(r.href)}">
      <span class="search-kind">${esc(kind)}</span>
      <h3>${r.title}</h3>
      <p>${r.snippet || ''}</p>
      ${r.parent ? `<span class="search-parent">${esc(t(lang, 'search.inPage'))} ${esc(r.parent)}</span>` : ''}
    </a>
  </li>`;

  const body = `
${pageHead(lang, {
  eyebrow: t(lang, 'search.eyebrow'),
  title: t(lang, 'search.title'),
  lead: t(lang, 'search.lead'),
  crumbItems: [{ label: t(lang, 'search.eyebrow'), href: path }],
  meta: searchForm(lang, q),
})}

<section class="section">
  <div class="container search-wrap">
    ${hasQuery
      ? `<p class="search-summary" role="status">
          <strong>${num(results.total, lang)}</strong> ${esc(t(lang, 'search.results'))}
          ${esc(t(lang, 'search.resultsFor'))} <span class="search-term">${isFa ? '«' : '“'}${esc(results.query)}${isFa ? '»' : '”'}</span>
        </p>`
      : `<div class="search-empty">
          <p class="lead">${esc(t(lang, 'search.prompt'))}</p>
          <p class="muted">${esc(t(lang, 'search.suggestions'))}</p>
          <div class="chip-row">${suggestions}</div>
        </div>`}

    ${hasQuery && results.pages.length
      ? `<section class="search-group">
          <h2>${esc(t(lang, 'search.pages'))}</h2>
          <ul class="search-list">${results.pages.map((r) => resultRow(r, r.parent || esc(t(lang, 'nav.' + 'expertise')))).join('')}</ul>
        </section>`
      : ''}

    ${hasQuery && results.posts.length
      ? `<section class="search-group">
          <h2>${esc(t(lang, 'search.posts'))}</h2>
          <ul class="search-list">${results.posts
            .map(
              (r) => `<li class="search-result">
                <a href="${esc(r.href)}">
                  <span class="search-kind">${esc(t(lang, 'blog.minRead'))} ${num(r.reading_minutes || 1, lang)}</span>
                  <h3>${esc(r.title)}</h3>
                  <p>${r.snippet || ''}</p>
                  ${r.published_at ? `<span class="search-parent">${esc(formatDate(r.published_at, lang))}</span>` : ''}
                </a>
              </li>`
            )
            .join('')}</ul>
        </section>`
      : ''}

    ${hasQuery && !results.total
      ? `<div class="search-empty">
          <h2>${esc(t(lang, 'search.empty'))}</h2>
          <p class="muted">${esc(t(lang, 'search.emptyHint'))}</p>
          <div class="chip-row">${suggestions}</div>
        </div>`
      : ''}
  </div>
</section>

${newsletterBand(lang, { source: 'search' })}`;

  return layout({
    lang,
    page: 'search',
    title: hasQuery
      ? `${isFa ? '«' : '“'}${results.query}${isFa ? '»' : '”'} — ${t(lang, 'search.title')}`
      : `${t(lang, 'search.title')} — ${c.profile.name}`,
    description: t(lang, 'search.lead'),
    canonicalPath: path,
    noindex: true,
    content: body,
  });
}

module.exports = {
  searchPage, aboutPage,
  experiencePage,
  expertiseIndex,
  expertiseDetail,
  projectsIndex,
  projectDetail,
  beyondPage,
  contactPage,
  newsletterPage,
  messagePage,
  privacyPage,
  notFoundPage,
};
