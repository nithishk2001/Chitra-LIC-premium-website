import { Link } from 'react-router-dom';
import Disclaimer from '../components/Disclaimer.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { CATEGORIES, SUBCATEGORIES, label } from '../data/taxonomy.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { inCategory, isCurrent, useCatalogue } from '../lib/catalogue.jsx';
import { useSeo } from '../lib/seo.js';

export default function Categories() {
  const { t, lang } = useLang();
  const { products } = useCatalogue();
  useSeo({ title: 'LIC policy categories', description: 'LIC plans grouped by category: individual life, pension, ULIP, health riders, micro insurance, riders, group schemes, GIFT City and withdrawn plans.', path: '/categories' });
  return (
    <>
      <PageHeader title={t('nav.categories')} lead={t('home.cats.body')} />
      <div className="wrap grid gap-6 py-12">
        {CATEGORIES.map((c) => {
          const items = products.filter((p) => inCategory(p, c.id) && (c.id === 'withdrawn' || isCurrent(p)));
          const subs = [...new Set(items.map((p) => p.subcategory))];
          return (
            <section key={c.id} id={c.id} className="panel grid gap-6 p-6 sm:p-8 md:grid-cols-[1fr_1.4fr]" aria-labelledby={`c-${c.id}`}>
              <div>
                <h2 id={`c-${c.id}`} className="h-card">{label(c, lang)}</h2>
                <p className="mt-2 text-slate">{label(c.blurb, lang)}</p>
                <Link to={c.id === 'withdrawn' ? '/policies?status=withdrawn' : `/policies?category=${c.id}`} className="btn-primary btn-sm mt-5">
                  {t('cat.results', { n: items.length })}
                </Link>
              </div>
              {c.id === 'withdrawn' ? (
                <p className="text-[15px] text-slate">{t('cat.withdrawnNote')}</p>
              ) : (
                <ul className="grid content-start gap-x-6 gap-y-1.5 text-[15px] sm:grid-cols-2">
                  {(c.id === 'health' ? items : items.slice(0, 12)).map((p) => (
                    <li key={p.id}><Link to={`/policies/${p.id}`} className="hover:text-royal hover:underline">{p.name}</Link></li>
                  ))}
                  {c.id !== 'health' && items.length > 12 && (
                    <li><Link to={`/policies?category=${c.id}`} className="link">{t('cat.showMore')}</Link></li>
                  )}
                </ul>
              )}
              {subs.length > 1 && c.id !== 'withdrawn' && (
                <p className="text-[14px] text-slate md:col-span-2">{subs.map((s) => label(SUBCATEGORIES[s], lang)).filter(Boolean).join(', ')}</p>
              )}
            </section>
          );
        })}
        <Disclaimer />
      </div>
    </>
  );
}
