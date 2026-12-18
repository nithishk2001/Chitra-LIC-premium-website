import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Disclaimer from '../components/Disclaimer.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';
import { BENEFIT_RULES, guaranteedBenefits, inr, retirementNeed, riderPremium } from '../lib/calc.js';
import { useCatalogue } from '../lib/catalogue.jsx';
import { useSeo } from '../lib/seo.js';

const L = {
  premTitle: { en: 'Premium estimate', ta: 'பிரீமியம் மதிப்பீடு' },
  premBody: {
    en: 'LIC does not publish complete premium tables for its plans, and premiums depend on age, term, sum assured, health and other factors. So this site does not calculate base plan premiums. Leave your details and Chitra will send an official quotation.',
    ta: 'LIC தன் திட்டங்களுக்கான முழு பிரீமியம் அட்டவணையை வெளியிடுவதில்லை; பிரீமியம் வயது, காலம், காப்பீட்டுத் தொகை, உடல்நலம் போன்றவற்றைப் பொறுத்தது. எனவே இந்தத் தளம் அடிப்படைத் திட்ட பிரீமியத்தைக் கணக்கிடுவதில்லை. உங்கள் விவரங்களைத் தாருங்கள்; சித்ரா அதிகாரப்பூர்வ மதிப்பீட்டை அனுப்புவார்.',
  },
  riderTitle: { en: 'Accident rider premium', ta: 'விபத்து ரைடர் பிரீமியம்' },
  riderBody: {
    en: 'Two accident riders have a flat rate printed in their brochures that does not depend on age. This calculator uses only those printed rates. Both riders are marked “status requires verification” in this catalogue, so confirm availability first.',
    ta: 'இரண்டு விபத்து ரைடர்களுக்கு வயதைப் பொறுத்து மாறாத நிலையான விகிதம் அவற்றின் கையேடுகளில் அச்சிடப்பட்டுள்ளது. இந்தக் கணிப்பான் அந்த விகிதங்களை மட்டுமே பயன்படுத்துகிறது. இரண்டு ரைடர்களின் நிலையும் உறுதிப்படுத்த வேண்டியதாக உள்ளது; முதலில் கிடைக்குமா என உறுதிசெய்யுங்கள்.',
  },
  rider: { en: 'Rider', ta: 'ரைடர்' },
  riderSa: { en: 'Rider sum assured (Rs.)', ta: 'ரைடர் காப்பீட்டுத் தொகை (ரூ.)' },
  occ: { en: 'Occupation', ta: 'தொழில்' },
  occStd: { en: 'Standard', ta: 'சாதாரணம்' },
  occHaz: { en: 'Specified hazardous (e.g. police duty)', ta: 'குறிப்பிட்ட அபாயமான தொழில் (எ.கா. காவல் பணி)' },
  perYear: { en: 'per year, in addition to the base plan premium, before taxes', ta: 'ஆண்டுக்கு, அடிப்படைப் பிரீமியத்துடன் கூடுதலாக, வரிக்கு முன்' },
  benTitle: { en: 'Guaranteed benefit explorer', ta: 'உறுதியான பலன் கணிப்பான்' },
  benBody: {
    en: 'For four plans whose brochures state the guaranteed amounts as a fixed share of the sum assured, see what is guaranteed, what is not, and what is market-linked, kept in separate columns.',
    ta: 'காப்பீட்டுத் தொகையின் நிலையான பங்காக உறுதியான தொகைகளைக் கையேடு குறிப்பிடும் நான்கு திட்டங்களுக்கு: எது உறுதி, எது உறுதியல்ல, எது சந்தை சார்ந்தது என்பதைத் தனித்தனியாகப் பாருங்கள்.',
  },
  plan: { en: 'Plan', ta: 'திட்டம்' },
  bsa: { en: 'Basic sum assured (Rs.)', ta: 'அடிப்படைக் காப்பீட்டுத் தொகை (ரூ.)' },
  term: { en: 'Policy term (years)', ta: 'பாலிசி காலம் (ஆண்டுகள்)' },
  minBsa: { en: 'The brochure minimum is {n}.', ta: 'கையேட்டின் குறைந்தபட்சம் {n}.' },
  colG: { en: 'Guaranteed', ta: 'உறுதியானது' },
  colN: { en: 'Not guaranteed', ta: 'உறுதியற்றது' },
  colM: { en: 'Market-linked', ta: 'சந்தை சார்ந்தது' },
  survAt: { en: 'Survival benefit at end of year {y}', ta: '{y}-ஆம் ஆண்டு இறுதியில் உயிர்வாழ் பலன்' },
  gaYear: { en: 'Guaranteed Additions each year', ta: 'ஆண்டுதோறும் உறுதியான கூடுதல்' },
  gaTotal: { en: 'Guaranteed Additions over the term', ta: 'காலம் முழுவதும் உறுதியான கூடுதல்' },
  matG: { en: 'Guaranteed amount at maturity', ta: 'முதிர்வில் உறுதியான தொகை' },
  totG: { en: 'Total guaranteed if you survive the term', ta: 'காலம் முழுவதும் உயிருடன் இருந்தால் மொத்த உறுதியான தொகை' },
  bonus: { en: 'Simple Reversionary Bonus and Final Additional Bonus, if declared by LIC. Not estimated here because future bonus rates are not known.', ta: 'LIC அறிவித்தால் சிம்பிள் ரிவர்ஷனரி போனஸ், ஃபைனல் அடிஷனல் போனஸ். எதிர்கால போனஸ் விகிதம் தெரியாததால் இங்கு மதிப்பிடப்படவில்லை.' },
  noBonus: { en: 'None. This is a non-participating plan.', ta: 'இல்லை. இது லாபப் பங்கு இல்லாத திட்டம்.' },
  noMarket: { en: 'None. This plan is not unit-linked.', ta: 'இல்லை. இது யூனிட் லிங்க்டு திட்டம் அல்ல.' },
  assume: { en: 'Assumptions', ta: 'அனுமானங்கள்' },
  benAssume: {
    en: ['Every premium is paid on time and the policy stays in force for the full term.', 'The life assured survives the term. Death benefits are different; see the plan page.', 'No loan, surrender, partial payment or rider is included.', 'Eligibility (age, term, sum assured) is not checked here.', 'Taxes are ignored. Premiums are not shown because they are not published in full.'],
    ta: ['அனைத்து பிரீமியமும் சரியான நேரத்தில் செலுத்தப்பட்டு, பாலிசி முழுக் காலமும் நடப்பில் இருக்கும்.', 'காப்பீட்டாளர் காலம் முழுவதும் உயிருடன் இருப்பார். மரணப் பலன் வேறு; திட்டப் பக்கத்தைப் பாருங்கள்.', 'கடன், சரண்டர், ரைடர் எதுவும் சேர்க்கப்படவில்லை.', 'தகுதி (வயது, காலம், தொகை) இங்கு சரிபார்க்கப்படவில்லை.', 'வரி கணக்கில் இல்லை. பிரீமியம் முழுமையாக வெளியிடப்படாததால் காட்டப்படவில்லை.'],
  },
  source: { en: 'Rates from the official brochure:', ta: 'அதிகாரப்பூர்வ கையேட்டின் விகிதம்:' },
  retTitle: { en: 'Retirement explorer', ta: 'ஓய்வுக்கால கணிப்பான்' },
  retBody: {
    en: 'A rough guide to how much you might need at retirement and how much to set aside each month. It uses only the assumptions you enter below; none of them are LIC rates or promises.',
    ta: 'ஓய்வின் போது எவ்வளவு தேவைப்படலாம், மாதம் எவ்வளவு சேமிக்க வேண்டும் என்பதற்கான தோராயமான வழிகாட்டி. கீழே நீங்கள் தரும் அனுமானங்களை மட்டுமே பயன்படுத்துகிறது; அவை LIC விகிதங்களோ வாக்குறுதிகளோ அல்ல.',
  },
  r: {
    monthlyExpense: { en: 'Monthly household expense today (Rs.)', ta: 'இன்றைய மாதச் செலவு (ரூ.)' },
    yearsToRetire: { en: 'Years until retirement', ta: 'ஓய்வுக்கு இன்னும் ஆண்டுகள்' },
    yearsInRetirement: { en: 'Years of retirement to plan for', ta: 'திட்டமிட வேண்டிய ஓய்வுக் கால ஆண்டுகள்' },
    inflation: { en: 'Assumed inflation (% a year)', ta: 'அனுமான பணவீக்கம் (ஆண்டுக்கு %)' },
    returnBefore: { en: 'Assumed return before retirement (% a year)', ta: 'ஓய்வுக்கு முன் அனுமான வருமானம் (ஆண்டுக்கு %)' },
    returnAfter: { en: 'Assumed return after retirement (% a year)', ta: 'ஓய்வுக்குப் பின் அனுமான வருமானம் (ஆண்டுக்கு %)' },
    existingSavings: { en: 'Retirement savings you already have (Rs.)', ta: 'ஏற்கனவே உள்ள ஓய்வுச் சேமிப்பு (ரூ.)' },
  },
  out: {
    firstYearExpense: { en: 'Yearly expense in your first year of retirement', ta: 'ஓய்வின் முதல் ஆண்டுச் செலவு' },
    corpus: { en: 'Amount needed at retirement', ta: 'ஓய்வின் போது தேவைப்படும் தொகை' },
    savingsAtRetirement: { en: 'Your existing savings, grown to retirement', ta: 'உங்கள் தற்போதைய சேமிப்பு, ஓய்வின் போது' },
    gap: { en: 'Gap to fill', ta: 'நிரப்ப வேண்டிய இடைவெளி' },
    monthlySaving: { en: 'Monthly saving needed from now', ta: 'இப்போதிலிருந்து மாதம் சேமிக்க வேண்டியது' },
  },
  retNote: {
    en: 'Inflation and returns change over time, and small changes in them make a large difference. LIC’s pension plans pay an annuity rate fixed at purchase; ask Chitra for an official annuity quotation.',
    ta: 'பணவீக்கமும் வருமானமும் காலப்போக்கில் மாறும்; சிறிய மாற்றமும் பெரிய வேறுபாட்டை ஏற்படுத்தும். LIC ஓய்வூதியத் திட்டங்கள் வாங்கும் போது நிர்ணயிக்கப்படும் விகிதத்தில் ஓய்வூதியம் தரும்; அதிகாரப்பூர்வ மதிப்பீட்டுக்கு சித்ராவிடம் கேளுங்கள்.',
  },
  seePension: { en: 'See LIC pension plans', ta: 'LIC ஓய்வூதியத் திட்டங்களைப் பாருங்கள்' },
};

const tx = (o, lang, vars) => {
  let s = o[lang] || o.en;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
};

function NumberField({ id, label, value, onChange, min = 0, max, step = 1, hint }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <input id={id} type="number" inputMode="decimal" className="field" value={value} min={min} max={max} step={step} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />
      {hint && <p className="mt-1 text-[13px] text-slate">{hint}</p>}
    </div>
  );
}

function RiderTool() {
  const { lang } = useLang();
  const { byId } = useCatalogue();
  const [rider, setRider] = useState('accident-benefit-rider');
  const [sa, setSa] = useState(500000);
  const [occ, setOcc] = useState('standard');
  const prem = riderPremium(rider, Number(sa), rider === 'accident-benefit-rider' ? occ : 'standard');
  const p = byId.get(rider);
  return (
    <section className="panel p-6 sm:p-8" aria-labelledby="rider-title">
      <h2 id="rider-title" className="h-card">{tx(L.riderTitle, lang)}</h2>
      <p className="mt-3 max-w-prose text-slate">{tx(L.riderBody, lang)}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="rider" className="field-label">{tx(L.rider, lang)}</label>
          <select id="rider" className="field" value={rider} onChange={(e) => setRider(e.target.value)}>
            <option value="accident-benefit-rider">{byId.get('accident-benefit-rider')?.name}</option>
            <option value="accidental-death-disability-benefit-rider">{byId.get('accidental-death-disability-benefit-rider')?.name}</option>
          </select>
        </div>
        <NumberField id="rider-sa" label={tx(L.riderSa, lang)} value={sa} onChange={setSa} step={10000} />
        {rider === 'accident-benefit-rider' && (
          <div>
            <label htmlFor="occ" className="field-label">{tx(L.occ, lang)}</label>
            <select id="occ" className="field" value={occ} onChange={(e) => setOcc(e.target.value)}>
              <option value="standard">{tx(L.occStd, lang)}</option>
              <option value="hazardous">{tx(L.occHaz, lang)}</option>
            </select>
          </div>
        )}
      </div>
      <p className="mt-6" aria-live="polite">
        <span className="font-display text-3xl text-midnight">{prem !== null ? inr(prem) : '–'}</span>{' '}
        <span className="text-slate">{tx(L.perYear, lang)}</span>
      </p>
      {p && <p className="mt-3 text-[14px] text-slate">{tx(L.source, lang)} <Link to={`/policies/${p.id}`} className="link">{p.riderPremium}</Link></p>}
    </section>
  );
}

function BenefitTool() {
  const { lang } = useLang();
  const { byId } = useCatalogue();
  const ids = Object.keys(BENEFIT_RULES);
  const [plan, setPlan] = useState(ids[0]);
  const [bsa, setBsa] = useState(500000);
  const rule = BENEFIT_RULES[plan];
  const termOpts = rule.terms.options || Array.from({ length: rule.terms.max - rule.terms.min + 1 }, (_, i) => rule.terms.min + i);
  const [term, setTerm] = useState(termOpts.at(-1));
  const t = termOpts.includes(Number(term)) ? Number(term) : termOpts.at(-1);
  const r = guaranteedBenefits(plan, Number(bsa), t);
  const p = byId.get(plan);
  return (
    <section className="panel p-6 sm:p-8" aria-labelledby="ben-title">
      <h2 id="ben-title" className="h-card">{tx(L.benTitle, lang)}</h2>
      <p className="mt-3 max-w-prose text-slate">{tx(L.benBody, lang)}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="ben-plan" className="field-label">{tx(L.plan, lang)}</label>
          <select id="ben-plan" className="field" value={plan} onChange={(e) => setPlan(e.target.value)}>
            {ids.map((id) => <option key={id} value={id}>{byId.get(id)?.name || id}</option>)}
          </select>
        </div>
        <NumberField id="ben-bsa" label={tx(L.bsa, lang)} value={bsa} onChange={setBsa} step={10000} hint={tx(L.minBsa, lang, { n: inr(rule.minBsa) })} />
        <div>
          <label htmlFor="ben-term" className="field-label">{tx(L.term, lang)}</label>
          <select id="ben-term" className="field" value={t} onChange={(e) => setTerm(Number(e.target.value))}>
            {termOpts.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>

      {r && (
        <div className="mt-8 grid gap-4 lg:grid-cols-3" aria-live="polite">
          <div className="rounded-panel border border-emerald-200 bg-emerald-50/60 p-5">
            <h3 className="font-semibold text-emerald-900">{tx(L.colG, lang)}</h3>
            <dl className="mt-3 grid gap-2 text-[15px]">
              {r.yearly.map(([y, v]) => <div key={y} className="flex justify-between gap-4"><dt>{tx(L.survAt, lang, { y })}</dt><dd className="whitespace-nowrap font-semibold">{inr(v)}</dd></div>)}
              {r.gaPerYear > 0 && <div className="flex justify-between gap-4"><dt>{tx(L.gaYear, lang)}</dt><dd className="whitespace-nowrap font-semibold">{inr(r.gaPerYear)}</dd></div>}
              {r.gaTotal > 0 && <div className="flex justify-between gap-4"><dt>{tx(L.gaTotal, lang)}</dt><dd className="whitespace-nowrap font-semibold">{inr(r.gaTotal)}</dd></div>}
              <div className="flex justify-between gap-4"><dt>{tx(L.matG, lang)}</dt><dd className="whitespace-nowrap font-semibold">{inr(r.maturityGuaranteed)}</dd></div>
              <div className="flex justify-between gap-4 border-t border-emerald-200 pt-2"><dt className="font-semibold">{tx(L.totG, lang)}</dt><dd className="whitespace-nowrap font-display text-xl">{inr(r.totalGuaranteed)}</dd></div>
            </dl>
          </div>
          <div className="rounded-panel border border-amber-200 bg-amber-50/60 p-5">
            <h3 className="font-semibold text-amber-900">{tx(L.colN, lang)}</h3>
            <p className="mt-3 text-[15px]">{r.nonGuaranteed === 'bonus' ? tx(L.bonus, lang) : tx(L.noBonus, lang)}</p>
          </div>
          <div className="rounded-panel border border-midnight/10 bg-mist p-5">
            <h3 className="font-semibold text-midnight">{tx(L.colM, lang)}</h3>
            <p className="mt-3 text-[15px]">{tx(L.noMarket, lang)}</p>
          </div>
        </div>
      )}
      <details className="mt-6">
        <summary className="font-semibold text-midnight">{tx(L.assume, lang)}</summary>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] text-slate">{L.benAssume[lang].map((a) => <li key={a}>{a}</li>)}</ul>
      </details>
      {p && (
        <p className="mt-3 text-[14px] text-slate">
          {tx(L.source, lang)} <Link to={`/policies/${p.id}`} className="link">{p.name}</Link>, {p.benefits?.guaranteed}
        </p>
      )}
    </section>
  );
}

function RetirementTool() {
  const { lang } = useLang();
  const [v, setV] = useState({ monthlyExpense: 30000, yearsToRetire: 20, yearsInRetirement: 25, inflation: 6, returnBefore: 7, returnAfter: 6, existingSavings: 0 });
  const set = (k) => (val) => setV((s) => ({ ...s, [k]: val }));
  const valid = Object.values(v).every((x) => x !== '' && Number.isFinite(Number(x)) && Number(x) >= 0);
  const out = useMemo(() => (valid ? retirementNeed(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Number(x)]))) : null), [v, valid]);
  return (
    <section className="panel p-6 sm:p-8" aria-labelledby="ret-title">
      <h2 id="ret-title" className="h-card">{tx(L.retTitle, lang)}</h2>
      <p className="mt-3 max-w-prose text-slate">{tx(L.retBody, lang)}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Object.keys(L.r).map((k) => (
          <NumberField key={k} id={`ret-${k}`} label={tx(L.r[k], lang)} value={v[k]} onChange={set(k)} step={['inflation', 'returnBefore', 'returnAfter'].includes(k) ? 0.5 : k.startsWith('years') ? 1 : 1000} max={k.startsWith('years') ? 60 : undefined} />
        ))}
      </div>
      {out && (
        <dl className="mt-8 grid gap-px overflow-hidden rounded-panel border border-midnight/10 bg-midnight/10 sm:grid-cols-2 lg:grid-cols-5" aria-live="polite">
          {Object.keys(L.out).map((k) => (
            <div key={k} className={`p-5 ${k === 'monthlySaving' ? 'bg-royal text-ivory' : 'bg-white'}`}>
              <dt className={`text-[14px] ${k === 'monthlySaving' ? 'text-ivory/75' : 'text-slate'}`}>{tx(L.out[k], lang)}</dt>
              <dd className="mt-2 font-display text-2xl">{inr(out[k])}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="mt-6 max-w-prose text-[15px] text-slate">{tx(L.retNote, lang)}</p>
      <Link to="/policies?category=pension" className="btn-ghost btn-sm mt-4">{tx(L.seePension, lang)}</Link>
    </section>
  );
}

export default function Tools() {
  const { t, lang } = useLang();
  useSeo({ title: 'Planning tools', description: 'See guaranteed and non-guaranteed benefits side by side, documented rider rates and a retirement savings explorer with every assumption shown.', path: '/tools' });
  return (
    <>
      <PageHeader title={t('tools.title')} lead={t('tools.body')} />
      <div className="wrap grid gap-8 py-12">
        <section className="panel grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_1.2fr]" aria-labelledby="prem-title">
          <div>
            <h2 id="prem-title" className="h-card">{tx(L.premTitle, lang)}</h2>
            <p className="mt-3 text-slate">{tx(L.premBody, lang)}</p>
          </div>
          <EnquiryForm compact />
        </section>
        <BenefitTool />
        <RetirementTool />
        <RiderTool />
        <Disclaimer />
      </div>
    </>
  );
}
