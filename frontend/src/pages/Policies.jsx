import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Disclaimer from '../components/Disclaimer.jsx';
import Icon from '../components/Icon.jsx';
import PageHeader from '../components/PageHeader.jsx';
import PolicyCard from '../components/PolicyCard.jsx';
import { CATEGORIES, GOALS, STATUSES, SUBCATEGORIES, label } from '../data/taxonomy.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { inCategory, isCurrent, searchProducts, useCatalogue } from '../lib/catalogue.jsx';
import { useSeo } from '../lib/seo.js';

const PAGE = 24;

// Pure filter, exported for tests.
export function filterProducts(products, { q = '', category = '', sub = '', status = '', goal = '' }) {
  let list = searchProducts(products, q);
  const wantsWithdrawn = status === 'withdrawn' || category === 'withdrawn';
  if (!wantsWithdrawn && !q) list = list.filter(isCurrent);
  if (category) list = list.filter((p) => inCategory(p, category));
  if (sub) list = list.filter((p) => p.subcategory === sub);
  if (status) list = list.filter((p) => p.status === status);
  if (goal) {
    const g = GOALS.find((x) => x.id === goal);
    if (g) list = goal === 'existing' ? list.filter((p) => p.status === 'withdrawn') : list.filter((p) => isCurrent(p) && g.filter(p) && (category === 'group' || p.category !== 'group'));
  }
  // Current, verified products first; withdrawn last.
  const rank = { active: 0, verification: 1, unavailable: 2, discontinued: 3, withdrawn: 4 };
  return [...list].sort((a, b) => (rank[a.status] ?? 5) - (rank[b.status] ?? 5));
}

export default function Policies() {
  const { t, lang } = useLang();
  const { products } = useCatalogue();
  const [params, setParams] = useSearchParams();
  const [shown, setShown] = useState(PAGE);
  const f = { q: params.get('q') || '', category: params.get('category') || '', sub: params.get('sub') || '', status: params.get('status') || '', goal: params.get('goal') || '' };
  useSeo({ title: 'All LIC policies', description: 'Search every current LIC plan by name, plan number or UIN. Filter by category, status and goal, with withdrawn plans kept separate.', path: '/policies' });

  const list = useMemo(() => filterProducts(products, f), [products, f.q, f.category, f.sub, f.status, f.goal]); // eslint-disable-line react-hooks/exhaustive-deps
  const subs = useMemo(() => {
    const pool = f.category ? products.filter((p) => inCategory(p, f.category)) : products.filter(isCurrent);
    return [...new Set(pool.map((p) => p.subcategory))].filter((s) => SUBCATEGORIES[s]);
  }, [products, f.category]);

  const update = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    if (k === 'category') next.delete('sub');
    setParams(next, { replace: true });
    setShown(PAGE);
  };
  const anyFilter = Object.values(f).some(Boolean);
  const showWithdrawnNote = f.status === 'withdrawn' || f.category === 'withdrawn' || list.some((p) => p.status === 'withdrawn');

  return (
    <>
      <PageHeader title={t('cat.title')} lead={t('cat.body')} />
      <div className="wrap py-10">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="panel grid gap-4 p-5 sm:p-6 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div>
            <label htmlFor="q" className="field-label">{t('cat.search')}</label>
            <div className="relative">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate" />
              <input id="q" type="search" className="field pl-10" value={f.q} onChange={(e) => update('q', e.target.value)} placeholder="Jeevan Anand, 715, 512N279…" />
            </div>
          </div>
          <Select id="category" label={t('cat.category')} value={f.category} onChange={(v) => update('category', v)} all={t('cat.allCurrent')}
            options={CATEGORIES.map((c) => [c.id, label(c, lang)])} />
          <Select id="sub" label={t('cat.subcategory')} value={f.sub} onChange={(v) => update('sub', v)} all={t('cat.all')}
            options={subs.map((s) => [s, label(SUBCATEGORIES[s], lang)])} />
          <Select id="status" label={t('cat.status')} value={f.status} onChange={(v) => update('status', v)} all={t('cat.all')}
            options={Object.entries(STATUSES).filter(([k]) => products.some((p) => p.status === k)).map(([k, s]) => [k, label(s, lang)])} />
          <Select id="goal" label={t('cat.goal')} value={f.goal} onChange={(v) => update('goal', v)} all={t('cat.all')}
            options={GOALS.map((g) => [g.id, label(g, lang)])} />
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[15px] text-slate" role="status" aria-live="polite">
            {list.length === 1 ? t('cat.result1') : t('cat.results', { n: list.length })}
          </p>
          {anyFilter && <button type="button" className="link text-[15px]" onClick={() => { setParams({}, { replace: true }); setShown(PAGE); }}>{t('cat.clear')}</button>}
        </div>

        {f.category === 'health' && <p className="mt-4 rounded-lg bg-mist px-4 py-3 text-[15px]">{t('cat.healthNote')}</p>}
        {showWithdrawnNote && <p className="mt-4 rounded-lg bg-mist px-4 py-3 text-[15px]">{t('cat.withdrawnNote')}</p>}
        {f.category === 'group' && <p className="mt-4 rounded-lg bg-mist px-4 py-3 text-[15px]">{t('detail.groupNote')}</p>}
        {f.category === 'rider' && <p className="mt-4 rounded-lg bg-mist px-4 py-3 text-[15px]">{t('detail.riderNote')}</p>}

        {list.length === 0 ? (
          <div className="panel mt-8 p-10 text-center">
            <p className="text-lg">{t('cat.empty')}</p>
            <button type="button" className="btn-primary btn-sm mt-5" onClick={() => setParams({}, { replace: true })}>{t('cat.clear')}</button>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {list.slice(0, shown).map((p) => <PolicyCard key={p.id} p={p} />)}
            </div>
            {shown < list.length && (
              <div className="mt-8 text-center">
                <button type="button" className="btn-ghost" onClick={() => setShown((s) => s + PAGE)}>{t('cat.showMore')} ({list.length - shown})</button>
              </div>
            )}
          </>
        )}
        <Disclaimer className="mt-12" />
      </div>
    </>
  );
}

function Select({ id, label: text, value, onChange, options, all }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">{text}</label>
      <select id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}
