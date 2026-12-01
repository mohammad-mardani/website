'use strict';
const { t, url, num} = require('../lib/i18n');
const { esc } = require('../lib/markdown');
const { icon } = require('./icons');
const { layout, sectionHeading, postCard, newsletterBand } = require('./layout');

const EXPERTISE_ICONS = {
  'electrical-engineering': 'bolt',
  'power-systems-engineering': 'layers',
  'industrial-automation': 'settings',
  'plc-scada': 'cpu',
  'instrumentation-control': 'trend',
  'it-management': 'shield',
  'technology-digital-transformation': 'globe',
};

function hero({ lang, c, stats }) {
  const p = c.profile;
  const isFa = lang === 'fa';
  return `<section class="hero hero--screen" aria-labelledby="hero-title">
    <div class="hero-bg" aria-hidden="true">
      <div class="hero-orb hero-orb-1"></div>
      <div class="hero-orb hero-orb-2"></div>
      <svg class="hero-grid" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M56 0H0v56" fill="none" stroke="currentColor" stroke-width=".5" opacity=".35"/>
          </pattern>
          <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="white" stop-opacity=".55"/>
            <stop offset="1" stop-color="white" stop-opacity="0"/>
          </linearGradient>
          <mask id="m"><rect width="100%" height="100%" fill="url(#fade)"/></mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" mask="url(#m)"/>
      </svg>
      <svg class="hero-circuit" viewBox="0 0 900 700" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
        <g fill="none" stroke="currentColor" stroke-width="1">
          <path d="M40 120h180v90h150"/>
          <path d="M40 300h120v-80h210"/>
          <path d="M700 80v140h-120"/>
          <path d="M860 300h-90v120h-160"/>
          <path d="M100 620h200v-90h120"/>
          <path d="M700 560h110v-90"/>
        </g>
        <g fill="currentColor">
          <circle cx="220" cy="120" r="3.5"/><circle cx="370" cy="210" r="3.5"/>
          <circle cx="160" cy="300" r="3.5"/><circle cx="700" cy="220" r="3.5"/>
          <circle cx="770" cy="420" r="3.5"/><circle cx="300" cy="620" r="3.5"/>
          <circle cx="810" cy="470" r="3.5"/>
        </g>
      </svg>
    </div>

    <div class="container hero-inner">
      <div class="hero-copy">
        <p class="eyebrow eyebrow-chip">
          <span class="pulse-dot" aria-hidden="true"></span>
          ${esc(c.profile.eyebrow || t(lang, 'home.eyebrow'))}
        </p>
        <h1 id="hero-title" class="hero-title">
          <span class="hero-title-line">${esc(t(lang, 'home.title1'))}</span>
          <span class="hero-title-line gradient-text">${esc(t(lang, 'home.title2'))}</span>
        </h1>
        <p class="hero-lead">${esc(t(lang, 'home.lead'))}</p>
        <div class="hero-actions">
          <a class="btn btn-primary btn-lg" href="${url(lang, 'projects')}">
            ${esc(t(lang, 'home.ctaPrimary'))} ${icon(isFa ? 'arrowLeft' : 'arrowRight', { size: 18 })}
          </a>
          <a class="btn btn-ghost btn-lg" href="${url(lang, 'blog')}">${icon('book', { size: 18 })} ${esc(t(lang, 'home.ctaSecondary'))}</a>
        </div>
        <dl class="hero-stats">
          ${stats
            .map(
              (s) => `<div class="stat">
              <dt class="stat-value">${esc(s.value)}</dt>
              <dd class="stat-label">${esc(s.label)}</dd>
            </div>`
            )
            .join('')}
        </dl>
      </div>

      <div class="hero-visual" data-parallax-root>
        <div class="portrait-halo" aria-hidden="true"></div>
        <div class="portrait-frame" data-parallax="6">
          <div class="portrait-inner">
            <picture>
              <source type="image/webp" srcset="/images/portrait-640.webp 640w, /images/portrait-1100.webp 1100w" sizes="(max-width: 780px) 88vw, 44vw">
              <img src="${esc(p.photo)}" srcset="/images/portrait-640.jpg 640w, /images/portrait-1100.jpg 1100w"
                   sizes="(max-width: 780px) 88vw, 44vw" width="1100" height="1100"
                   alt="${esc(p.photoAlt)}" fetchpriority="high" decoding="async" class="portrait-img">
            </picture>
            <div class="portrait-sheen" aria-hidden="true"></div>
          </div>
          <div class="portrait-ring" aria-hidden="true"></div>
          <div class="portrait-scan" aria-hidden="true"></div>
        </div>
        <div class="float-chip float-chip-1" data-parallax="12">${icon('cpu', { size: 15 })} <span>${esc(isFa ? 'PLC و SCADA' : 'PLC & SCADA')}</span></div>
        <div class="float-chip float-chip-2" data-parallax="18">${icon('bolt', { size: 15 })} <span>${esc(isFa ? 'سیستم‌های قدرت' : 'Power Systems')}</span></div>
        <div class="float-chip float-chip-3" data-parallax="9">${icon('shield', { size: 15 })} <span>${esc(isFa ? 'رهبری فناوری' : 'Technology Leadership')}</span></div>
      </div>
    </div>
  </section>`;
}

function pillars({ lang, c }) {
  const items = [
    { key: 'pillar1', icon: 'cpu', tone: 'teal' },
    { key: 'pillar2', icon: 'layers', tone: 'blue' },
    { key: 'pillar3', icon: 'sparkle', tone: 'violet' },
  ];
  return `<section class="section section--screen pillars-section" aria-labelledby="pillars-title">
    <div class="container">
      <div class="statement" data-reveal>
        <p class="statement-eyebrow">${esc(t(lang, 'home.pillarsTitle'))}</p>
        <h2 class="statement-line" id="pillars-title">${esc(t(lang, 'home.pillarsLead'))}</h2>
      </div>
      <div class="pillars-grid">
        ${items
          .map(
            (it, i) => `<article class="pillar-card tone-${it.tone}" data-reveal style="--delay:${i * 70}ms">
          <div class="pillar-icon">${icon(it.icon, { size: 22 })}</div>
          <h3>${esc(t(lang, `home.${it.key}.title`))}</h3>
          <p>${esc(t(lang, `home.${it.key}.body`))}</p>
        </article>`
          )
          .join('')}
      </div>
    </div>
  </section>`;
}

function expertiseSection({ lang, c }) {
  return `<section class="section section--screen expertise-section" aria-labelledby="expertise-title">
    <div class="container">
      <div class="section-split">
        ${sectionHeading(lang, { eyebrow: t(lang, 'expertise.eyebrow'), title: t(lang, 'home.expertiseTitle'), lead: t(lang, 'home.expertiseLead'), id: 'expertise-title' })}
        <a class="link-arrow" href="${url(lang, 'expertise')}">${esc(t(lang, 'common.viewAll'))} ${icon(lang === 'fa' ? 'arrowLeft' : 'arrowRight', { size: 16 })}</a>
      </div>
      <div class="expertise-grid">
        ${c.expertise
          .map(
            (e, i) => `<a class="expertise-card" href="/${lang}/expertise/${e.slug}/" data-reveal style="--delay:${i * 45}ms">
          <span class="expertise-num">${num(String(i + 1).padStart(2, '0'), lang)}</span>
          <span class="expertise-icon">${icon(EXPERTISE_ICONS[e.slug] || 'cpu', { size: 20 })}</span>
          <h3>${esc(e.title)}</h3>
          <p>${esc(e.summary)}</p>
          <span class="expertise-more">${icon(lang === 'fa' ? 'arrowLeft' : 'arrowRight', { size: 15 })}</span>
        </a>`
          )
          .join('')}
      </div>
    </div>
  </section>`;
}

function projectsSection({ lang, c }) {
  const projects = c.projects.slice(0, 3);
  return `<section class="section section--screen projects-section" aria-labelledby="projects-title">
    <div class="container">
      <div class="section-split">
        ${sectionHeading(lang, { eyebrow: t(lang, 'projects.eyebrow'), title: t(lang, 'home.projectsTitle'), lead: t(lang, 'home.projectsLead'), id: 'projects-title' })}
        <a class="link-arrow" href="${url(lang, 'projects')}">${esc(t(lang, 'common.viewAll'))} ${icon(lang === 'fa' ? 'arrowLeft' : 'arrowRight', { size: 16 })}</a>
      </div>
      <div class="project-grid">
        ${projects
          .map(
            (p, i) => `<article class="project-card" data-reveal style="--delay:${i * 70}ms">
          <div class="project-top">
            <span class="project-year">${esc(p.year)}</span>
            <span class="project-role">${esc(p.role)}</span>
          </div>
          <h3><a href="/${lang}/projects/${p.slug}/">${esc(p.title)}</a></h3>
          <p>${esc(p.summary)}</p>
          <ul class="tag-row">${(p.tags || []).map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>
          <a class="link-arrow small" href="/${lang}/projects/${p.slug}/">${esc(t(lang, 'common.viewProject'))} ${icon(lang === 'fa' ? 'arrowLeft' : 'arrowRight', { size: 14 })}</a>
        </article>`
          )
          .join('')}
      </div>
    </div>
  </section>`;
}

function beyondSection({ lang, c }) {
  return `<section class="section section--screen beyond-section" aria-labelledby="beyond-title">
    <div class="container">
      <div class="section-split">
        ${sectionHeading(lang, { eyebrow: t(lang, 'beyond.eyebrow'), title: t(lang, 'home.beyondTitle'), lead: t(lang, 'home.beyondLead'), id: 'beyond-title' })}
        <a class="link-arrow" href="${url(lang, 'beyond')}">${esc(t(lang, 'common.viewAll'))} ${icon(lang === 'fa' ? 'arrowLeft' : 'arrowRight', { size: 16 })}</a>
      </div>
      <div class="beyond-grid">
        ${c.beyond
          .map(
            (b, i) => `<a class="beyond-card beyond-${b.slug}" href="/${lang}/beyond-engineering/#${b.slug}" data-reveal style="--delay:${i * 60}ms">
          <span class="beyond-glow" aria-hidden="true"></span>
          <span class="beyond-icon">${icon(b.icon, { size: 24 })}</span>
          <span class="beyond-kicker">${esc(b.kicker)}</span>
          <h3>${esc(b.title)}</h3>
          <p>${esc(b.body)}</p>
        </a>`
          )
          .join('')}
      </div>
    </div>
  </section>`;
}

function writingSection({ lang, posts }) {
  if (!posts.length) return '';
  return `<section class="section section--screen writing-section" aria-labelledby="writing-title">
    <div class="container">
      <div class="section-split">
        ${sectionHeading(lang, { eyebrow: t(lang, 'blog.eyebrow'), title: t(lang, 'home.blogTitle'), lead: t(lang, 'home.blogLead'), id: 'writing-title' })}
        <a class="link-arrow" href="${url(lang, 'blog')}">${esc(t(lang, 'common.viewAll'))} ${icon(lang === 'fa' ? 'arrowLeft' : 'arrowRight', { size: 16 })}</a>
      </div>
      <div class="post-grid">
        ${posts.map((p) => postCard(lang, p)).join('')}
      </div>
    </div>
  </section>`;
}

module.exports = function homePage({ lang, posts, postCount }) {
  const c = require('../lib/content').get(lang);
  const stats = c.stats.map((s) => ({ ...s, value: s.value === 'auto' ? countLabel(postCount, lang) : s.value }));

  const content = `
${hero({ lang, c, stats })}
${pillars({ lang, c })}
${expertiseSection({ lang, c })}
${projectsSection({ lang, c })}
${beyondSection({ lang, c })}
${writingSection({ lang, posts })}
${newsletterBand(lang, { source: 'home' })}
`;

  const jsonLd = [
    require('../lib/seo').graph([
      require('../lib/seo').person(lang),
      require('../lib/seo').website(lang),
      {
        '@type': 'ProfilePage',
        mainEntity: { '@id': require('../lib/seo').PERSON_ID },
        isPartOf: { '@id': require('../lib/seo').SITE_ID },
        inLanguage: lang,
      },
      require('../lib/seo').itemList(lang, {
        name: lang === 'fa' ? 'تخصص‌ها' : 'Expertise',
        path: `/${lang}/`,
        items: c.expertise.map((e) => ({ name: e.title, path: `/${lang}/expertise/${e.slug}/` })),
      }),
    ]),
  ];

  return layout({
    lang,
    page: 'home',
    title: t(lang, 'meta.homeTitle'),
    description: t(lang, 'meta.homeDesc'),
    canonicalPath: `/${lang}/`,
    jsonLd,
    content,
  });
};

function countLabel(n, lang) {
  return `${num(n, lang)}+`;
}
