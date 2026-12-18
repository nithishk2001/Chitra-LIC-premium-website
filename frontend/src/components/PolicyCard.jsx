import { Link } from 'react-router-dom';
import { CATEGORIES, SUBCATEGORIES, label } from '../data/taxonomy.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { useCompare } from '../lib/compare.jsx';
import { useToast } from '../lib/toast.jsx';
import StatusBadge from './StatusBadge.jsx';

export function planMeta(p) {
  return [p.planNo && `Plan ${p.planNo}`, p.uin && `UIN ${p.uin}`].filter(Boolean).join(', ');
}

export default function PolicyCard({ p, compact = false }) {
  const { t, lang } = useLang();
  const cmp = useCompare();
  const toast = useToast();
  const sub = SUBCATEGORIES[p.subcategory];
  const cat = CATEGORIES.find((c) => c.id === p.category);
  const comparable = p.category !== 'withdrawn';
  const inCmp = cmp.has(p.id);

  const onCompare = () => {
    if (inCmp) return cmp.remove(p.id);
    if (cmp.full) return toast.show(t('cmp.full'), 'warn');
    cmp.add(p.id);
    toast.show(`${p.name}: ${t('cta.comparing').toLowerCase()}`, 'success', 2500);
  };

  return (
    <article className="panel relative flex h-full flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate">
        <span>{label(sub, lang) || label(cat, lang)}</span>
        {p.marketLinked && <span className="badge-risk">{t('cat.marketRisk')}</span>}
        <span className="ml-auto"><StatusBadge status={p.status} /></span>
      </div>
      <h3 className="h-card mt-3">
        <Link to={`/policies/${p.id}`} className="after:absolute after:inset-0 hover:text-royal focus-visible:outline-none">
          {p.name}
        </Link>
      </h3>
      <p className="mt-1 text-[13px] text-slate">{planMeta(p)}</p>
      {!compact && <p className="mt-3 line-clamp-3 text-[15px] text-charcoal/85">{lang === 'ta' && p.summaryTa ? p.summaryTa : p.summary}</p>}
      <div className="relative z-10 mt-auto flex flex-wrap gap-2 pt-5">
        <Link to={`/policies/${p.id}`} className="btn-primary btn-sm">{t('cta.details')}</Link>
        {comparable && (
          <button type="button" onClick={onCompare} aria-pressed={inCmp} className="btn-ghost btn-sm">
            {inCmp ? t('cta.comparing') : t('cta.compare')}
          </button>
        )}
      </div>
    </article>
  );
}
