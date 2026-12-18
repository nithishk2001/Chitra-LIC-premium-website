import { Link } from 'react-router-dom';
import Disclaimer from '../components/Disclaimer.jsx';
import Icon from '../components/Icon.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { CATEGORIES, GOALS, SUBCATEGORIES, label } from '../data/taxonomy.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { isCurrent, useCatalogue } from '../lib/catalogue.jsx';
import { MAX_COMPARE, useCompare } from '../lib/compare.jsx';
import { useSeo } from '../lib/seo.js';
import { waLink } from '../lib/whatsapp.js';

const CONFIRM = 'Please confirm with LIC.';

export default function Compare() {
  const { t, lang } = useLang();
  const { products, byId } = useCatalogue();
  const { ids, add, remove, clear } = useCompare();
  useSeo({ title: 'Compare LIC policies', description: 'Compare up to four LIC plans side by side: eligibility, terms, benefits, loans and surrender, as stated in LIC’s official documents.', path: '/compare' });
  const chosen = ids.map((id) => byId.get(id)).filter(Boolean);
  const options = products.filter((p) => isCurrent(p) && !ids.includes(p.id)).sort((a, b) => a.name.localeCompare(b.name));

  const cell = (v) => (v && v !== CONFIRM ? v : <span className="unverified">{t('cmp.missing')}</span>);
  const rows = [
    [t('f.category'), (p) => [label(CATEGORIES.find((c) => c.id === p.category), lang), label(SUBCATEGORIES[p.subcategory], lang)].filter(Boolean).join(' / ')],
    [t('f.status'), (p) => <StatusBadge status={p.status} />],
    [t('detail.planNo'), (p) => cell(p.planNo)],
    [t('detail.uin'), (p) => cell(p.uin)],
    [t('detail.type'), (p) => cell(p.productType)],
    [t('f.purpose'), (p) => p.goals.map((g) => label(GOALS.find((x) => x.id === g), lang)).join(', ')],
    ...['minEntryAge', 'maxEntryAge', 'maturityAge', 'policyTerm', 'premiumPaymentTerm', 'premiumFrequency', 'minSumAssured', 'maxSumAssured'].map((k) => [t(`f.${k}`), (p) => cell(p.eligibility?.[k])]),
    [t('f.death'), (p) => cell(p.benefits?.death)],
    [t('f.maturity'), (p) => cell(p.benefits?.maturity)],
    [t('f.survival'), (p) => cell(p.benefits?.survival)],
    [t('detail.guaranteed'), (p) => cell(p.benefits?.guaranteed)],
    [t('detail.nonGuaranteed'), (p) => cell(p.benefits?.nonGuaranteed)],
    [t('cat.marketRisk'), (p) => (p.marketLinked ? (lang === 'ta' ? 'ஆம்' : 'Yes') : lang === 'ta' ? 'இல்லை' : 'No')],
    [t('detail.loan'), (p) => cell(p.loan)],
    [t('detail.surrender'), (p) => cell(p.surrender)],
    [t('detail.riders'), (p) => (p.riders?.length ? p.riders.map((r) => byId.get(r)?.name || r).join(', ') : cell(''))],
  ];

  return (
    <>
      <PageHeader title={t('cmp.title')} lead={t('cmp.body')} />
      <div className="wrap py-10">
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-full max-w-md">
            <label htmlFor="cmp-add" className="field-label">{t('cmp.add')}</label>
            <select id="cmp-add" className="field" value="" disabled={ids.length >= MAX_COMPARE} onChange={(e) => e.target.value && add(e.target.value)}>
              <option value="">{ids.length >= MAX_COMPARE ? t('cmp.full') : t('cmp.select')}</option>
              {options.map((p) => <option key={p.id} value={p.id}>{p.name}{p.planNo ? ` (${p.planNo})` : ''}</option>)}
            </select>
          </div>
          {chosen.length > 0 && <button type="button" className="btn-ghost btn-sm" onClick={clear}>{t('cmp.clear')}</button>}
        </div>

        {chosen.length === 0 ? (
          <div className="panel mt-8 p-10 text-center">
            <p className="text-lg">{t('cmp.empty')}</p>
            <Link to="/policies" className="btn-primary btn-sm mt-5">{t('cta.explore')}</Link>
          </div>
        ) : (
          <>
            <div className="mt-8 overflow-x-auto rounded-panel border border-midnight/10 bg-white shadow-lift">
              <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
                <caption className="sr-only">{t('cmp.title')}</caption>
                <thead>
                  <tr className="bg-royal text-ivory">
                    <th scope="col" className="sticky left-0 z-10 w-48 bg-royal p-4 align-bottom font-semibold">{t('cat.plan')}</th>
                    {chosen.map((p) => (
                      <th key={p.id} scope="col" className="min-w-[220px] p-4 align-top">
                        <Link to={`/policies/${p.id}`} className="font-display text-lg font-normal text-ivory hover:text-gold-soft">{p.name}</Link>
                        <button type="button" onClick={() => remove(p.id)} className="mt-2 flex items-center gap-1 text-[13px] font-normal text-ivory/70 hover:text-white">
                          <Icon name="close" className="h-4 w-4" /> {t('cmp.remove', { name: '' }).trim()}
                          <span className="sr-only">{p.name}</span>
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(([name, fn]) => (
                    <tr key={name} className="border-t border-midnight/10 align-top even:bg-ivory/60">
                      <th scope="row" className="sticky left-0 z-10 bg-inherit p-4 font-semibold text-midnight" style={{ background: 'inherit' }}>{name}</th>
                      {chosen.map((p) => <td key={p.id} className="p-4">{fn(p)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <a href={waLink('compare', lang, { names: chosen.map((p) => p.name).join(', ') })} target="_blank" rel="noopener noreferrer" className="btn-primary mt-8">
              <Icon name="whatsapp" filled /> {t('cta.compareThese')}
            </a>
          </>
        )}
        <Disclaimer className="mt-12" />
      </div>
    </>
  );
}
