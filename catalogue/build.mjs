// Builds the unified, verified policy catalogue from hand-curated product files
// plus official LIC source snapshots. Run: node catalogue/build.mjs
//
// Inputs (all in this folder):
//   products/*.json                         curated product records (from official brochures/CIS)
//   sources.json                            official product page + document URLs per source index
//   documents-index.json                    every document link and label on each official product page
//   riders-by-source.json                   rider UINs found inside each brochure/CIS (authoritative rider list)
//   official-listing-snapshot-*.json        parsed tables from licindia.in category and withdrawn pages
// Outputs:
//   ../frontend/src/data/catalogue.json     consumed by the website (and seeded into the backend DB)
//   AUDIT.md                                audit of the 40 entries on the previous website
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (f) => JSON.parse(readFileSync(join(here, f), 'utf8'));

const VERIFIED_ON = '2026-12-18';
const CONFIRM = 'Please confirm with LIC.';
const sources = read('sources.json');
const docsIndex = read('documents-index.json');
const ridersBySource = read('riders-by-source.json');
const snapshotFile = readdirSync(here).find((f) => f.startsWith('official-listing-snapshot-'));
const snapshot = read(snapshotFile);

const products = readdirSync(join(here, 'products'))
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => read(join('products', f)));

// ---------- withdrawn list from official snapshot ----------
const cleanName = (n) =>
  n
    .replace(/\s*\(\s*[\d.]+\s*(KB|MB)\s*\)\s*/gi, ' ')
    .replace(/\u200b|\(Content is in English\)/g, '')
    .replace(/LIC[’']?s?\s*/i, "LIC's ")
    .replace(/\s+/g, ' ')
    .trim();
const fyOf = (section) => (section.match(/(\d{4}-\d{2})/) || [])[1] || '';

const withdrawnRows = [];
for (const r of snapshot) {
  if (r.page === 'withdrawn-plans') {
    const [, name, planNo, uin] = r.cells;
    if (!uin) continue;
    withdrawnRows.push({ name: cleanName(name), planNo: planNo === '-' ? '' : planNo, uin: uin.trim(), fy: fyOf(r.section), group: false, section: r.section });
  } else if (r.page === 'pgs-withdrawn') {
    if (r.section.startsWith('(Withdrawn 2024)')) {
      const [, name, uin] = r.cells;
      withdrawnRows.push({ name: cleanName(name), planNo: '', uin: (uin || '').trim(), fy: '2024', group: true, section: r.section });
    } else {
      const [, nameCell] = r.cells;
      const m = nameCell.match(/UIN\s*:?\s*(\w+)/);
      withdrawnRows.push({ name: cleanName(nameCell.replace(/\(UIN.*?\)/, '')), planNo: '', uin: m ? m[1] : '', fy: '', group: true, section: r.section });
    }
  }
}
const withdrawnByUin = new Map();
for (const w of withdrawnRows) if (w.uin) (withdrawnByUin.get(w.uin) || withdrawnByUin.set(w.uin, []).get(w.uin)).push(w);

// ---------- helpers ----------
const versionOf = (uin) => {
  const m = uin.match(/V(\d{2})(?!\d)/);
  return m ? `V${m[1]}` : CONFIRM;
};
const absolute = (u) => (u && !u.startsWith('http') ? `https://licindia.in${u}` : u);
const effectiveFromLabel = (label) => {
  const m = label.match(/From\s+(\d{2})\/(\d{2})\/(\d{4})/i);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
};
const SUB_GOALS = {
  term: ['protect'], 'credit-life': ['protect'], endowment: ['save'], 'money-back': ['save'],
  'whole-life': ['save'], 'immediate-annuity': ['retire'], 'deferred-annuity': ['retire'],
  'linked-pension': ['retire', 'invest'], ulip: ['invest'], 'micro-savings': ['save', 'protect'],
};
const slug = (s) => s.toLowerCase().replace(/lic['’]?s?\s*/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- enrich curated products ----------
const out = [];
for (const p of products) {
  const src = sources[String(p.src)] || {};
  const pageDocs = (docsIndex.find((d) => d.i === p.src) || { docs: [] }).docs;
  const brochureDoc = [...pageDocs].reverse().find((d) => /broch|brouch|brouc|literature/i.test(d.label + d.url));
  const detectedRiders = ridersBySource[String(p.src)] || [];

  let status = 'active';
  let statusNote = '';
  const clash = withdrawnByUin.get(p.uin);
  if (p.statusOverride) {
    status = p.statusOverride;
    statusNote = p.statusNote || '';
  } else if (clash) {
    status = 'verification';
    statusNote = `This exact UIN (${p.uin}) appears on LIC's current product page and also on LIC's withdrawn list (${clash
      .map((c) => (c.fy ? `FY ${c.fy}` : c.section))
      .join(', ')}). Please confirm current availability with LIC before buying.`;
  }

  const category = p.category;
  const goals = new Set([...(SUB_GOALS[p.subcategory] || []), ...(p.goalsExtra || [])]);
  if (category === 'rider' && p.subcategory === 'health') goals.add('health');

  out.push({
    id: p.id,
    name: p.name,
    planNo: p.planNo || '',
    uin: p.uin,
    version: versionOf(p.uin),
    category,
    subcategory: p.subcategory,
    tags: p.tags || [],
    marketLinked: !!p.marketLinked,
    productType: p.productType,
    channel: p.channel || '',
    summary: p.summary,
    summaryTa: p.summaryTa,
    audience: p.audience || [],
    keyFeatures: p.keyFeatures || [],
    eligibility: p.eligibility,
    benefits: p.benefits,
    riderPremium: p.riderPremium || '',
    loan: p.loan || CONFIRM,
    surrender: p.surrender || CONFIRM,
    gracePeriod: p.gracePeriod || '',
    riskCommencement: p.riskCommencement || '',
    riders: category === 'rider' || category === 'group' ? [] : detectedRiders,
    ridersNote:
      category === 'rider' || category === 'group'
        ? ''
        : detectedRiders.length
          ? 'Riders named in the official sales brochure or CIS. Each rider has its own eligibility conditions; confirm with LIC.'
          : 'No rider is named in the official brochure we reviewed. Please confirm with LIC.',
    exclusions: p.exclusions || [],
    goals: [...goals],
    status,
    statusNote,
    sources: {
      productUrl: category === 'gift-city' ? 'https://licindia.in/web/guest/gift-city-plans' : src.productUrl || '',
      brochureUrl: p.brochureOverride || absolute(src.brochure) || '',
      policyDocUrl: absolute(src.policy) || '',
      cisUrl: absolute(src.cis) || '',
    },
    effectiveDate: brochureDoc ? effectiveFromLabel(brochureDoc.label) || CONFIRM : CONFIRM,
    lastVerified: VERIFIED_ON,
  });
}

// ---------- withdrawn archive (only UINs not currently curated) ----------
const curatedUins = new Set(out.map((p) => p.uin));
const seen = new Set();
for (const w of withdrawnRows) {
  const key = w.uin || w.name;
  if (seen.has(key) || curatedUins.has(w.uin)) continue;
  seen.add(key);
  out.push({
    id: `withdrawn-${slug(w.name)}-${(w.uin || 'na').toLowerCase()}`,
    name: w.name,
    planNo: w.planNo,
    uin: w.uin || CONFIRM,
    version: w.uin ? versionOf(w.uin) : CONFIRM,
    category: 'withdrawn',
    subcategory: w.group ? 'withdrawn-group' : 'withdrawn-individual',
    tags: [],
    marketLinked: /512L/.test(w.uin),
    productType: CONFIRM,
    channel: '',
    summary: `Withdrawn by LIC${w.fy ? ` (listed under withdrawals for ${w.fy.length === 4 ? w.fy : 'FY ' + w.fy})` : ''}. Not available for new purchase. Existing policyholders should refer to their policy document.`,
    summaryTa: 'LIC இந்தத் திட்டத்தைத் திரும்பப் பெற்றுவிட்டது. புதிதாக வாங்க இயலாது. ஏற்கனவே உள்ள பாலிசிதாரர்கள் தங்கள் பாலிசி ஆவணத்தைப் பார்க்கவும்.',
    audience: [],
    keyFeatures: [],
    eligibility: null,
    benefits: null,
    riderPremium: '',
    loan: CONFIRM,
    surrender: CONFIRM,
    gracePeriod: '',
    riskCommencement: '',
    riders: [],
    ridersNote: '',
    exclusions: [],
    goals: ['existing'],
    status: 'withdrawn',
    statusNote: w.fy ? `Listed by LIC under ${w.section}.` : `Listed by LIC under "${w.section}".`,
    withdrawnIn: w.fy,
    sources: {
      productUrl: w.group ? 'https://licindia.in/pension-group-schemes-withdrawn-products' : 'https://licindia.in/web/guest/withdrawn-plans',
      brochureUrl: '',
      policyDocUrl: '',
      cisUrl: '',
    },
    effectiveDate: CONFIRM,
    lastVerified: VERIFIED_ON,
  });
}

// ---------- audit of the previous website's 40 entries ----------
const previous = [
  ['New Tech-Term', '954', 'Family protection', 'new-tech-term'], ['Saral Jeevan Bima', '859', 'Family protection', 'saral-jeevan-bima'],
  ['Bima Kavach', '887', 'Family protection', 'bima-kavach'], ['Jeevan Raksha', '894', 'Family protection', 'jeevan-raksha'],
  ['Digi Term', '876', 'Family protection', 'digi-term'], ['Yuva Term', '875', 'Family protection', 'yuva-term'],
  ['Digi Credit Life', '878', 'Family protection', 'digi-credit-life'], ['Yuva Credit Life', '877', 'Family protection', 'yuva-credit-life'],
  ['Jan Suraksha', '880', 'Family protection', 'jan-suraksha'], ['New Endowment Plan', '714', 'Savings and returns', 'new-endowment-plan'],
  ['New Jeevan Anand', '715', 'Savings and returns', 'new-jeevan-anand'], ['Jeevan Lakshya', '733', 'Savings and returns', 'jeevan-lakshya'],
  ['Jeevan Labh', '736', 'Savings and returns', 'jeevan-labh'], ['Nav Jeevan Shree', '912', 'Savings and returns', 'nav-jeevan-shree'],
  ['Bima Lakshmi', '881', 'Savings and returns', 'bima-lakshmi'], ['New Bima Jyoti', '890', 'Savings and returns', 'new-bima-jyoti'],
  ['Bima Platinum', '770', 'Savings and returns', 'bima-platinum'], ['New Jeevan Sathi (Limited Premium)', '889', 'Savings and returns', 'new-jeevan-sathi-limited-premium'],
  ['Single Premium Endowment Plan', '717', 'Savings and returns', 'single-premium-endowment-plan'], ['New Jeevan Sathi (Single Premium)', '888', 'Savings and returns', 'new-jeevan-sathi-single-premium'],
  ['Jeevan Utsav Single Premium', '883', 'Savings and returns', 'jeevan-utsav-single-premium'], ['Jeevan Utsav', '771', 'Savings and returns', 'jeevan-utsav'],
  ['Bima Shree', '748', 'Savings and returns', 'bima-shree'], ['New Money Back Plan, 20 Years', '720', 'Savings and returns', 'new-money-back-plan-20-years'],
  ['New Money Back Plan, 25 Years', '721', 'Savings and returns', 'new-money-back-plan-25-years'], ['Micro Bachat', '751', 'Savings and returns', 'micro-bachat'],
  ['Amritbaal', '774', 'Child’s future', 'amritbaal'], ['New Children’s Money Back Plan', '732', 'Child’s future', 'new-childrens-money-back-plan'],
  ['Jeevan Tarun', '734', 'Child’s future', 'jeevan-tarun'], ['Jeevan Umang', '745', 'Retirement income', 'jeevan-umang'],
  ['New Jeevan Shanti', '758', 'Retirement income', 'new-jeevan-shanti'], ['Saral Pension', '862', 'Retirement income', 'saral-pension'],
  ['Jeevan Akshay-VII', '857', 'Retirement income', 'jeevan-akshay-vii'], ['Smart Pension', '879', 'Retirement income', 'smart-pension'],
  ['New Jeevan Dhara II', '892', 'Retirement income', 'new-jeevan-dhara-ii'], ['New Pension Plus', '867', 'Retirement income', 'new-pension-plus'],
  ['Index Plus', '873', 'Market-linked investment', 'index-plus'], ['Nivesh Plus', '749', 'Market-linked investment', 'nivesh-plus'],
  ['SIIP', '752', 'Market-linked investment', 'siip'], ['Protection Plus', '886', 'Market-linked investment', 'protection-plus'],
];
const CAT_LABEL = { individual: 'Individual life', pension: 'Pension', ulip: 'ULIP', micro: 'Micro insurance', group: 'Group', rider: 'Rider', 'gift-city': 'GIFT City', withdrawn: 'Withdrawn' };
const lines = [
  '# Audit of the previous website’s policy entries',
  '',
  `Verified against licindia.in on ${VERIFIED_ON}. The previous site (chitra_lic_website/index.html) had **${previous.length}** entries (the brief mentioned 39).`,
  '',
  'Each entry only had a name, a plan number and a goal label. No UIN, eligibility or benefit data existed, so every detail field on the new site is new and sourced from the official brochure/CIS.',
  '',
  '| # | Previous name | Plan no. | Previous goal | Official UIN | Plan no. check | Category now | Status | Change |',
  '|---|---|---|---|---|---|---|---|---|',
];
const corrections = [];
previous.forEach(([n, no, goal, id], i) => {
  const p = out.find((x) => x.id === id);
  const planOk = p && p.planNo === no;
  const changes = [];
  if (p.category === 'micro') changes.push('Recategorised: LIC lists it under Micro Insurance, not family protection/savings');
  if (p.subcategory === 'whole-life') changes.push('Recategorised: LIC lists it under Whole Life Plans');
  if (id === 'new-pension-plus') changes.push('Flagged: unit-linked pension (market risk)');
  if (p.status === 'verification') changes.push('Status flagged: UIN also on withdrawn list');
  if (id === 'jeevan-raksha') changes.push('Description corrected: previous text was a placeholder (“listed in this website’s source catalogue”)');
  if (changes.length) corrections.push(n);
  lines.push(`| ${i + 1} | ${n} | ${no} | ${goal} | ${p.uin} | ${planOk ? 'Matches' : 'MISMATCH'} | ${CAT_LABEL[p.category]} / ${p.subcategory} | ${p.status} | ${changes.join('; ') || 'Details added from official documents'} |`);
});
lines.push('', '## Other corrections to the previous site', '', '- Removed the unverified “14 years advising families” claim (hero stats and About text). Replace with a confirmed figure only if Chitra supplies one.', '- Removed “Get a personal quote” premium promise; premiums are not calculated without official rate tables.', '');
writeFileSync(join(here, 'AUDIT.md'), lines.join('\n'));

// ---------- write ----------
const counts = out.reduce((a, p) => ((a[`${p.category}:${p.status}`] = (a[`${p.category}:${p.status}`] || 0) + 1), a), {});
const result = { generatedOn: VERIFIED_ON, source: 'https://licindia.in/', counts, products: out };
const dest = join(here, '..', 'frontend', 'src', 'data');
mkdirSync(dest, { recursive: true });
// Full catalogue: the source the backend seeds its database from.
writeFileSync(join(here, 'catalogue.full.json'), JSON.stringify(result, null, 1));
// Frontend bundle: current products inline; the withdrawn archive as compact rows in a
// separate file that the site loads after first render (see src/lib/catalogue.jsx).
const current = out.filter((p) => p.category !== 'withdrawn');
const withdrawn = out.filter((p) => p.category === 'withdrawn');
writeFileSync(join(dest, 'catalogue.json'), JSON.stringify({ ...result, products: current }));
writeFileSync(
  join(dest, 'withdrawn.json'),
  JSON.stringify(withdrawn.map((p) => [p.id, p.name, p.planNo, p.uin, p.version, p.subcategory, p.withdrawnIn, p.statusNote, p.lastVerified])),
);
console.log('products:', out.length);
console.log(counts);
console.log('previous entries with corrections:', corrections.length);
