// TiktMeta static site generator.
// Usage: node build.mjs [--locale=en] [--all]
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS, BLOG, PAGES, TOOL_CATEGORIES, BLOG_CATEGORIES, COUNTS, ROOT_LEVEL_BLOG_SLUGS } from './data.mjs';
import { LOCALES, DEFAULT_LOCALE, lp, RTL } from './i18n.mjs';
import { getContent, getLocaleContent, localizedTools, localizedBlog, localizedPages } from './content.mjs';
import * as T from './templates.mjs';
import { CSS, MAIN_JS, DL_JS, LOGO, OG, HERO, JPG_B64, MIN_CSS, MIN_MAIN_JS, MIN_DL_JS } from './assets.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'frontend');
const DOMAIN = (process.env.SITE_DOMAIN || 'https://tiktmeta.com').replace(/\/$/, '');

const args = process.argv.slice(2);
const only = args.includes('--all') ? null : (args.find((a) => a.startsWith('--locale='))?.split('=')[1] || DEFAULT_LOCALE);

async function w(path, content) {
  const full = join(OUT, path);
  await mkdir(dirname(full), { recursive: true });
  // Minify HTML output
  const out = path.endsWith('.html') ? minifyHtml(content) : content;
  await writeFile(full, out);
}

function minifyHtml(html) {
  // Extract script blocks to protect them from minification
  const scripts = [];
  const masked = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, function (block) {
    scripts.push(block);
    return '__SCRIPT_' + (scripts.length - 1) + '__';
  });
  let result = masked
    // Remove HTML comments
    .replace(/<!--[\s\S]*?-->/g, '')
    // Remove whitespace between tags
    .replace(/>\s*</g, '><')
    // Collapse internal whitespace
    .replace(/\s{2,}/g, ' ')
    // Trim lines
    .split('\n')
    .map((l) => l.trim())
    .join('')
    .trim();
  // Restore script blocks
  scripts.forEach(function (block, i) {
    result = result.replace('__SCRIPT_' + i + '__', block);
  });
  return result;
}

async function buildLocale(locale) {
  const prefix = locale === DEFAULT_LOCALE ? '' : locale + '/';
  const p = (route) => prefix + (route === '/' ? '' : route.replace(/^\//, '')) + '/index.html';
  // home
  await w(p('/'), T.home(locale));
  // tools index
  await w(p('/tools'), T.toolsIndex(locale));
  // tools: flat /tools/<urlSlug>
  for (const t of localizedTools(locale)) await w(p(`/tools/${t.urlSlug}`), T.toolPage(locale, t));
  // blog index
  await w(p('/blog'), T.blogIndex(locale));
  // blog: flat /blog/<urlSlug> or root level /<urlSlug> for ROOT_LEVEL_BLOG_SLUGS
  for (const b of localizedBlog(locale)) {
    const isRootLevel = ROOT_LEVEL_BLOG_SLUGS.includes(b.slug);
    const route = isRootLevel ? `/${b.urlSlug}` : `/blog/${b.urlSlug}`;
    if (isRootLevel) {
      await w(p(route), T.alternativePage(locale, b));
    } else {
      await w(p(route), T.blogPost(locale, b));
    }
  }
  // pages: flat /<urlSlug> (only indexed pages are written for non-English locales;
  // legal pages are still generated on disk but noindexed)
  for (const pg of localizedPages(locale)) await w(p(`/${pg.urlSlug}`), T.infoPage(locale, pg));
}

async function writeAssets() {
  await w('assets/css/style.css', MIN_CSS);
  await w('assets/js/main.js', MIN_MAIN_JS);
  await w('assets/js/downloader.js', MIN_DL_JS);
  await w('assets/img/logo.svg', LOGO);
  await w('assets/img/og-image.svg', OG);
  await w('assets/img/hero.svg', HERO);
  await w('assets/img/og-image.jpg', Buffer.from(JPG_B64, 'base64'));
  await w('assets/img/hero.jpg', Buffer.from(JPG_B64, 'base64'));
  await w('favicon.svg', LOGO);
  await w('favicon.ico', Buffer.from(JPG_B64, 'base64'));
  await w('manifest.json', JSON.stringify({ name: 'TiktMeta', short_name: 'TiktMeta', start_url: '/', display: 'standalone', background_color: '#0b0b10', theme_color: '#e11d48', icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] }, null, 2));
  await w('404.html', T.notFound());
  await w('feed.xml', buildFeed());
}

// RSS 2.0 feed of the latest blog posts.
function buildFeed() {
  const buildDate = new Date().toUTCString();
  const items = BLOG.slice(0, 20)
    .map((p) => {
      const link = url(`/blog/${p.slug}`, DEFAULT_LOCALE);
      return `    <item>
      <title>${p.title}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <description>${blogFeedDesc(p)}</description>
    </item>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${'TiktMeta'} Blog</title>
    <link>${DOMAIN}/blog</link>
    <description>TikTok download guides, how-tos and answers.</description>
    <language>en</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

function blogFeedDesc(p) {
  const b = blogBodySafe(p);
  return b;
}

// Lightweight description (avoids importing template internals).
function blogBodySafe(p) {
  return `${p.title} — a clear, practical guide. Everything you need to know, no fluff.`;
}

// Legacy / English aliases -> canonical new flat structure (301).
function buildRedirects() {
  const map = [
    ['/tiktok-downloader', '/tools/tiktok-downloader'],
    ['/tiktok-downloader-without-watermark', '/tools/tiktok-no-watermark'],
    ['/tiktok-watermark-remover', '/tools/watermark-remover'],
    ['/tiktok-hd-downloader', '/tools/tiktok-hd'],
    ['/tiktok-to-mp3', '/tools/tiktok-to-mp3'],
    ['/tiktok-to-mp4', '/tools/tiktok-to-mp4'],
    ['/how-to-download', '/blog/save-tiktok-without-posting'],
    ['/how-to-use', '/'],
  ];
  return map.map(([from, to]) => `${from} ${to} 301`).join('\n') + '\n';
}

function url(route, locale) {
  const prefix = locale === DEFAULT_LOCALE ? '' : locale + '/';
  return DOMAIN + '/' + prefix + (route === '/' ? '' : route.replace(/^\//, ''));
}

// Build one <url> entry per locale for a canonical page. Only locales where
// makeUrl returns a valid (non-null) URL get an entry. hreflang alternates list
// only locales that actually have this page (so English-only pages like /about
// don't emit href="null" for es/fr/pt/de/ar/hi/zh/ja/ru). x-default always
// points to the English URL.
function buildCanonicalEntries(makeUrl, locales) {
  // Resolve valid locale->url pairs, filtering out null/undefined (e.g. English-only pages).
  const valid = [];
  for (const locale of locales) {
    const code = locale.code;
    const loc = makeUrl(code);
    if (loc) valid.push({ code, loc });
  }
  if (valid.length === 0) return [];

  const defaultEntry = valid.find((e) => e.code === DEFAULT_LOCALE) || valid[0];
  const xDefault = `    <xhtml:link rel="alternate" hreflang=\"x-default\" href=\"${defaultEntry.loc}\" />`;

  const entries = valid.map(
    ({ code, loc }) =>
      `  <url>\n    <loc>${loc}</loc>\n${valid
        .map(
          (e) =>
            `    <xhtml:link rel=\"alternate\" hreflang=\"${e.code}\" href=\"${e.loc}\" />`
        )
        .join('\n')}\n${xDefault}\n  </url>`
  );
  return entries;
}

// Map each canonical tool/blog/page to per-locale urlSlugs.
// Key: "category|slug" for tools/blog, "slug" for pages.
// Value: Map<localeCode, urlSlug>. Missing entries fall back to English slug.
function buildSlugMaps(locales) {
  const toolsMap = new Map();
  const blogMap = new Map();
  const pagesMap = new Map();

  for (const l of locales) {
    for (const t of localizedTools(l.code)) {
      const key = `${t.category}|${t.slug}`;
      if (!toolsMap.has(key)) toolsMap.set(key, new Map());
      toolsMap.get(key).set(l.code, t.urlSlug);
    }
    for (const b of localizedBlog(l.code)) {
      const key = `${b.category}|${b.slug}`;
      if (!blogMap.has(key)) blogMap.set(key, new Map());
      blogMap.get(key).set(l.code, b.urlSlug);
    }
    for (const pg of localizedPages(l.code)) {
      if (!pagesMap.has(pg.slug)) pagesMap.set(pg.slug, new Map());
      pagesMap.get(pg.slug).set(l.code, pg.urlSlug);
    }
  }
  return { toolsMap, blogMap, pagesMap };
}

async function writeRobotsAndSitemaps(locales) {
  await w('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${DOMAIN}/sitemap.xml\n`);
  const tools = [], blog = [], pages = [], redirects = [];
  const { toolsMap, blogMap, pagesMap } = buildSlugMaps(locales);

  // Home + tools index (no slugs; URL varies only by locale prefix)
  tools.push(...buildCanonicalEntries((lc) => url('/', lc), locales));
  tools.push(...buildCanonicalEntries((lc) => url('/tools', lc), locales));

  // Tools: one canonical item per tool, 10 locale entries each — flat /tools/<slug>
  for (const [key, slugMap] of toolsMap) {
    const [category, slug] = key.split('|');
    const makeUrl = (lc) => {
      const s = slugMap.get(lc) || slug;
      return url(`/tools/${s}`, lc);
    };
    tools.push(...buildCanonicalEntries(makeUrl, locales));
  }

  // Blog index + posts — flat /blog/<slug> or root level for ROOT_LEVEL_BLOG_SLUGS
  blog.push(...buildCanonicalEntries((lc) => url('/blog', lc), locales));
  for (const [key, slugMap] of blogMap) {
    const [category, slug] = key.split('|');
    const isRootLevel = ROOT_LEVEL_BLOG_SLUGS.includes(slug);
    const makeUrl = (lc) => {
      const s = slugMap.get(lc) || slug;
      // Competitor-alternative pages are indexable only where substantive,
      // page-specific localized copy exists. Thin English fallbacks stay out
      // of the sitemap until a real translation is supplied.
      if (isRootLevel) {
        const item = getContent(lc).blog?.[slug];
        if (!item || typeof item.intro !== 'string' || item.intro.trim().length < 40 ||
            !Array.isArray(item.sections) || item.sections.length === 0) return null;
      }
      return url(isRootLevel ? `/${s}` : `/blog/${s}`, lc);
    };
    blog.push(...buildCanonicalEntries(makeUrl, locales));
  }

  // Include indexable informational pages only in locales with substantive
  // page-specific copy. Legal pages (index:false) remain outside the sitemap.
  const indexedPages = PAGES.filter((pg) => pg.index);
  for (const pg of indexedPages) {
    const slugMap = pagesMap.get(pg.slug) || new Map();
    const makeUrl = (lc) => {
      const localized = getLocaleContent(lc);
      const body = localized.pageBody?.[pg.slug];
      const hasFaqCopy = pg.slug === 'faq' &&
        Array.isArray(localized.faqPage) && localized.faqPage.length > 0;
      const hasPageCopy = typeof body?.intro === 'string' &&
        body.intro.trim().length >= 40 &&
        Array.isArray(body.sections) && body.sections.length > 0;
      if (!hasPageCopy && !hasFaqCopy) return null;
      const s = slugMap.get(lc) || pg.slug;
      return url(`/${s}`, lc);
    };
    pages.push(...buildCanonicalEntries(makeUrl, locales));
  }

  // 301 redirects: old English-slug/category URL -> new localized flat-slug URL
  for (const l of locales) {
    const lt = localizedTools(l.code);
    const lb = localizedBlog(l.code);
    const lpgs = localizedPages(l.code);
    for (const t of lt) {
      if (t.urlSlug !== t.slug)
        redirects.push(`${lp(l.code, `/tools/${t.category}/${t.slug}`)} ${lp(l.code, `/tools/${t.urlSlug}`)} 301`);
    }
    for (const b of lb) {
      const isRootLevel = ROOT_LEVEL_BLOG_SLUGS.includes(b.slug);
      if (b.urlSlug !== b.slug)
        redirects.push(`${lp(l.code, `/blog/${b.category}/${b.slug}`)} ${lp(l.code, isRootLevel ? `/${b.urlSlug}` : `/blog/${b.urlSlug}`)} 301`);
      // Redirects from old /blog/ URL to new root-level URL for ROOT_LEVEL_BLOG_SLUGS
      if (isRootLevel)
        redirects.push(`${lp(l.code, `/blog/${b.urlSlug}`)} ${lp(l.code, `/${b.urlSlug}`)} 301`);
    }
    for (const pg of lpgs) {
      if (pg.urlSlug !== pg.slug)
        redirects.push(`${lp(l.code, `/pages/${pg.slug}`)} ${lp(l.code, `/${pg.urlSlug}`)} 301`);
    }
  }

  const all = [...tools, ...blog, ...pages];
  const wrap = (arr) =>
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${arr.join('\n')}\n</urlset>\n`;
  await w('sitemap.xml', wrap(all));
  await w('_headers', `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
/404.html
  Cache-Control: public, max-age=0, must-revalidate
/assets/js/*
  Cache-Control: public, max-age=31536000, immutable
/assets/img/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800
/assets/css/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800
/feed.xml
  Content-Type: application/rss+xml; charset=utf-8
/sitemap.xml
  Content-Type: application/xml; charset=utf-8
`);
  await w('_redirects', buildRedirects() + (redirects.length ? '\n' + redirects.join('\n') + '\n' : ''));
  return all.length;
}

const locales = only ? LOCALES.filter((l) => l.code === only) : LOCALES;
await rm(OUT, { recursive: true, force: true });
await writeAssets();
for (const l of locales) await buildLocale(l.code);
const total = await writeRobotsAndSitemaps(locales);

const perLocale = 1 + 1 + TOOLS.length + 1 + BLOG.length + PAGES.length;
console.log(`Built ${locales.length} locale(s): ${perLocale} pages each = ${locales.length * perLocale} pages (+ assets, sitemaps).`);
console.log(`Tools: ${COUNTS.tools} | Blog: ${COUNTS.blog} | Pages: ${COUNTS.pages} | Per-locale total: ${perLocale}`);
console.log(`Sitemap URLs: ${total}`);