// Calculations for the planning tools. Every LIC figure used here is a rate printed
// in the plan's official sales brochure; the source is named next to each rule.
// No premium rates are used anywhere: LIC does not publish full premium tables.

// Guaranteed amounts only. Bonuses (non-guaranteed) are never estimated.
export const BENEFIT_RULES = {
  amritbaal: {
    // Brochure: Guaranteed Additions of Rs. 80 per thousand BSA at the end of each policy year
    // for an in-force policy; Sum Assured on Maturity equals BSA.
    terms: { min: 5, max: 25 },
    minBsa: 200000,
    schedule(bsa, term) {
      const ga = (bsa / 1000) * 80;
      return { yearly: [], gaPerYear: ga, gaTotal: ga * term, maturityGuaranteed: bsa + ga * term, nonGuaranteed: 'none' };
    },
  },
  'new-jeevan-sathi-single-premium': {
    // Brochure: Guaranteed Additions of Rs. 70 per thousand BSA each policy year; Sum Assured on Maturity equals BSA.
    terms: { options: [10, 15, 20, 25] },
    minBsa: 300000,
    schedule(bsa, term) {
      const ga = (bsa / 1000) * 70;
      return { yearly: [], gaPerYear: ga, gaTotal: ga * term, maturityGuaranteed: bsa + ga * term, nonGuaranteed: 'none' };
    },
  },
  'new-money-back-plan-20-years': {
    // Brochure: 20% of BSA at the end of years 5, 10, 15; 40% of BSA at maturity plus bonuses (not guaranteed).
    terms: { options: [20] },
    minBsa: 200000,
    schedule(bsa) {
      return { yearly: [5, 10, 15].map((y) => [y, bsa * 0.2]), gaPerYear: 0, gaTotal: 0, maturityGuaranteed: bsa * 0.4, nonGuaranteed: 'bonus' };
    },
  },
  'new-money-back-plan-25-years': {
    // Brochure: 15% of BSA at the end of years 5, 10, 15, 20; 40% of BSA at maturity plus bonuses (not guaranteed).
    terms: { options: [25] },
    minBsa: 200000,
    schedule(bsa) {
      return { yearly: [5, 10, 15, 20].map((y) => [y, bsa * 0.15]), gaPerYear: 0, gaTotal: 0, maturityGuaranteed: bsa * 0.4, nonGuaranteed: 'bonus' };
    },
  },
};

export function guaranteedBenefits(planId, bsa, term) {
  const rule = BENEFIT_RULES[planId];
  if (!rule || !(bsa > 0)) return null;
  const s = rule.schedule(bsa, term);
  const survivalTotal = s.yearly.reduce((a, [, v]) => a + v, 0);
  return { ...s, survivalTotal, totalGuaranteed: survivalTotal + s.maturityGuaranteed };
}

// Documented flat rider rates (per Rs. 1,000 of rider sum assured, per year).
export const RIDER_RATES = {
  'accident-benefit-rider': { standard: 0.5, hazardous: 1.0 },
  'accidental-death-disability-benefit-rider': { standard: 1.0 },
};

export function riderPremium(riderId, sumAssured, occupation = 'standard') {
  const r = RIDER_RATES[riderId];
  if (!r || !(sumAssured > 0) || r[occupation] === undefined) return null;
  return (sumAssured / 1000) * r[occupation];
}

// Retirement explorer: pure arithmetic on the user's own assumptions. Nothing here is an LIC rate.
export function retirementNeed({ monthlyExpense, yearsToRetire, yearsInRetirement, inflation, returnBefore, returnAfter, existingSavings = 0 }) {
  const i = inflation / 100;
  const rA = returnAfter / 100;
  const rB = returnBefore / 100;
  const firstYearExpense = monthlyExpense * 12 * Math.pow(1 + i, yearsToRetire);
  // Present value at retirement of a growing annuity (expenses rise with inflation, paid at start of each year).
  const g = (1 + i) / (1 + rA);
  const corpus = Math.abs(g - 1) < 1e-9 ? firstYearExpense * yearsInRetirement : firstYearExpense * ((1 - Math.pow(g, yearsInRetirement)) / (1 - g));
  const savingsAtRetirement = existingSavings * Math.pow(1 + rB, yearsToRetire);
  const gap = Math.max(0, corpus - savingsAtRetirement);
  const n = yearsToRetire * 12;
  const m = rB / 12;
  const monthlySaving = n === 0 ? gap : m === 0 ? gap / n : (gap * m) / (Math.pow(1 + m, n) - 1);
  return { firstYearExpense, corpus, savingsAtRetirement, gap, monthlySaving };
}

export const inr = (n) => (Number.isFinite(n) ? `Rs. ${Math.round(n).toLocaleString('en-IN')}` : '');
