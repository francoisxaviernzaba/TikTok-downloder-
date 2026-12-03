// Standalone TiktMeta header using Tailwind CSS (CDN).
// Self-contained: exports renderHeader(locale, route) + headerJS.
// Requires Tailwind CDN script in <head> (added in templates.mjs head()).

import { LOCALES, DEFAULT_LOCALE, lp } from './i18n.mjs';
import { getContent, getLocaleContent, localizedTools, localizedBlog, localizedPages } from './content.mjs';
import { icon } from './icons.mjs';

const SITE = 'TiktMeta';
const ROOT_LEVEL_BLOG_SLUGS = new Set(['alternative-for-snaptik','alternative-for-tiksnap','alternative-for-savefrom','alternative-for-ssstik','alternative-for-tikmate','alternative-for-trendsee']);
const DOMAIN = (process.env.SITE_DOMAIN || 'https://tiktmeta.com').replace(/\/$/, '');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------------------
// JS — self-contained (no CSS needed, Tailwind handles styling)
// ---------------------------------------------------------------------------
export const headerJS = `(function(){
  // Language dropdown
  var langDropdown=document.querySelector('[data-tm-lang-dropdown]');
  var langBtn=document.querySelector('[data-tm-lang-btn]');
  if(langDropdown&&langBtn){
    function closeLang(){ langDropdown.classList.add('hidden'); }
    langBtn.addEventListener('click',function(e){ e.stopPropagation(); langDropdown.classList.remove('hidden'); });
    langDropdown.querySelectorAll('[data-tm-lang-item]').forEach(function(o){ o.addEventListener('click',closeLang); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!langDropdown.classList.contains('hidden'))closeLang(); });
    document.addEventListener('click',function(e){ if(!langDropdown.classList.contains('hidden')&&!langDropdown.contains(e.target)&&!langBtn.contains(e.target))closeLang(); });
  }

  // Theme toggle
  var themeBtn=document.querySelector('[data-tm-theme-toggle]');
  if(themeBtn){
    themeBtn.addEventListener('click',function(){
      var cur=document.documentElement.getAttribute('data-theme')==='light'?'light':'dark';
      var next=cur==='dark'?'light':'dark';
      document.documentElement.setAttribute('data-theme',next);
      if(next==='dark')document.documentElement.classList.add('dark');else document.documentElement.classList.remove('dark');
      try{localStorage.setItem('theme',next);}catch(e){}
    });
  }
})();`;

// ---------------------------------------------------------------------------
// Render — all styling via Tailwind utility classes
// ---------------------------------------------------------------------------
export function renderHeader(locale, route) {
  const c = getContent(locale);
  const ui = c.ui;
  const labels = c.categoryLabels;
  const home = lp(locale, '/');
  const currentCode = LOCALES.find((l) => l.code === locale)?.code.toUpperCase() || locale;
  const isRTL = c.locale && c.locale.startsWith('ar') ? 'rtl' : 'ltr';

  const pages = localizedPages(locale);
  const pageUrl = (key) => {
    const p = pages.find((pg) => pg.key === key);
    return lp(locale, '/' + (p ? p.urlSlug : key.replace(/^\//, '')));
  };

  const nav = [
    ['home', '/'],
    ['tools', '/tools'],
    ['blog', '/blog'],
    ['about', pageUrl('about')],
    ['contact', pageUrl('contact')],
    ['faq', pageUrl('faq')],
  ];

  const items = nav.map(([key, r]) => {
    const label = ui.nav[key] || key;
    if (key === 'tools') {
      return `<details class="group relative">
        <summary class="tm-nav-summary flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 list-none cursor-pointer">${esc(label)}</summary>
        <div class="tm-nav-menu absolute top-full left-0 z-50 mt-1 w-56 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl overflow-hidden">
          <a href="${lp(locale, '/tools')}" class="block px-4 py-2 text-sm text-gray-400 hover:bg-gray-700 hover:text-white">${esc(ui.common.tools)}</a>
          ${Object.keys(labels).map((cat) => `<a href="${lp(locale, '/tools')}#${cat}" class="block px-4 py-2 text-sm text-gray-400 hover:bg-gray-700 hover:text-white">${esc(labels[cat])}</a>`).join('')}
        </div>
      </details>`;
    }
    return `<a href="${r.startsWith('/' + locale + '/') ? r : lp(locale, r)}" class="px-3 py-2 rounded-md text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">${esc(label)}</a>`;
  }).join('\n        ');

  const path = (() => { try { return new URL(route, DOMAIN).pathname.replace(/\/$/, '') || '/'; } catch { return String(route || '/').replace(/\/$/, '') || '/'; } })();
  const localePrefix = locale === DEFAULT_LOCALE ? '' : '/' + locale;
  const currentPath = localePrefix && path.startsWith(localePrefix + '/') ? path.slice(localePrefix.length) : path;
  const routeForLocale = (target) => {
    if (!currentPath || currentPath === '/') return lp(target, '/');
    if (currentPath === '/tools') return lp(target, '/tools');
    if (currentPath === '/blog') return lp(target, '/blog');
    const tool = localizedTools(locale).find((item) => currentPath === '/tools/' + item.urlSlug);
    if (tool) {
      const translated = localizedTools(target).find((item) => item.slug === tool.slug);
      if (!getLocaleContent(target).toolTitles?.[tool.slug]) return lp(target, '/tools');
      return translated ? lp(target, '/tools/' + translated.urlSlug) : lp(target, '/tools');
    }
    const blog = localizedBlog(locale).find((item) => currentPath === '/blog/' + item.urlSlug || currentPath === '/' + item.urlSlug);
    if (blog) {
      const translated = localizedBlog(target).find((item) => item.slug === blog.slug);
      const targetContent = getLocaleContent(target);
      const rootAlternative = ROOT_LEVEL_BLOG_SLUGS.has(blog.slug);
      const localizedAlternative = targetContent.blog?.[blog.slug];
      const hasAlternativeCopy = localizedAlternative &&
        typeof localizedAlternative.intro === 'string' &&
        localizedAlternative.intro.trim().length >= 40 &&
        Array.isArray(localizedAlternative.sections) &&
        localizedAlternative.sections.length > 0;
      const hasBlogCopy = targetContent.blogTitles?.[blog.slug] &&
        Array.isArray(targetContent.blogBody?.sections) &&
        targetContent.blogBody.sections.length > 0;
      if (!(rootAlternative ? hasAlternativeCopy : hasBlogCopy) || !translated) return lp(target, '/blog');
      return lp(target, (ROOT_LEVEL_BLOG_SLUGS.has(blog.slug) ? '/' : '/blog/') + translated.urlSlug);
    }
    const page = localizedPages(locale).find((item) => currentPath === '/' + item.urlSlug);
    if (page) {
      const translated = localizedPages(target).find((item) => item.slug === page.slug);
      if (!getLocaleContent(target).pageBody?.[page.key]?.intro && !getLocaleContent(target).pageBody?.[page.key]?.sections?.length) return lp(target, '/');
      if (!translated) return lp(target, '/');
      return lp(target, '/' + translated.urlSlug);
    }
    return lp(target, '/');
  };
  const langs = LOCALES.map((l) => {
    const href = routeForLocale(l.code);
    const isActive = l.code === locale;
    const codeLabel = l.code.toUpperCase();
    return `<a href="${href}" hreflang="${l.code}" data-tm-lang-item class="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? 'bg-gray-700 text-white border border-gray-500' : 'text-gray-400 hover:bg-gray-700 hover:text-white border border-transparent'}"><span class="text-gray-500 font-mono text-xs min-w-[24px]">${codeLabel}</span><span class="flex-1 min-w-0 truncate">${esc(l.label)}</span>${isActive ? '<span class="text-brand-500">✓</span>' : ''}</a>`;
  }).join('\n        ');

  return `<header class="tm-header sticky top-0 z-50 border-b border-gray-800 bg-gray-900/90 backdrop-blur-md">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 relative">
        <!-- Brand -->
        <a href="${home}" class="flex items-center gap-2 text-white font-bold text-xl">
          <span class="text-brand-500">${icon('download', 20, 'ico')}</span>
          <span>${SITE}</span>
        </a>

        <!-- Nav (hidden on mobile) -->
        <nav class="hidden md:flex items-center gap-4" aria-label="Main">${items}</nav>

        <!-- Actions -->
        <div class="flex items-center gap-3">
          <!-- Theme toggle -->
          <button type="button" class="tm-btn p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 transition-colors" data-tm-theme-toggle aria-label="Toggle theme">
            <svg class="w-5 h-5 block dark:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            <svg class="w-5 h-5 hidden dark:block" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
          </button>

          <!-- Language toggle -->
          <div class="relative tm-lang-btn">
            <button type="button" class="flex items-center gap-2 px-3 py-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 transition-colors" data-tm-lang-btn aria-haspopup="dialog" aria-label="${ui.common.language}">
              <span class="w-5 h-5">${icon('globe', 16, 'ico')}</span>
              <span class="font-medium text-sm">${currentCode}</span>
              <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            <div data-tm-lang-dropdown class="hidden absolute right-0 z-50 mt-1 w-72 bg-gray-900/95 backdrop-blur-md border border-gray-700 rounded-lg shadow-2xl overflow-hidden">
              <div class="grid grid-cols-2 gap-2 p-3">${langs}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>`;
}
