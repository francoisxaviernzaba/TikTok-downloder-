import { readdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const OUT = resolve(new URL('../frontend/', import.meta.url).pathname);
const errors = [];
const htmlFiles = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(full);
  }
}

function routeFile(rawUrl) {
  const pathname = decodeURIComponent(new URL(rawUrl).pathname);
  const relative = pathname.replace(/^\/+/, '');
  const candidate = join(OUT, relative);
  const file = pathname.endsWith('/') || !/\.[a-z0-9]+$/i.test(pathname)
    ? join(candidate, 'index.html')
    : candidate;
  return resolve(file);
}

await walk(OUT);
if (!htmlFiles.length) throw new Error('No generated HTML files found.');

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const rel = file.slice(OUT.length + 1);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1];
  if (!canonical || canonical.includes('null')) errors.push(`${rel}: missing or invalid canonical URL`);
  if (!description || /undefined|null/i.test(description) || description.length < 40) {
    errors.push(`${rel}: missing, placeholder, or too-short meta description`);
  }
  if (/cdn\.tailwindcss\.com/i.test(html)) errors.push(`${rel}: runtime Tailwind CDN still present`);
  if (/href="[^"]*null[^"]*"/i.test(html)) errors.push(`${rel}: href contains a null route`);
  for (const match of html.matchAll(/<link rel="alternate" hreflang="[^"]+" href="([^"]+)"/g)) {
    const target = routeFile(match[1]);
    if (!target.startsWith(OUT) || !existsSync(target)) {
      errors.push(`${rel}: hreflang target does not exist: ${match[1]}`);
    }
  }
}

const sitemap = await readFile(join(OUT, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!sitemapUrls.length) errors.push('sitemap.xml contains no <loc> entries');
for (const url of sitemapUrls) {
  const target = routeFile(url);
  if (!target.startsWith(OUT) || !existsSync(target)) errors.push(`sitemap URL has no generated page: ${url}`);
}
if (!existsSync(join(OUT, 'assets/css/tailwind.css'))) errors.push('compiled Tailwind CSS asset is missing');
if (!existsSync(join(OUT, '_headers'))) errors.push('_headers is missing');
if (!existsSync(join(OUT, '_redirects'))) errors.push('_redirects is missing');

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Verified ${htmlFiles.length} HTML pages and ${sitemapUrls.length} sitemap URLs.`);
