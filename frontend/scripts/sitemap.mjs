// Writes public/sitemap.xml and the sitemap line in public/robots.txt from the catalogue.
// Set VITE_SITE_URL to the real address before building for production.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const site = (process.env.VITE_SITE_URL || 'https://www.example.com').replace(/\/$/, '');
const cat = JSON.parse(readFileSync(join(here, '..', 'src', 'data', 'catalogue.json'), 'utf8'));
const pages = ['/', '/about', '/policies', '/categories', '/compare', '/tools', '/faq', '/contact', '/privacy'];
// Current products only; withdrawn plans stay reachable from the site but are not promoted to search engines.
const products = cat.products.filter((p) => p.status !== 'withdrawn').map((p) => `/policies/${p.id}`);
const urls = [...pages, ...products]
  .map((u) => `  <url><loc>${site}${u}</loc><lastmod>${cat.generatedOn}</lastmod></url>`)
  .join('\n');
writeFileSync(join(here, '..', 'public', 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
writeFileSync(join(here, '..', 'public', 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`sitemap.xml: ${pages.length + products.length} URLs for ${site}`);
