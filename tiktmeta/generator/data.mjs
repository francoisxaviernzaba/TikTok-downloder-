// TiktMeta catalog — single source of truth for tools, blog, pages.
// Slugs are exact (match the requested URL structure). Titles are derived.

export const CATEGORIES = {
  video: { label: 'Video', icon: '🎬' },
  converter: { label: 'Converter', icon: '🔁' },
  photo: { label: 'Photo', icon: '🖼️' },
  audio: { label: 'Audio', icon: '🎵' },
  text: { label: 'Text', icon: '📝' },
  device: { label: 'Device', icon: '📱' },
  pro: { label: 'Pro Tools', icon: '⚡' },
};

const SLUGS = {
  video: [
    'tiktok-video-downloader',
    'tiktok-hd-downloader',
    'tiktok-no-watermark-downloader',
    'tiktok-watermark-remover',
    'tiktok-playlist-downloader',
    'free-tiktok-downloader',
    'online-tiktok-downloader',
    'tiktok-downloader-with-watermark',
    'hd-tiktok-downloader-watermark',
    'tiktok-username-video-downloader',
  ],
  converter: [
    'tiktok-to-mp4',
    'tiktok-to-mp3',
    'tiktok-to-gif',
  ],
  photo: [
    'tiktok-photo-downloader',
    'tiktok-slideshow-downloader',
    'tiktok-story-downloader',
    'tiktok-profile-picture-downloader',
  ],
  audio: [
    'tiktok-music-downloader',
    'tiktok-audio-extractor',
  ],
  text: [
    'tiktok-caption-downloader',
    'tiktok-transcript-generator',
  ],
  device: [
    'tiktok-on-iphone',
    'tiktok-on-android',
    'tiktok-on-pc',
    'tiktok-video-downloader-apk',
    'no-watermark-tiktok-apk',
  ],
  pro: [
    'tiktok-downloader-app',
  ],
};

// Short URL slugs (flat, no category folder, no repeated "tiktok").
// Canonical `slug` above is kept as the content-lookup key (matches content JSON keys);
// `urlSlug` is derived from these short forms for the actual URL path.
export const SHORT_SLUGS = {
  'tiktok-video-downloader': 'tiktok-downloader',
  'tiktok-hd-downloader': 'tiktok-hd',
  'tiktok-no-watermark-downloader': 'tiktok-no-watermark',
  'tiktok-watermark-remover': 'watermark-remover',
  'tiktok-playlist-downloader': 'tiktok-playlist',
  'free-tiktok-downloader': 'free-tiktok-downloader',
  'online-tiktok-downloader': 'online-tiktok-downloader',
  'tiktok-downloader-with-watermark': 'tiktok-downloader-with-watermark',
  'hd-tiktok-downloader-watermark': 'hd-tiktok-downloader-watermark',
  'tiktok-username-video-downloader': 'tiktok-username-video-downloader',
  'tiktok-to-mp4': 'tiktok-to-mp4',
  'tiktok-to-mp3': 'tiktok-to-mp3',
  'tiktok-to-gif': 'tiktok-to-gif',
  'tiktok-photo-downloader': 'tiktok-photo',
  'tiktok-slideshow-downloader': 'tiktok-slideshow',
  'tiktok-story-downloader': 'tiktok-story',
  'tiktok-profile-picture-downloader': 'tiktok-pfp',
  'tiktok-music-downloader': 'tiktok-music',
  'tiktok-audio-extractor': 'tiktok-audio',
  'tiktok-caption-downloader': 'tiktok-captions',
  'tiktok-transcript-generator': 'tiktok-transcript',
  'tiktok-on-iphone': 'tiktok-iphone',
  'tiktok-on-android': 'tiktok-android',
  'tiktok-on-pc': 'tiktok-pc',
  'tiktok-downloader-app': 'tiktok-app',
  'tiktok-video-downloader-apk': 'tiktok-apk',
  'no-watermark-tiktok-apk': 'no-watermark-apk',
};

// Unique informational blog posts that do NOT overlap with tool-page intent.
// Posts that duplicate a tool (watermark, mp3, mp4, hd, 4k, iphone, android, pc, photos, stories, slideshow, ringtone) are removed.
export const BLOG_GROUPS = {
  'how-to-download': [
    'how-to-download-tiktok-live-photos',
    'how-to-save-tiktok-without-posting',
    'how-to-download-your-own-tiktok-videos',
    'how-to-download-tiktok-videos',
  ],
  guides: [
    'how-to-get-more-views-on-tiktok',
    'how-to-get-more-followers-on-tiktok',
    'how-to-make-money-on-tiktok',
    'best-time-to-post-on-tiktok',
    'save-tiktok-to-gallery',
    'tiktok-video-no-download-button',
    'download-private-tiktok-videos',
    'download-all-tiktok-videos',
    'is-downloading-tiktok-videos-safe-legal',
    'how-to-upload-tiktok-in-1080p',
    '1080p-vs-4k-tiktok',
    'fix-blurry-tiktok-videos',
    'tiktok-upload-quality-settings',
    'top-10-tiktok-downloaders',
    'tiktmeta-vs-snaptik',
    'tiktmeta-vs-ssstik',
    'tiktmeta-vs-savefrom',
    'browser-vs-apk-tiktok-downloader',
    'alternative-for-snaptik',
    'alternative-for-tiksnap',
    'alternative-for-savefrom',
    'alternative-for-ssstik',
    'alternative-for-tikmate',
    'alternative-for-trendsee',
  ],
};

// Short blog slugs.
export const SHORT_BLOG_SLUGS = {
  'how-to-download-tiktok-live-photos': 'tiktok-live-photos',
  'how-to-save-tiktok-without-posting': 'save-tiktok-without-posting',
  'how-to-download-your-own-tiktok-videos': 'download-own-tiktok-videos',
  'how-to-download-tiktok-videos': 'how-to-download-tiktok-videos',
  'how-to-get-more-views-on-tiktok': 'get-more-views-tiktok',
  'how-to-get-more-followers-on-tiktok': 'get-more-followers-tiktok',
  'how-to-make-money-on-tiktok': 'make-money-tiktok',
  'best-time-to-post-on-tiktok': 'best-time-to-post-tiktok',
  'save-tiktok-to-gallery': 'save-tiktok-to-gallery',
  'tiktok-video-no-download-button': 'tiktok-video-no-download-button',
  'download-private-tiktok-videos': 'download-private-tiktok-videos',
  'download-all-tiktok-videos': 'download-all-tiktok-videos',
  'is-downloading-tiktok-videos-safe-legal': 'is-downloading-tiktok-videos-safe-legal',
  'how-to-upload-tiktok-in-1080p': 'how-to-upload-tiktok-in-1080p',
  '1080p-vs-4k-tiktok': '1080p-vs-4k-tiktok',
  'fix-blurry-tiktok-videos': 'fix-blurry-tiktok-videos',
  'tiktok-upload-quality-settings': 'tiktok-upload-quality-settings',
  'top-10-tiktok-downloaders': 'top-10-tiktok-downloaders',
  'tiktmeta-vs-snaptik': 'tiktmeta-vs-snaptik',
  'tiktmeta-vs-ssstik': 'tiktmeta-vs-ssstik',
  'tiktmeta-vs-savefrom': 'tiktmeta-vs-savefrom',
  'browser-vs-apk-tiktok-downloader': 'browser-vs-apk-tiktok',
  'alternative-for-snaptik': 'alternative-for-snaptik',
  'alternative-for-tiksnap': 'alternative-for-tiksnap',
  'alternative-for-savefrom': 'alternative-for-savefrom',
  'alternative-for-ssstik': 'alternative-for-ssstik',
  'alternative-for-tikmate': 'alternative-for-tikmate',
  'alternative-for-trendsee': 'alternative-for-trendsee',
};

// Blog posts rendered at root level (own pages, not under /blog/)
export const ROOT_LEVEL_BLOG_SLUGS = [
  'alternative-for-snaptik',
  'alternative-for-tiksnap',
  'alternative-for-savefrom',
  'alternative-for-ssstik',
  'alternative-for-tikmate',
  'alternative-for-trendsee',
];

// Pages kept in the sitemap (English only). Legal pages exist on disk but are
// noindexed and excluded from the sitemap to avoid crawl bloat.
export const PAGES = [
  { slug: 'about', key: 'about', title: 'About', index: true },
  { slug: 'contact', key: 'contact', title: 'Contact', index: true },
  { slug: 'faq', key: 'faq', title: 'FAQ', index: true },
  { slug: 'privacy-policy', key: 'privacy', title: 'Privacy Policy', index: false },
  { slug: 'terms-of-service', key: 'terms', title: 'Terms of Service', index: false },
  { slug: 'dmca', key: 'dmca', title: 'DMCA', index: false },
  { slug: 'cookie-policy', key: 'cookies', title: 'Cookie Policy', index: false },
];

// Short page slugs (English fallback). how-to-use is folded into the homepage.
export const SHORT_PAGE_SLUGS = {
  'about': 'about',
  'contact': 'contact',
  'faq': 'faq',
  'privacy-policy': 'privacy-policy',
  'terms-of-service': 'terms-of-service',
  'dmca': 'dmca',
  'cookie-policy': 'cookie-policy',
};

const TOKEN = {
  tiktok: 'TikTok', to: 'to', mp4: 'MP4', mp3: 'MP3', gif: 'GIF', wav: 'WAV',
  webm: 'WebM', mov: 'MOV', avi: 'AVI', mkv: 'MKV', jpg: 'JPG', png: 'PNG',
  webp: 'WebP', hd: 'HD', '4k': '4K', '8k': '8K', hdr: 'HDR', pc: 'PC',
  mac: 'Mac', iphone: 'iPhone', ipad: 'iPad', android: 'Android',
  chromebook: 'Chromebook', samsung: 'Samsung', huawei: 'Huawei',
  windows: 'Windows', linux: 'Linux', asmr: 'ASMR', api: 'API',
  reels: 'Reels', shorts: 'Shorts', whatsapp: 'WhatsApp', telegram: 'Telegram',
};

function titleize(slug) {
  return slug
    .split('-')
    .map((t) => (TOKEN[t] ? TOKEN[t] : t.charAt(0).toUpperCase() + t.slice(1)))
    .join(' ')
    .replace(/\bTiktok\b/g, 'TikTok');
}

export const TOOLS = Object.entries(SLUGS).flatMap(([category, slugs]) =>
  slugs.map((slug) => ({
    slug,
    category,
    title: titleize(slug),
    h1: titleize(slug),
  }))
);

export const TOOL_CATEGORIES = Object.keys(SLUGS);

export const BLOG = Object.entries(BLOG_GROUPS).flatMap(([category, slugs]) =>
  slugs.map((slug) => ({ slug, category, title: titleize(slug), h1: titleize(slug) }))
);

export const BLOG_CATEGORIES = Object.keys(BLOG_GROUPS);

// Indexed pages (about/contact/faq, English only). Legal pages are noindexed
// and excluded from the sitemap to avoid crawl bloat.
const INDEXED_PAGES = PAGES.filter((p) => p.index);

// 1 home + 1 tools index + 20 tools + 1 blog index + 7 blog + 3 indexed pages = 33
export const COUNTS = {
  tools: TOOLS.length,
  blog: BLOG.length,
  pages: INDEXED_PAGES.length,
};

// Top 8 core tools featured on the homepage (canonical slugs, matched to urlSlugs at render time).
export const CORE_TOOLS = [
  'tiktok-video-downloader',
  'tiktok-to-mp3',
  'tiktok-to-mp4',
  'tiktok-photo-downloader',
  'tiktok-music-downloader',
  'tiktok-caption-downloader',
  'tiktok-transcript-generator',
  'tiktok-watermark-remover',
];

// Map each tool category to relevant blog post slugs (urlSlugs) for "Related Guides".
// Blog posts use urlSlugs (short forms) since those are the actual URL paths.
export const RELATED_GUIDES = {
  video: ['save-tiktok-without-posting', 'download-own-tiktok-videos'],
  converter: ['get-more-views-tiktok', 'best-time-to-post-tiktok'],
  photo: ['save-tiktok-without-posting', 'tiktok-live-photos'],
  audio: ['make-money-tiktok', 'get-more-followers-tiktok'],
  text: ['get-more-views-tiktok', 'make-money-tiktok'],
  device: ['save-tiktok-without-posting', 'download-own-tiktok-videos'],
  pro: ['make-money-tiktok', 'best-time-to-post-tiktok'],
};

// Map each blog post (canonical slug) to its primary matching tool (canonical slug)
// for the CTA callout box on blog pages.
export const BLOG_TO_TOOL_MAP = {
  'how-to-download-tiktok-live-photos': 'tiktok-live-photo-downloader',
  'how-to-save-tiktok-without-posting': 'tiktok-video-downloader',
  'how-to-download-your-own-tiktok-videos': 'tiktok-video-downloader',
  'how-to-get-more-views-on-tiktok': 'tiktok-video-downloader',
  'how-to-get-more-followers-on-tiktok': 'tiktok-video-downloader',
  'how-to-make-money-on-tiktok': 'tiktok-video-downloader',
  'best-time-to-post-on-tiktok': 'tiktok-video-downloader',
  'how-to-upload-tiktok-in-1080p': 'tiktok-hd-downloader',
  '1080p-vs-4k-tiktok': 'tiktok-hd-downloader',
  'fix-blurry-tiktok-videos': 'tiktok-video-downloader',
  'tiktok-upload-quality-settings': 'tiktok-hd-downloader',
  'top-10-tiktok-downloaders': 'tiktok-video-downloader',
  'tiktmeta-vs-snaptik': 'tiktok-video-downloader',
  'tiktmeta-vs-ssstik': 'tiktok-video-downloader',
  'tiktmeta-vs-savefrom': 'tiktok-video-downloader',
  'browser-vs-apk-tiktok-downloader': 'tiktok-video-downloader-apk',
  'alternative-for-snaptik': 'tiktok-video-downloader',
  'alternative-for-tiksnap': 'tiktok-video-downloader',
  'alternative-for-savefrom': 'tiktok-video-downloader',
  'alternative-for-ssstik': 'tiktok-video-downloader',
  'alternative-for-tikmate': 'tiktok-video-downloader',
  'alternative-for-trendsee': 'tiktok-video-downloader',
};

// Explicit sibling cross-links between pages that answer the same real
// People Also Ask / People Also Search For intent (from Google search results).
// Keys are canonical tool/blog slugs; values are canonical sibling slugs to link to.
// Used for the dedicated "Related pages" section on tool and blog pages.
export const RELATED_SIBLINGS = {
  // Watermark pair — PAA: "How to download TikTok video in full HD?",
  // "How to download TikTok in 1080p?", "Where can I download TikTok videos in HD for free?"
  'tiktok-downloader-with-watermark': ['hd-tiktok-downloader-watermark'],
  'hd-tiktok-downloader-watermark': ['tiktok-downloader-with-watermark'],
  // APK pair — PAA: "TikTok video downloader without watermark APK",
  // "TikTok video download APK", "TikTok video download app"
  'tiktok-video-downloader-apk': ['no-watermark-tiktok-apk'],
  'no-watermark-tiktok-apk': ['tiktok-video-downloader-apk'],
  // Blog → tool cross-links — PAA intent mapping
  'how-to-download-tiktok-videos': ['tiktok-video-downloader', 'tiktok-hd-downloader'],
  'save-tiktok-to-gallery': ['tiktok-video-downloader'],
  'tiktok-video-no-download-button': ['tiktok-video-downloader'],
  'download-private-tiktok-videos': ['tiktok-private-video-downloader'],
  'download-all-tiktok-videos': ['tiktok-bulk-downloader', 'tiktok-playlist-downloader'],
  'is-downloading-tiktok-videos-safe-legal': ['tiktok-video-downloader'],
  // Creator/upload-quality posts — PAA: "How to upload TikTok in 1080p?",
  // "Why is my video not HD on TikTok?", "1080p vs 4K for TikTok?", "How to fix blurry TikToks?"
  'how-to-upload-tiktok-in-1080p': ['tiktok-hd-downloader', 'tiktok-video-downloader'],
  '1080p-vs-4k-tiktok': ['tiktok-hd-downloader', 'tiktok-video-downloader'],
  'fix-blurry-tiktok-videos': ['tiktok-video-downloader', 'tiktok-hd-downloader'],
  'tiktok-upload-quality-settings': ['tiktok-hd-downloader', 'tiktok-video-downloader'],
  // Competitor comparison posts — PAA/PASF: "TikTok video downloader without watermark APK",
  // "TikTok video downloader with watermark", "best tiktok downloader", "top tiktok downloader"
  'top-10-tiktok-downloaders': ['tiktok-video-downloader', 'tiktok-hd-downloader'],
  'tiktmeta-vs-snaptik': ['tiktok-video-downloader'],
  'tiktmeta-vs-ssstik': ['tiktok-video-downloader'],
  'tiktmeta-vs-savefrom': ['tiktok-video-downloader'],
  'browser-vs-apk-tiktok-downloader': ['tiktok-video-downloader-apk', 'tiktok-video-downloader'],
  // Alternative-for competitor posts — PAA/PASF: "snaptik alternative", "tiksnap alternative",
  // "savefrom alternative", "ssstik alternative", "tikmate alternative", "trendsee alternative"
  'alternative-for-snaptik': ['tiktok-video-downloader'],
  'alternative-for-tiksnap': ['tiktok-video-downloader'],
  'alternative-for-savefrom': ['tiktok-video-downloader'],
  'alternative-for-ssstik': ['tiktok-video-downloader'],
  'alternative-for-tikmate': ['tiktok-video-downloader'],
  'alternative-for-trendsee': ['tiktok-video-downloader'],
  // Tool → comparison cross-links
  'tiktok-video-downloader': ['top-10-tiktok-downloaders', 'tiktmeta-vs-snaptik', 'tiktmeta-vs-ssstik', 'tiktmeta-vs-savefrom', 'alternative-for-snaptik', 'alternative-for-tiksnap', 'alternative-for-savefrom', 'alternative-for-ssstik', 'alternative-for-tikmate', 'alternative-for-trendsee', 'tiktok-hd-downloader', 'tiktok-no-watermark-downloader', 'tiktok-watermark-remover', 'free-tiktok-downloader', 'online-tiktok-downloader'],
  // Cannibalization: link each similar downloader to its siblings with descriptive anchor text
  'tiktok-hd-downloader': ['top-10-tiktok-downloaders', 'tiktok-video-downloader', 'tiktok-no-watermark-downloader', 'tiktok-watermark-remover'],
  'tiktok-no-watermark-downloader': ['tiktok-video-downloader', 'tiktok-hd-downloader', 'tiktok-watermark-remover'],
  'tiktok-watermark-remover': ['tiktok-video-downloader', 'tiktok-hd-downloader', 'tiktok-no-watermark-downloader'],
  'free-tiktok-downloader': ['tiktok-video-downloader', 'tiktok-hd-downloader', 'online-tiktok-downloader'],
  'online-tiktok-downloader': ['tiktok-video-downloader', 'tiktok-hd-downloader', 'free-tiktok-downloader'],
  'tiktok-video-downloader-apk': ['browser-vs-apk-tiktok-downloader'],
};