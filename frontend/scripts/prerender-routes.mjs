// After `vite build`: write dist/<route>/index.html for every page, so direct links work on
// static hosts without rewrite rules, and each page has its own title, description and canonical URL.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, '..', 'dist');
const site = (process.env.VITE_SITE_URL || 'https://www.example.com').replace(/\/$/, '');
const base = readFileSync(join(dist, 'index.html'), 'utf8').replaceAll('https://www.example.com', site);
const cat = JSON.parse(readFileSync(join(here, '..', 'src', 'data', 'catalogue.json'), 'utf8'));
const withdrawn = JSON.parse(readFileSync(join(here, '..', 'src', 'data', 'withdrawn.json'), 'utf8'));
const SUFFIX = ' | Chitra M, LIC Advisor, Tiruchirappalli';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const pages = [
  ['/about', 'About Chitra M', 'Chitra M (B.A., B.Ed.) is an LIC agent in Tiruchirappalli, agent code 04809665, who explains LIC policies in Tamil and English.'],
  ['/policies', 'All LIC policies', 'Search every current LIC plan by name, plan number or UIN. Filter by category, status and goal, with withdrawn plans kept separate.'],
  ['/categories', 'LIC policy categories', 'LIC plans grouped by category: individual life, pension, ULIP, health riders, micro insurance, riders, group schemes, GIFT City and withdrawn plans.'],
  ['/compare', 'Compare LIC policies', 'Compare up to four LIC plans side by side: eligibility, terms, benefits, loans and surrender, as stated in LIC’s official documents.'],
  ['/tools', 'Planning tools', 'See guaranteed and non-guaranteed benefits side by side, documented rider rates and a retirement savings explorer with every assumption shown.'],
  ['/faq', 'LIC policy questions answered', 'Plain answers about term, endowment, money-back, pension and ULIP plans, riders, loans, missed premiums and claims, in Tamil and English.'],
  ['/contact', 'Contact Chitra M', 'WhatsApp, call or request a callback from Chitra M, LIC advisor in Tiruchirappalli. Guidance in Tamil and English.'],
  ['/privacy', 'Privacy', 'What this website collects, why, and how to have your details deleted.'],
  ['/admin', 'Admin', 'Admin sign in.', true],
  ...cat.products.map((p) => [`/policies/${p.id}`, `${p.name}${p.planNo ? ` (Plan ${p.planNo})` : ''}`, `${p.summary} UIN ${p.uin}. Details from LIC's official documents.`]),
  ...withdrawn.map(([id, name, , uin]) => [`/policies/${id}`, `${name} (withdrawn)`, `Withdrawn by LIC. Not available for new purchase. UIN ${uin}. For existing policyholders' reference.`]),
];

function page(path, title, desc, noindex) {
  let html = base
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title + SUFFIX)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${site}${path}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${site}${path}`);
  if (noindex) html = html.replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n  </head>');
  const dir = join(dist, ...path.split('/').filter(Boolean));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}

for (const [path, title, desc, noindex] of pages) page(path, title, desc, noindex);
writeFileSync(join(dist, 'index.html'), base);
// Unknown addresses: hosts that support it serve this; the app shows its own "not found" page.
writeFileSync(join(dist, '404.html'), base.replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>'));
console.log(`prerendered ${pages.length} page entry points for ${site}`);
