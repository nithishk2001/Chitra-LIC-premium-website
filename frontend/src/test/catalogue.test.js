import { describe, expect, it } from 'vitest';
import bundled from '../data/catalogue.json';
import withdrawnRows from '../data/withdrawn.json';
import { expandWithdrawn, isCurrent } from '../lib/catalogue.jsx';
import { filterProducts } from '../pages/Policies.jsx';

const products = [...bundled.products, ...withdrawnRows.map(expandWithdrawn)];
const CONFIRM = 'Please confirm with LIC.';

describe('catalogue data integrity', () => {
  it('has unique ids', () => {
    const ids = products.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every current product has a well-formed UIN, or is flagged for verification', () => {
    for (const p of products.filter(isCurrent)) {
      if (p.category === 'gift-city') continue; // IFSC UINs use a different format
      if (p.uin && p.uin !== CONFIRM) expect(p.uin, p.id).toMatch(/^512[A-Z]\d{3}V\d{2}$/);
      else expect(p.status, p.id).toBe('verification');
    }
  });

  it('version always matches the UIN suffix', () => {
    for (const p of products) if (/V\d{2}$/.test(p.uin || '')) expect(p.version, p.id).toBe(p.uin.slice(-3));
  });

  it('withdrawn plans are never marked as available', () => {
    for (const p of products.filter((x) => x.category === 'withdrawn')) {
      expect(p.status).toBe('withdrawn');
      expect(p.goals).toEqual(['existing']);
    }
  });

  it('riders and group schemes are kept in their own categories', () => {
    for (const p of products.filter((x) => /rider/i.test(x.name) && !x.name.includes('Group') && x.category !== 'withdrawn')) expect(p.category, p.id).toBe('rider');
    for (const p of products.filter((x) => /^LIC'?s? ?Group|Group /i.test(x.name) && x.category !== 'withdrawn')) expect(p.category, p.id).toBe('group');
  });

  it('market-linked plans are flagged', () => {
    for (const p of products.filter((x) => x.category === 'ulip' || /L\d{3}V/.test(x.uin || ''))) expect(p.marketLinked, p.id).toBe(true);
  });

  it('every current product links to an official licindia.in source', () => {
    for (const p of products.filter(isCurrent)) expect(p.sources.productUrl, p.id).toMatch(/^https:\/\/licindia\.in\//);
  });

  it('no current product has an empty eligibility field (unknowns say "Please confirm with LIC.")', () => {
    for (const p of products.filter((x) => isCurrent(x) && x.eligibility)) {
      for (const [k, v] of Object.entries(p.eligibility)) expect(String(v).trim(), `${p.id}.${k}`).not.toBe('');
    }
  });
});

describe('policy filtering', () => {
  it('hides withdrawn plans unless asked', () => {
    expect(filterProducts(products, {}).some((p) => p.status === 'withdrawn')).toBe(false);
    const w = filterProducts(products, { status: 'withdrawn' });
    expect(w.length).toBe(withdrawnRows.length);
  });

  it('finds a plan by plan number and by UIN', () => {
    expect(filterProducts(products, { q: '715' }).map((p) => p.id)).toContain('new-jeevan-anand');
    expect(filterProducts(products, { q: '512N279' }).map((p) => p.id)).toContain('new-jeevan-anand');
  });

  it('goal filters never return group schemes as individual options', () => {
    for (const goal of ['protect', 'save', 'child', 'retire', 'invest']) {
      expect(filterProducts(products, { goal }).some((p) => p.category === 'group'), goal).toBe(false);
    }
  });

  it('health shows only current health riders or schemes', () => {
    const h = filterProducts(products, { category: 'health' });
    expect(h.length).toBeGreaterThan(0);
    expect(h.every(isCurrent)).toBe(true);
  });
});
