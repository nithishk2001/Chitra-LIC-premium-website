import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import bundled from '../data/catalogue.json';
import { api } from './api.js';

// The bundled catalogue is always available, so the site works as a static build.
// When the backend is running, admin edits stored in the database replace bundled records.
const CatalogueContext = createContext(null);

const CONFIRM = 'Please confirm with LIC.';
const WITHDRAWN_TA = 'LIC இந்தத் திட்டத்தைத் திரும்பப் பெற்றுவிட்டது. புதிதாக வாங்க இயலாது. ஏற்கனவே உள்ள பாலிசிதாரர்கள் தங்கள் பாலிசி ஆவணத்தைப் பார்க்கவும்.';

// Rebuilds a full record from a compact withdrawn row written by catalogue/build.mjs.
export function expandWithdrawn([id, name, planNo, uin, version, subcategory, withdrawnIn, statusNote, lastVerified]) {
  const group = subcategory === 'withdrawn-group';
  return {
    id, name, planNo, uin, version, subcategory, withdrawnIn, statusNote, lastVerified,
    category: 'withdrawn', status: 'withdrawn', goals: ['existing'], tags: [], marketLinked: /^512L/.test(uin || ''),
    productType: CONFIRM, channel: '',
    summary: `Withdrawn by LIC${withdrawnIn ? ` (listed under withdrawals for ${withdrawnIn.length === 4 ? withdrawnIn : `FY ${withdrawnIn}`})` : ''}. Not available for new purchase. Existing policyholders should refer to their policy document.`,
    summaryTa: WITHDRAWN_TA,
    audience: [], keyFeatures: [], eligibility: null, benefits: null, riderPremium: '', loan: CONFIRM, surrender: CONFIRM,
    gracePeriod: '', riskCommencement: '', riders: [], ridersNote: '', exclusions: [], effectiveDate: CONFIRM,
    sources: { productUrl: group ? 'https://licindia.in/pension-group-schemes-withdrawn-products' : 'https://licindia.in/web/guest/withdrawn-plans', brochureUrl: '', policyDocUrl: '', cisUrl: '' },
  };
}

export function CatalogueProvider({ children }) {
  const [products, setProducts] = useState(bundled.products);
  const [source, setSource] = useState('bundled');

  // The withdrawn archive is a separate chunk, loaded after first render.
  useEffect(() => {
    let live = true;
    import('../data/withdrawn.json').then((m) => {
      if (!live) return;
      const rows = (m.default || m).map(expandWithdrawn);
      setProducts((cur) => (cur.some((p) => p.category === 'withdrawn') ? cur : [...cur, ...rows]));
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    api('/policies?include_withdrawn=true', { signal: ctrl.signal })
      .then((rows) => {
        if (Array.isArray(rows) && rows.length) {
          setProducts(rows);
          setSource('api');
        }
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  const value = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return { products, byId, source, generatedOn: bundled.generatedOn };
  }, [products, source]);
  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() {
  const ctx = useContext(CatalogueContext);
  if (!ctx) throw new Error('useCatalogue must be used inside CatalogueProvider');
  return ctx;
}

const norm = (s) => (s || '').toLowerCase().replace(/lic['’]?s?\s*/g, '').replace(/[^a-z0-9\u0B80-\u0BFF]+/g, ' ').trim();

export function searchProducts(products, query) {
  const q = norm(query);
  if (!q) return products;
  const terms = q.split(' ');
  return products.filter((p) => {
    const hay = norm(`${p.name} ${p.planNo} ${p.uin} ${p.subcategory} ${p.summaryTa || ''}`);
    return terms.every((t) => hay.includes(t));
  });
}

export const isCurrent = (p) => p.status !== 'withdrawn' && p.status !== 'discontinued';
export const inCategory = (p, cat) => (cat === 'health' ? p.goals.includes('health') && isCurrent(p) : p.category === cat);
