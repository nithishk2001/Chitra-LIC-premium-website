import { describe, expect, it } from 'vitest';
import { guaranteedBenefits, retirementNeed, riderPremium } from '../lib/calc.js';

describe('guaranteed benefit explorer', () => {
  it('Amritbaal: Rs. 80 per thousand BSA a year, plus BSA at maturity', () => {
    const r = guaranteedBenefits('amritbaal', 500000, 10);
    expect(r.gaPerYear).toBe(40000);
    expect(r.gaTotal).toBe(400000);
    expect(r.maturityGuaranteed).toBe(900000);
    expect(r.nonGuaranteed).toBe('none');
  });

  it('New Money Back 20: 20% at years 5, 10, 15 and 40% at maturity; bonus left unestimated', () => {
    const r = guaranteedBenefits('new-money-back-plan-20-years', 200000, 20);
    expect(r.yearly).toEqual([[5, 40000], [10, 40000], [15, 40000]]);
    expect(r.maturityGuaranteed).toBe(80000);
    expect(r.totalGuaranteed).toBe(200000);
    expect(r.nonGuaranteed).toBe('bonus');
  });

  it('refuses plans without documented rules', () => {
    expect(guaranteedBenefits('new-jeevan-anand', 500000, 20)).toBeNull();
  });
});

describe('rider premium', () => {
  it('uses only the printed flat rates', () => {
    expect(riderPremium('accident-benefit-rider', 100000)).toBe(50);
    expect(riderPremium('accident-benefit-rider', 100000, 'hazardous')).toBe(100);
    expect(riderPremium('accidental-death-disability-benefit-rider', 100000)).toBe(100);
    expect(riderPremium('critical-illness-health-rider', 100000)).toBeNull();
  });
});

describe('retirement explorer', () => {
  it('with zero inflation and zero return, the need is simply expense times years', () => {
    const r = retirementNeed({ monthlyExpense: 10000, yearsToRetire: 10, yearsInRetirement: 20, inflation: 0, returnBefore: 0, returnAfter: 0 });
    expect(r.corpus).toBeCloseTo(2400000);
    expect(r.monthlySaving).toBeCloseTo(20000);
  });

  it('existing savings reduce the gap', () => {
    const a = retirementNeed({ monthlyExpense: 30000, yearsToRetire: 20, yearsInRetirement: 25, inflation: 6, returnBefore: 7, returnAfter: 6 });
    const b = retirementNeed({ monthlyExpense: 30000, yearsToRetire: 20, yearsInRetirement: 25, inflation: 6, returnBefore: 7, returnAfter: 6, existingSavings: 500000 });
    expect(b.gap).toBeLessThan(a.gap);
    expect(a.firstYearExpense).toBeCloseTo(360000 * Math.pow(1.06, 20));
  });
});
