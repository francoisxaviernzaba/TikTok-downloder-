// TiktMeta HTML templates (content-driven, per-locale with English fallback).
import { TOOL_CATEGORIES, CATEGORIES, CORE_TOOLS, RELATED_GUIDES, BLOG_TO_TOOL_MAP, RELATED_SIBLINGS, ROOT_LEVEL_BLOG_SLUGS, SHORT_SLUGS, SHORT_BLOG_SLUGS, SHORT_PAGE_SLUGS } from './data.mjs';
import { LOCALES, DEFAULT_LOCALE, lp, RTL } from './i18n.mjs';
import { getContent, getLocaleContent, localizedTools, localizedBlog, localizedPages, fill } from './content.mjs';
import { headerJS, renderHeader } from './header.mjs';
import { icon, CATEGORY_ICON } from './icons.mjs';
import { buildToolJsonLd } from './lib/schema/toolSchema.mjs';

const SITE = 'TiktMeta';
const DOMAIN = (process.env.SITE_DOMAIN || 'https://tiktmeta.com').replace(/\/$/, '');
const ASSET_V = process.env.ASSET_V || String(Date.now());

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ORG_LD = { '@context': 'https://schema.org', '@type': 'Organization', name: SITE, url: DOMAIN + '/', logo: DOMAIN + '/assets/img/logo.svg' };
const WEBSITE_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE,
  url: DOMAIN + '/',
  potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: DOMAIN + '/tools?q={search_term_string}' }, 'query-input': 'required name=search_term_string' },
};

function crumbLd(locale, trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: DOMAIN + lp(locale, it.route) })),
  };
}

function head({ title, description, locale, makeUrl, jsonLd, noindex }) {
  const canonical = DOMAIN + makeUrl(locale);
  const rawDescription = String(description || '').replace(/\\b(undefined|null)\\b/gi, '').replace(/\\s+/g, ' ').trim();
  const validDescription = rawDescription.length >= 40 && rawDescription.length <= 500;
  const safeDescription = validDescription ? rawDescription : `${title} — Explore TiktMeta's free TikTok tools and practical guides.`;
  // Missing or placeholder descriptions must never be indexable.
  const metaDesc = safeDescription.length > 155 ? safeDescription.slice(0, 152) + '...' : safeDescription;
  noindex = Boolean(noindex || !validDescription);
  const validAlternates = LOCALES
    .map((l) => ({ code: l.code, route: makeUrl(l.code) }))
    .filter((item) => typeof item.route === 'string' && item.route.length > 0);
  const hreflangs = validAlternates
    .map((item) => `<link rel="alternate" hreflang="${item.code}" href="${DOMAIN + item.route}" />`)
    .join('\n    ');
  const defaultRoute = makeUrl(DEFAULT_LOCALE) || makeUrl(locale);
  const xDefault = `<link rel="alternate" hreflang="x-default" href="${DOMAIN + defaultRoute}" />`;
  const robots = noindex
    ? '<meta name="robots" content="noindex, follow" />'
    : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />';
  const graph = [ORG_LD, WEBSITE_LD, ...(Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : [])];
  const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`;
  return `<!doctype html>
<html lang="${locale}" dir="${RTL.has(locale) ? 'rtl' : 'ltr'}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://tiktmeta-api.xfrancois786.workers.dev; font-src 'self' https:; base-uri 'self'; form-action 'self';">
  <title>${esc(title)} — ${SITE}</title>
  <meta name="description" content="${esc(metaDesc)}" />
  ${robots}
  <meta name="author" content="${SITE}" />
  <link rel="canonical" href="${canonical}" />
  ${hreflangs}
  ${xDefault}
  <meta property="og:site_name" content="${SITE}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(metaDesc)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${DOMAIN}/assets/img/og-image.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(metaDesc)}" />
  <meta name="twitter:image" content="${DOMAIN}/assets/img/og-image.jpg" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="manifest" href="/manifest.json" />
  <link rel="alternate" type="application/rss+xml" title="${SITE} Blog" href="${DOMAIN}/feed.xml" />
  <link rel="preconnect" href="https://tiktmeta-api.xfrancois786.workers.dev" />
  <script>
    (function(){try{var t=localStorage.getItem('theme');if(!t)t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';if(t==='dark')document.documentElement.classList.add('dark');else document.documentElement.classList.remove('dark');document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.classList.add('dark');document.documentElement.setAttribute('data-theme','dark');}})();
  </script>
  <link rel="stylesheet" href="/assets/css/tailwind.css?v=${ASSET_V}" />
  <link rel="stylesheet" href="/assets/css/style.css?v=${ASSET_V}" />
  ${ld}
</head>`;
}

function footer(locale) {
  const c = getContent(locale);
  const ui = c.ui;
  const tools = localizedTools(locale);
  const pages = localizedPages(locale);
  const pageUrl = (key) => {
    const p = pages.find((pg) => pg.key === key);
    return lp(locale, '/' + (p ? p.urlSlug : key));
  };
  const toolsCol = (cat) =>
    `<div class="footer-col"><p class="footer-label">${icon(CATEGORY_ICON[cat], 16, 'ico')} ${c.categoryLabels[cat]}</p>${tools.filter((t) => t.category === cat).map((t) => `<a href="${lp(locale, '/tools/' + t.urlSlug)}">${esc(t.title)}</a>`).join('')}</div>`;
  const cols = TOOL_CATEGORIES.map(toolsCol).join('\n        ');
  return `<footer class="site-footer"><div class="wrap footer-grid">
        <div class="footer-col footer-about">
          <div class="brand"><span class="brand-mark ico-wrap">${icon('download', 22, 'ico')}</span><span class="brand-name">${SITE}</span></div>
          <p class="muted">${ui.footer.tagline}</p>
          <div class="badges"><span class="badge">${icon('shield', 14, 'ico')}${ui.common.safePrivate}</span><span class="badge">${icon('user-check', 14, 'ico')}${ui.common.noReg}</span></div>
          <p class="fineprint">${SITE} ${ui.common.independent}</p>
        </div>
        <div class="footer-col"><p class="footer-label">${ui.common.quickLinks}</p>
          <a href="${pageUrl('about')}">${ui.nav.about}</a>
          <a href="${pageUrl('contact')}">${ui.nav.contact}</a>
          <a href="${pageUrl('faq')}">${ui.nav.faq}</a>
        </div>
        <div class="footer-col"><p class="footer-label">${ui.common.legal}</p>
          <a href="${pageUrl('terms')}" rel="nofollow">Terms of Service</a>
          <a href="${pageUrl('privacy')}" rel="nofollow">Privacy Policy</a>
          <a href="${pageUrl('dmca')}" rel="nofollow">DMCA</a>
          <a href="${pageUrl('cookies')}" rel="nofollow">Cookie Policy</a>
        </div>
        <div class="footer-col"><p class="footer-label">${ui.common.alternatives || 'Alternatives'}</p>${localizedBlog(locale).filter((b) => ROOT_LEVEL_BLOG_SLUGS.includes(b.slug)).map((b) => `<a href="${lp(locale, '/' + b.urlSlug)}">${esc(b.title)}</a>`).join('')}</div>
        ${cols}
      </div>
      <div class="wrap footer-bottom">
        <p class="fineprint">© ${new Date().getFullYear()} ${SITE}. ${ui.common.rights}</p>
        <p class="fineprint">${ui.common.freeForever}</p>
        <p class="fineprint">${ui.common.madeWith} ❤️ in the Dominican Republic</p>
      </div>
    </footer>`;
}

function form(locale, kind = 'video') {
  const ui = getContent(locale).ui;
  return `<form id="dl" class="dl-form" data-locale="${locale}" data-kind="${kind}">
    <input type="text" id="url" name="url" placeholder="${ui.common.paste}" autocomplete="off" required />
    <button type="submit" class="dl-btn">${icon('search', 18, 'ico')}${ui.common.search}</button>
  </form>
  <div id="result" class="dl-result" hidden></div>`;
}

// Map each tool slug to the kind of real data it should fetch/show.
const TOOL_KIND = {
  'tiktok-to-mp3': 'audio', 'tiktok-sound-downloader': 'audio', 'tiktok-music-downloader': 'audio',
  'tiktok-audio-extractor': 'audio', 'tiktok-sound-as-ringtone': 'audio', 'tiktok-voice-downloader': 'audio',
  'tiktok-original-sound-downloader': 'audio', 'tiktok-trending-sound-finder': 'audio', 'tiktok-podcast-downloader': 'audio',
  'tiktok-photo-downloader': 'photo', 'tiktok-slideshow-downloader': 'photo', 'tiktok-carousel-downloader': 'photo',
  'tiktok-live-photo-downloader': 'photo', 'tiktok-to-jpg': 'photo', 'tiktok-to-png': 'photo',
  'tiktok-wallpaper-downloader': 'photo',
  'tiktok-thumbnail-downloader': 'cover',
  'tiktok-profile-picture-downloader': 'user',
  'tiktok-caption-downloader': 'caption', 'tiktok-transcript-generator': 'caption', 'tiktok-video-to-text': 'caption',
  'tiktok-subtitle-downloader': 'caption', 'tiktok-auto-caption-generator': 'caption',
  'tiktok-profile-downloader': 'user', 'tiktok-analytics-checker': 'user', 'tiktok-follower-counter': 'user',
  'tiktok-money-calculator': 'user',
};
function toolKind(slug) { return TOOL_KIND[slug] || 'video'; }

// These advertised tools are not implemented by the current provider/API.
// Keep their explanatory pages available to visitors, but do not present a
// non-working form or let thin feature claims enter Google's index.
const UNSUPPORTED_TOOL_SLUGS = new Set([
  'tiktok-to-gif', 'tiktok-story-downloader', 'tiktok-playlist-downloader',
  'tiktok-transcript-generator',
]);

// Given a route in the default (English) locale, return the equivalent route
// for the target locale (e.g. /tools/tiktok-downloader → /es/tools/descargar-tiktok).
// Falls back to the locale root when no equivalent exists.
function localeRouteFor(targetLocale, englishRoute) {
  if (englishRoute === '/') return lp(targetLocale, '/');
  if (englishRoute === '/tools') return lp(targetLocale, '/tools');
  if (englishRoute === '/blog') return lp(targetLocale, '/blog');

  const toolMatch = englishRoute.match(/^\/tools\/([^/]+)$/);
  if (toolMatch) {
    const enTool = localizedTools(DEFAULT_LOCALE).find((t) => t.urlSlug === toolMatch[1]);
    if (enTool) {
      const targetTool = localizedTools(targetLocale).find((t) => t.slug === enTool.slug);
      if (targetTool) return lp(targetLocale, '/tools/' + targetTool.urlSlug);
    }
  }

  const blogMatch = englishRoute.match(/^\/blog\/([^/]+)$/);
  if (blogMatch) {
    const enPost = localizedBlog(DEFAULT_LOCALE).find((p) => p.urlSlug === blogMatch[1]);
    if (enPost) {
      const targetPost = localizedBlog(targetLocale).find((p) => p.slug === enPost.slug);
      if (targetPost) return lp(targetLocale, '/blog/' + targetPost.urlSlug);
    }
  }

  const pageMatch = englishRoute.match(/^\/([^/]+)$/);
  if (pageMatch) {
    const enPage = localizedPages(DEFAULT_LOCALE).find((pg) => pg.urlSlug === pageMatch[1]);
    if (enPage) {
      const targetPage = localizedPages(targetLocale).find((pg) => pg.slug === enPage.slug);
      if (targetPage) return lp(targetLocale, '/' + targetPage.urlSlug);
    }
  }

  return lp(targetLocale, '/');
}

// Render explicit sibling cross-links from RELATED_SIBLINGS for a given page.
function relatedPagesHtml(slug, kind, locale, ui) {
  const siblings = kind === 'tool' ? RELATED_SIBLINGS[slug] : RELATED_SIBLINGS[slug];
  if (!siblings || !siblings.length) return '';
  const title = kind === 'tool' ? (ui.common.relatedPages || 'Related pages') : (ui.common.relatedPages || 'Related pages');
  const items = siblings.map((s) => {
    if (kind === 'tool') {
      const t = localizedTools(locale).find((x) => x.slug === s);
      if (!t) return '';
      return `<a class="card tool-card" href="${lp(locale, '/tools/' + t.urlSlug)}"><h3>${esc(t.title)}</h3><span class="go">${ui.common.open} ${icon('arrow-right', 16, 'ico')}</span></a>`;
    }
    const p = localizedBlog(locale).find((x) => x.slug === s);
    if (!p) return '';
    const pLink = ROOT_LEVEL_BLOG_SLUGS.includes(p.slug) ? lp(locale, '/' + p.urlSlug) : lp(locale, '/blog/' + p.urlSlug);
    return `<a class="card post-card" href="${pLink}"><h3>${esc(p.title)}</h3></a>`;
  }).join('');
  return `<section class="section"><h2>${esc(title)}</h2><p class="lead">${ui.common.relatedPagesLead || 'Pages that answer the same question'}</p><div class="grid ${kind === 'tool' ? 'tool-grid' : 'post-grid'}">${items}</div></section>`;
}

function shell({ title, description, locale, makeUrl, jsonLd, body, script = true, noindex = false }) {
  const route = makeUrl(locale);
  return `${head({ title, description, locale, makeUrl, jsonLd, noindex })}
<body>
  ${renderHeader(locale, route)}
  <main class="wrap main">
    ${body}
  </main>
  ${footer(locale)}
  <script>${headerJS}</script>
  <script>window.TIKTMETA_API="https://tiktmeta-api.xfrancois786.workers.dev";</script>
  <script src="/assets/js/main.js?v=${ASSET_V}" defer></script>
  ${script ? '<script src="/assets/js/downloader.js?v=' + ASSET_V + '" defer></script>' : ''}
</body>
</html>`;
}

// ---- pages ----
export function home(locale) {
  const c = getContent(locale);
  const ui = c.ui;
  const tools = localizedTools(locale);
  const home = c.home || {};
  const ld = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: SITE, applicationCategory: 'MultimediaApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: ui.hero.subtitle };
  const steps = c.catCopy.video.steps;
  const features = (home.features || [])
    .map((f) => `<div class="card feature-card"><span class="feature-ico ico-wrap">${icon(f.icon, 22, 'ico')}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`)
    .join('\n      ');
  const guide = home.guide || { sections: [] };
  const faq = home.faq || { items: [] };
  const faqLd = faq.items.length
    ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.items.map((f) => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) }
    : null;
  const body = `
  <section class="hero">
    <h1>${esc(ui.hero.title)}</h1>
    <p>${esc(ui.hero.subtitle)}</p>
    ${form(locale)}
  </section>
  <section class="section"><h2>${ui.steps.title}</h2><p class="lead">${ui.steps.lead}</p>
    <div class="grid grid-3">${steps.map((s, i) => `<div class="card"><span class="step-num">${i + 1}</span><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></div>`).join('')}</div>
  </section>
  <section class="section"><h2>${esc(home.featuresTitle || ui.common.whyChoose || 'Why choose ' + SITE)}</h2>
    <div class="grid grid-3">${features}</div>
  </section>
  <section class="section"><h2>${ui.common.quickLinks}</h2><p class="lead">${ui.common.otherToolsLead}</p>
    <div class="grid tool-grid">
      ${CORE_TOOLS.map((canonical) => {
        const t = tools.find((x) => x.slug === canonical);
        if (!t) return '';
        return `<a class="card tool-card" href="${lp(locale, '/tools/' + t.urlSlug)}"><h3>${esc(t.title)}</h3><span class="go">${ui.common.open} ${icon('arrow-right', 16, 'ico')}</span></a>`;
      }).join('')}
      <a class="card tool-card" href="${lp(locale, '/tools')}">
        <h3>${ui.nav.tools}</h3>
        <span class="go">${ui.common.open} ${icon('arrow-right', 16, 'ico')}</span>
      </a>
      <a class="card tool-card" href="${lp(locale, '/blog')}">
        <h3>${ui.nav.blog}</h3>
        <span class="go">${ui.common.open} ${icon('arrow-right', 16, 'ico')}</span>
      </a>
    </div>
  </section>
  ${guide.sections.length ? `<article class="post-body section"><h2>${esc(guide.title)}</h2>${guide.lead ? `<p class="lead">${esc(guide.lead)}</p>` : ''}${guide.sections.map((s) => `<h3>${esc(s.h)}</h3><p>${esc(s.p)}</p>`).join('\n    ')}</article>` : ''}
  ${home.responsible ? `<section class="section"><div class="card"><p class="muted">${esc(home.responsible)}</p></div></section>` : ''}
  ${faq.items.length ? `<section class="section"><h2>${esc(faq.title)}</h2>${faq.lead ? `<p class="lead">${esc(faq.lead)}</p>` : ''}${faq.items.map((f) => `<details class="faq-item"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</section>` : ''}
  <section class="section"><div class="card cta"><h2 style="margin-top:0">${ui.cta.title}</h2><p class="muted">${ui.cta.text}</p><p><a class="dl-btn" href="#dl">${ui.common.getStarted}</a></p></div></section>`;
  return shell({ title: ui.hero.title, description: ui.hero.subtitle, locale, makeUrl: (lc) => lp(lc, '/'), jsonLd: faqLd ? [ld, faqLd] : ld, body });
}

export function toolsIndex(locale) {
  const c = getContent(locale);
  const ui = c.ui;
  const tools = localizedTools(locale);
  const ld = [
    crumbLd(locale, [{ name: ui.nav.home, route: '/' }, { name: ui.nav.tools, route: '/tools' }]),
    { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: tools.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.title, url: DOMAIN + lp(locale, `/tools/${t.urlSlug}`) })) },
  ];
  const body = `
  <section class="section"><h1>${ui.nav.tools}</h1><p class="lead">${ui.common.otherToolsLead}</p></section>
  ${TOOL_CATEGORIES.map((cat) => {
    const catTools = tools.filter((t) => t.category === cat);
    return `<section class="section" id="${cat}"><h2>${icon(CATEGORY_ICON[cat], 22, 'ico')} ${c.categoryLabels[cat]}</h2>
    <div class="grid tool-grid">${catTools.map((t) => {
      const item = (c.tools && c.tools[t.slug]) || null;
      const desc = item?.intro || `${t.title} — download TikTok ${t.category} content easily and for free.`;
      return `<a class="card tool-card" href="${lp(locale, '/tools/' + t.urlSlug)}"><h3>${esc(t.title)}</h3><p class="tool-desc">${esc(desc)}</p><span class="go">${ui.common.open} ${icon('arrow-right', 16, 'ico')}</span></a>`;
    }).join('')}</div></section>`;
  }).join('\n  ')}`;
  return shell({ title: ui.nav.tools, description: ui.common.otherToolsLead, locale, makeUrl: (lc) => lp(lc, '/tools'), jsonLd: ld, body, script: false });
}

export function toolPage(locale, tool) {
  const c = getContent(locale);
  const ui = c.ui;
  const copy = c.catCopy[tool.category];
  const item = (c.tools && c.tools[tool.slug]) || null;
  const h1 = item?.h1 || tool.h1;
  const intro = item?.intro || fill(copy.intro, { t: tool.title });
  const steps = item?.steps || copy.steps;
  const faqs = item?.faqs || c.toolFaq.map((f) => [fill(f[0], { t: tool.title }), f[1]]);
  const sections = item?.sections || [];
  const unsupported = UNSUPPORTED_TOOL_SLUGS.has(tool.slug);

  // Locale-aware canonical URL for this tool page (used by SoftwareApplication + breadcrumbs).
  const canonicalUrl = DOMAIN + lp(locale, '/tools/' + tool.urlSlug);

  // Locale-aware breadcrumb URLs.
  const breadcrumbs = [
    { name: ui.nav.home, url: DOMAIN + lp(locale, '/') },
    { name: ui.nav.tools, url: DOMAIN + lp(locale, '/tools') },
    { name: h1, url: canonicalUrl },
  ];

  // Map visible on-page FAQs to { question, answer } for JSON-LD visible parity.
  const faqItems = faqs.map((f) => ({ question: f[0], answer: f[1] }));

  // Build SoftwareApplication + BreadcrumbList + FAQPage (if visible) JSON-LD via reusable builder.
  const toolJsonLd = buildToolJsonLd({
    locale,
    origin: DOMAIN,
    tool: { name: h1, description: intro, canonicalUrl },
    breadcrumbs,
    faqs: faqItems,
  });

  // Optional HowTo schema for device tools (kept separate from the core three schemas).
  const howToLd = tool.category === 'device'
    ? [{
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: tool.title,
        step: steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s[0], text: s[1] })),
      }]
    : [];

  const ld = [...toolJsonLd, ...howToLd];
  const tp = c.toolPage || {};
  const featStrip = (tp.features || [])
    .map((f) => `<div class="mini-feat"><span class="ico-wrap">${icon(f.icon, 18, 'ico')}</span><span><strong>${esc(f.label)}</strong><small>${esc(f.text)}</small></span></div>`)
    .join('');
  const compat = tp.compat
    ? `<section class="section"><h2>${esc(tp.compat.title)}</h2>${tp.compat.lead ? `<p class="lead">${esc(tp.compat.lead)}</p>` : ''}<div class="compat-grid">${(tp.compat.items || []).map((it) => `<div class="compat-item"><strong>${esc(it[0])}</strong><span>${esc(it[1])}</span></div>`).join('')}</div></section>`
    : '';
  const responsible = tp.responsible
    ? `<section class="section"><div class="card"><h3 style="margin-top:0">${esc(ui.common.responsibleUse || 'Responsible Use')}</h3><p class="muted">${esc(tp.responsible)}</p></div></section>`
    : '';
  const body = `
  <div class="crumbs"><a href="${lp(locale, '/')}">${ui.nav.home}</a> / <a href="${lp(locale, '/tools')}">${ui.nav.tools}</a> / ${esc(tool.title)}</div>
  <section class="hero tool-hero">
    <h1>${esc(h1)}</h1>
    <p>${esc(intro)}</p>
    ${unsupported ? `<p class="card muted">This feature is not available yet. We have disabled the downloader until a reliable implementation is ready.</p>` : form(locale, toolKind(tool.slug))}
    ${featStrip ? `<div class="feature-strip">${featStrip}</div>` : ''}
  </section>
  <section class="section"><h2>${ui.steps.title}</h2><div class="grid grid-3">
    ${steps.map((s, i) => `<div class="card"><span class="step-num">${i + 1}</span><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></div>`).join('')}
  </div></section>
  ${sections.length ? `<article class="post-body section">${sections.map((s) => `<h2>${esc(s.h)}</h2><p>${esc(s.p)}</p>`).join('\n    ')}</article>` : ''}
  ${compat}
  ${responsible}
  <section class="section"><h2>${ui.nav.faq}</h2>${faqs.map((f) => `<details class="faq-item"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</section>
  <section class="section"><h2>${ui.common.relatedTools || 'Related Tools'}</h2><p class="lead">${ui.common.relatedToolsLead || 'More tools like this one'}</p>
    <div class="grid tool-grid">${localizedTools(locale).filter((t) => t.category === tool.category && t.slug !== tool.slug).slice(0, 6).map((t) => `<a class="card tool-card" href="${lp(locale, '/tools/' + t.urlSlug)}"><h3>${esc(t.title)}</h3><span class="go">${ui.common.open} ${icon('arrow-right', 16, 'ico')}</span></a>`).join('')}</div>
  </section>
  <section class="section"><h2>${ui.common.relatedGuides || 'Related Guides'}</h2><p class="lead">${ui.common.relatedGuidesLead || 'Learn more'}</p>
    <div class="grid post-grid">${(RELATED_GUIDES[tool.category] || []).slice(0, 2).map((blogSlug) => {
      const post = localizedBlog(locale).find((p) => p.urlSlug === blogSlug);
      if (!post) return '';
      const postLink = ROOT_LEVEL_BLOG_SLUGS.includes(post.slug) ? lp(locale, '/' + post.urlSlug) : lp(locale, '/blog/' + post.urlSlug);
      return `<a class="card post-card" href="${postLink}"><h3>${esc(post.title)}</h3></a>`;
    }).join('')}</div>
  </section>
  ${relatedPagesHtml(tool.slug, 'tool', locale, ui)}
  <section class="section"><div class="card cta"><h2 style="margin-top:0">${esc(ui.cta.title)}</h2><p class="muted">${esc(ui.cta.text)}</p><p><a class="dl-btn" href="#dl">${esc(ui.common.getStarted)}</a></p></div></section>`;
  return shell({ title: tool.title, description: intro, locale, makeUrl: (lc) => { const c = getContent(lc); if (lc !== DEFAULT_LOCALE && lc !== locale && !getLocaleContent(lc).toolTitles?.[tool.slug]) return null; const s = (c.toolSlugs || {})[tool.slug] || SHORT_SLUGS[tool.slug] || tool.slug; return lp(lc, '/tools/' + s); }, jsonLd: ld, body, noindex: unsupported });
}

// ---- alternative pages (root-level, standalone pages like SSSTik's competitor alternatives) ----
export function alternativePage(locale, alt) {
  const c = getContent(locale);
  const ui = c.ui;
  const item = (c.blog && c.blog[alt.slug]) || null;
  const h1 = item?.h1 || alt.title;
  const intro = item?.intro || '';
  const sections = item?.sections || [];
  const faqs = item?.faqs || [];
  const canonicalUrl = DOMAIN + lp(locale, '/' + alt.urlSlug);

  const breadcrumbs = [
    { name: ui.nav.home, url: DOMAIN + lp(locale, '/') },
    { name: h1, url: canonicalUrl },
  ];

  const faqItems = faqs.map((f) => ({ question: f[0], answer: f[1] }));

  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: h1, description: intro, url: canonicalUrl },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })) },
    ...(faqItems.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqItems.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) }] : []),
  ];

  const body = `
  <div class="crumbs"><a href="${lp(locale, '/')}">${ui.nav.home}</a> / ${esc(h1)}</div>
  <section class="hero tool-hero">
    <h1>${esc(h1)}</h1>
    <p>${esc(intro)}</p>
    ${form(locale, 'video')}
  </section>
  ${sections.map((s) => {
    const tableHtml = s.table
      ? `<table class="comparison-table"><thead><tr>${s.table.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${s.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
      : `<p>${esc(s.p)}</p>`;
    return `<h2>${esc(s.h)}</h2>${tableHtml}`;
  }).join('\n    ')}
  ${faqs.length ? `<section class="section"><h2>${ui.nav.faq}</h2>${faqs.map((f) => `<details class="faq-item"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</section>` : ''}
  <section class="section"><h2>${ui.common.relatedTools || 'Related Tools'}</h2><p class="lead">${ui.common.otherToolsLead || 'Everything you can save from TikTok'}</p>
    <div class="grid tool-grid">${localizedTools(locale).slice(0, 8).map((t) => `<a class="card tool-card" href="${lp(locale, '/tools/' + t.urlSlug)}"><h3>${esc(t.title)}</h3><span class="go">${ui.common.open} ${icon('arrow-right', 16, 'ico')}</span></a>`).join('')}</div>
  </section>
  <section class="section"><div class="card cta"><h2 style="margin-top:0">${esc(ui.cta.title)}</h2><p class="muted">${esc(ui.cta.text)}</p><p><a class="dl-btn" href="#dl">${esc(ui.common.getStarted)}</a></p></div></section>`;
  const hasUsefulLocalizedContent = Boolean(intro.trim() && sections.length);
  return shell({ title: h1, description: intro, locale, makeUrl: (lc) => { const c = getContent(lc); const item = getLocaleContent(lc).blog?.[alt.slug]; if (lc !== locale && (!item || typeof item.intro !== 'string' || item.intro.trim().length < 40 || !Array.isArray(item.sections) || !item.sections.length)) return null; const s = (c.blogSlugs || {})[alt.slug] || SHORT_BLOG_SLUGS[alt.slug] || alt.slug; return lp(lc, '/' + s); }, jsonLd: ld, body, noindex: !hasUsefulLocalizedContent });
}

export function blogIndex(locale) {
  const c = getContent(locale);
  const ui = c.ui;
  const blog = localizedBlog(locale);
  const postUrl = (p) => ROOT_LEVEL_BLOG_SLUGS.includes(p.slug) ? lp(locale, '/' + p.urlSlug) : lp(locale, '/blog/' + p.urlSlug);
  const ld = [
    crumbLd(locale, [{ name: ui.nav.home, route: '/' }, { name: ui.nav.blog, route: '/blog' }]),
    { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: blog.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: DOMAIN + postUrl(p) })) },
  ];
  const body = `
  <section class="section"><h1>${ui.nav.blog}</h1><p class="lead">${ui.common.otherToolsLead}</p></section>
  ${[...new Set(blog.map((p) => p.category))].map((cat) => `<section class="section"><h2>${cat.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())}</h2>
    <div class="grid post-grid">${blog.filter((p) => p.category === cat).map((p) => `<a class="card post-card" href="${postUrl(p)}"><h3>${esc(p.title)}</h3></a>`).join('')}</div></section>`).join('\n  ')}`;
  return shell({ title: ui.nav.blog, description: ui.common.otherToolsLead, locale, makeUrl: (lc) => lp(lc, '/blog'), jsonLd: ld, body, script: false });
}

export function blogPost(locale, post) {
  const c = getContent(locale);
  const ui = c.ui;
  const bb = c.blogBody;
  const item = (c.blog && c.blog[post.slug]) || null;
  const h1 = item?.h1 || post.h1;
  const intro = item?.intro || fill(bb.intro, { t: post.title });
  const sections = item?.sections || bb.sections.map((s) => ({ h: fill(s[0], { t: post.title }), p: fill(s[1], { t: post.title }) }));
  const faqs = item?.faqs || [];
  const primaryToolSlug = BLOG_TO_TOOL_MAP[post.slug];
  const primaryTool = primaryToolSlug ? localizedTools(locale).find((t) => t.slug === primaryToolSlug) : null;
  const primaryToolUrl = primaryTool ? lp(locale, '/tools/' + primaryTool.urlSlug) : null;
  const primaryToolHtml = primaryTool
    ? `<p class="contextual-link"><strong>${ui.common.tryTool || 'Try it:'}</strong> <a href="${primaryToolUrl}">${esc(primaryTool.title)}</a> — ${ui.common.downloadTiktok || 'download TikTok videos without watermark'}.</p>`
    : '';
  const ctaBox = primaryTool
    ? `<section class="section"><div class="card cta-callout"><h2>${ui.common.relatedTool || 'Related Tool'}</h2><p>${esc(primaryTool.intro || `Use ${primaryTool.title} for ${post.title.toLowerCase()}.`)}</p><p><a class="dl-btn" href="${primaryToolUrl}">${ui.common.openTool || 'Open ' + primaryTool.title}</a></p></div></section>`
    : '';
  const ld = [
    crumbLd(locale, [{ name: ui.nav.home, route: '/' }, { name: ui.nav.blog, route: '/blog' }, { name: post.title, route: `${ROOT_LEVEL_BLOG_SLUGS.includes(post.slug) ? '' : '/blog/'}${post.urlSlug}` }]),
    { '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: intro, author: { '@type': 'Organization', name: SITE } },
  ];
  const body = `
  <div class="crumbs"><a href="${lp(locale, '/')}">${ui.nav.home}</a> / <a href="${lp(locale, '/blog')}">${ui.nav.blog}</a> / ${esc(post.title)}</div>
  <article class="post-body">
    <h1>${esc(h1)}</h1>
    <p class="post-meta">${bb.by} ${SITE} · ${bb.updated}</p>
    <p class="lead">${esc(intro)}</p>
    ${primaryToolHtml}
    ${sections.map((s) => {
      const tableHtml = s.table
        ? `<table class="comparison-table"><thead><tr>${s.table.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${s.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
        : `<p>${esc(s.p)}</p>`;
      return `<h2>${esc(s.h)}</h2>${tableHtml}`;
    }).join('\n    ')}
    ${faqs.length ? `<h2>${ui.nav.faq}</h2>${faqs.map((f) => `<details class="faq-item"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}` : ''}
    ${relatedPagesHtml(post.slug, 'blog', locale, ui)}
  </article>
  ${ctaBox}`;
  return shell({ title: post.title, description: intro, locale, makeUrl: (lc) => { const c = getContent(lc); if (lc !== DEFAULT_LOCALE && lc !== locale && !getLocaleContent(lc).blogTitles?.[post.slug]) return null; const s = (c.blogSlugs || {})[post.slug] || SHORT_BLOG_SLUGS[post.slug] || post.slug; return lp(lc, (ROOT_LEVEL_BLOG_SLUGS.includes(post.slug) ? '/' : '/blog/') + s); }, jsonLd: ld, body, script: false });
}

export function infoPage(locale, page) {
  const c = getContent(locale);
  const ui = c.ui;
  const navMap = { howto: ui.nav.howto, about: ui.nav.about, contact: ui.nav.contact, faq: ui.nav.faq };
  const bodyKeyMap = { privacy: 'privacy-policy', terms: 'terms-of-service', cookies: 'cookie-policy' };
  const b = c.pageBody[bodyKeyMap[page.key] || page.key] || { intro: '', sections: [] };
  const intro = fill(b.intro || b.subtitle || '', { site: SITE });
  const title = navMap[page.key] || page.title;
  const crumb = crumbLd(locale, [{ name: ui.nav.home, route: '/' }, { name: title, route: `/${page.urlSlug}` }]);
  const base = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: intro };
  // Normalize a section (array [h, p] or object {h, p, steps, tip}) to a common shape.
  const norm = (s) => (Array.isArray(s) ? { h: s[0], p: s[1] } : { h: s.h, p: s.p, steps: s.steps, tip: s.tip });
  const sections = (b.sections || []).map(norm);
  const groups = b.groups || null;
  const pageFaqs = groups ? groups.flatMap((g) => g.items || []) : b.faqs || (page.key === 'faq' ? c.faqPage : null);
  let extra = [];
  if (page.key === 'howto') {
    extra = [{ '@context': 'https://schema.org', '@type': 'HowTo', name: title, step: sections.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.h, text: fill(s.p || '', { site: SITE }) })) }];
  }
  if (pageFaqs && pageFaqs.length) {
    extra.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: pageFaqs.map((f) => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) });
  }
  const ld = [crumb, base, ...extra];
  const stats = (b.stats || [])
    .map((s) => `<div class="stat"><span class="stat-value">${esc(s.value)}</span><span class="stat-label">${esc(s.label)}</span></div>`)
    .join('');
  const features = (b.features || [])
    .map((f) => `<div class="card feature-card"><span class="feature-ico ico-wrap">${icon(f.icon, 22, 'ico')}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`)
    .join('\n      ');
  const cta = b.cta
    ? `<section class="section"><div class="card cta"><h2 style="margin-top:0">${esc(b.cta.title)}</h2><p class="muted">${esc(b.cta.text)}</p><p><a class="dl-btn" href="${lp(locale, '/')}">${esc(b.cta.label || ui.common.getStarted)}</a></p></div></section>`
    : '';
  const body = `
  <div class="crumbs"><a href="${lp(locale, '/')}">${ui.nav.home}</a> / ${esc(title)}</div>
  <article class="post-body">
    <h1>${esc(title)}</h1>
    ${b.subtitle ? `<p class="page-sub">${esc(fill(b.subtitle, { site: SITE }))}</p>` : ''}
    <p class="lead">${esc(intro)}</p>
    ${stats ? `<div class="stats-row">${stats}</div>` : ''}
    ${sections.map((s) => `<h2>${esc(s.h)}</h2>${s.p ? `<p>${esc(fill(s.p, { site: SITE }))}</p>` : ''}${s.steps && s.steps.length ? `<ol class="steps-list">${s.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}${s.tip ? `<p class="tip">${esc(fill(s.tip, { site: SITE }))}</p>` : ''}`).join('\n    ')}
    ${pageFaqs && pageFaqs.length && page.key !== 'faq' ? `<h2>${ui.nav.faq}</h2>${pageFaqs.map((f) => `<details class="faq-item"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}` : ''}
  </article>
  ${groups ? groups.map((g) => `<section class="section faq-group"><h2>${esc(g.title)}</h2>${g.desc ? `<p class="lead">${esc(g.desc)}</p>` : ''}${g.items.map((f) => `<details class="faq-item"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</section>`).join('\n  ') : ''}
  ${b.responsible ? `<section class="section"><div class="card"><p class="muted">${esc(fill(b.responsible, { site: SITE }))}</p></div></section>` : ''}
  ${features ? `<section class="section">${b.featuresTitle ? `<h2>${esc(b.featuresTitle)}</h2>` : ''}<div class="grid grid-3">${features}</div></section>` : ''}
  ${cta}`;
  return shell({ title, description: intro, locale, makeUrl: (lc) => { const c = getContent(lc); if (page.index && lc !== DEFAULT_LOCALE) { const localized = getLocaleContent(lc); const body = localized.pageBody?.[page.slug]; const hasFaq = page.slug === 'faq' && Array.isArray(localized.faqPage) && localized.faqPage.length > 0; const hasCopy = typeof body?.intro === 'string' && body.intro.trim().length >= 40 && Array.isArray(body.sections) && body.sections.length > 0; if (lc !== locale && !hasCopy && !hasFaq) return null; } const s = (c.pageSlugs || {})[page.slug] || SHORT_PAGE_SLUGS[page.slug] || page.slug; return lp(lc, '/' + s); }, jsonLd: ld, body, script: false, noindex: !page.index });
}

export function notFound(locale = DEFAULT_LOCALE) {
  const c = getContent(locale);
  const ui = c.ui;
  const nf = ui.notFound;
  const body = `
  <section class="hero">
    <h1>${esc(nf.title)}</h1>
    <p>${esc(nf.text)}</p>
    <p><a class="dl-btn" href="${lp(locale, '/')}">${nf.back}</a></p>
  </section>
  <section class="section"><h2>${nf.popular}</h2>
    <div class="grid tool-grid">${localizedTools(locale).slice(0, 12).map((t) => `<a class="card tool-card" href="${lp(locale, '/tools/' + t.urlSlug)}"><h3>${esc(t.title)}</h3><span class="go">${ui.common.open} ${icon('arrow-right', 16, 'ico')}</span></a>`).join('')}</div>
  </section>`;
  return shell({ title: nf.title, description: nf.text, locale, makeUrl: (lc) => lp(lc, '/'), jsonLd: null, body, script: false });
}