import { Link, useParams } from 'react-router-dom';
import Disclaimer from '../components/Disclaimer.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import Icon from '../components/Icon.jsx';
import PolicyCard from '../components/PolicyCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { CATEGORIES, GOALS, SUBCATEGORIES, label } from '../data/taxonomy.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { isCurrent, useCatalogue } from '../lib/catalogue.jsx';
import { useCompare } from '../lib/compare.jsx';
import { useSeo } from '../lib/seo.js';
import { useToast } from '../lib/toast.jsx';
import { waLink } from '../lib/whatsapp.js';
import NotFound from './NotFound.jsx';

export const ELIGIBILITY_FIELDS = ['minEntryAge', 'maxEntryAge', 'maturityAge', 'minSumAssured', 'maxSumAssured', 'policyTerm', 'premiumPaymentTerm', 'premiumFrequency'];
const CONFIRM = 'Please confirm with LIC.';

function Value({ v }) {
  const { t } = useLang();
  if (!v || v === CONFIRM) return <span className="unverified">{t('common.confirm')}</span>;
  return <span>{v}</span>;
}

function Row({ k, v }) {
  return (
    <div className="dl-row">
      <dt>{k}</dt>
      <dd><Value v={v} /></dd>
    </div>
  );
}

function fmtDate(iso, lang) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function PolicyDetail() {
  const { id } = useParams();
  const { t, lang } = useLang();
  const { byId, products } = useCatalogue();
  const cmp = useCompare();
  const toast = useToast();
  const p = byId.get(id);

  useSeo({
    title: p ? `${p.name}${p.planNo ? ` (Plan ${p.planNo})` : ''}` : 'Plan not found',
    description: p ? `${p.summary} UIN ${p.uin}. Details from LIC's official documents.` : undefined,
    path: `/policies/${id}`,
    jsonLd: p
      ? { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.summary, category: 'Life insurance', identifier: p.uin, brand: { '@type': 'Organization', name: 'Life Insurance Corporation of India' } }
      : undefined,
  });

  if (!p) return <NotFound message={t('detail.notFound')} />;

  const cat = CATEGORIES.find((c) => c.id === p.category);
  const sub = SUBCATEGORIES[p.subcategory];
  const riders = (p.riders || []).map((rid) => byId.get(rid)).filter(Boolean);
  const related = products.filter((x) => x.id !== p.id && isCurrent(x) && x.subcategory === p.subcategory && p.category !== 'withdrawn').slice(0, 3);
  const withdrawn = p.status === 'withdrawn';
  const notice =
    (withdrawn && t('detail.withdrawnNote')) ||
    (p.category === 'group' && t('detail.groupNote')) ||
    (p.category === 'rider' && t('detail.riderNote')) ||
    (p.category === 'gift-city' && t('detail.giftNote'));
  const docs = [
    ['brochureUrl', 'cta.brochure'],
    ['policyDocUrl', 'cta.policyDoc'],
    ['cisUrl', 'cta.cis'],
    ['productUrl', 'cta.licPage'],
  ].filter(([k]) => p.sources?.[k]);

  const onCompare = () => {
    if (cmp.has(p.id)) return cmp.remove(p.id);
    if (cmp.full) return toast.show(t('cmp.full'), 'warn');
    cmp.add(p.id);
  };

  return (
    <article>
      <header className="bg-royal text-ivory">
        <div className="wrap py-10 sm:py-14">
          <Link to="/policies" className="inline-flex items-center gap-2 text-[15px] text-ivory/75 hover:text-white">
            <Icon name="arrowLeft" className="h-4 w-4" /> {t('detail.back')}
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-[14px] text-ivory/75">
            <span>{label(cat, lang)}</span>
            {sub && <span>/ {label(sub, lang)}</span>}
          </div>
          <h1 className="h-display mt-2 max-w-[22ch] text-ivory">{p.name}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <StatusBadge status={p.status} />
            {p.marketLinked && <span className="badge-risk">{t('cat.marketRisk')}</span>}
          </div>
          <dl className="mt-6 grid max-w-3xl grid-cols-2 gap-x-8 gap-y-3 text-[15px] sm:grid-cols-4">
            {[['detail.planNo', p.planNo], ['detail.uin', p.uin], ['detail.version', p.version], ['detail.effective', /^\d{4}-\d{2}-\d{2}$/.test(p.effectiveDate || '') ? fmtDate(p.effectiveDate, lang) : p.effectiveDate]].map(([k, v]) => (
              <div key={k}>
                <dt className="text-ivory/60">{t(k)}</dt>
                <dd className="font-semibold">{v && v !== CONFIRM ? v : <span className="font-normal text-gold-soft">{t('common.confirm')}</span>}</dd>
              </div>
            ))}
          </dl>
          {!withdrawn && (
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={waLink('policy', lang, { name: p.name })} target="_blank" rel="noopener noreferrer" className="btn-gold">
                <Icon name="whatsapp" filled /> {t('cta.askPolicy')}
              </a>
              <button type="button" className="btn-ghost-light" aria-pressed={cmp.has(p.id)} onClick={onCompare}>
                {cmp.has(p.id) ? t('cta.comparing') : t('cta.compare')}
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="wrap grid gap-12 py-12 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-12">
          {notice && (
            <p className="flex gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-[15px] text-charcoal" role="note">
              <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" /> <span>{notice}</span>
            </p>
          )}
          {p.statusNote && p.status !== 'active' && <p className="rounded-lg bg-mist px-4 py-3 text-[15px]">{p.statusNote}</p>}
          {p.marketLinked && (
            <p className="flex gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[15px] text-charcoal" role="note">
              <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0 text-red-700" /> <span>{t('detail.marketRisk')}</span>
            </p>
          )}

          <section>
            <p className="lead">{lang === 'ta' && p.summaryTa ? p.summaryTa : p.summary}</p>
            {lang === 'ta' && <p className="mt-3 text-[14px] text-slate">{t('detail.taNote')}</p>}
            <dl className="mt-6">
              <Row k={t('detail.type')} v={p.productType} />
              {p.channel && <Row k={t('detail.channel')} v={p.channel} />}
              <div className="dl-row">
                <dt>{t('f.purpose')}</dt>
                <dd>{p.goals.map((g) => label(GOALS.find((x) => x.id === g), lang)).filter(Boolean).join(', ')}</dd>
              </div>
            </dl>
          </section>

          {p.audience?.length > 0 && (
            <section aria-labelledby="who">
              <h2 id="who" className="h-card">{t('detail.who')}</h2>
              <ul className="mt-4 grid gap-2">{p.audience.map((a) => <li key={a} className="flex gap-3"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-gold-deep" />{a}</li>)}</ul>
            </section>
          )}

          {p.keyFeatures?.length > 0 && (
            <section aria-labelledby="features">
              <h2 id="features" className="h-card">{t('detail.features')}</h2>
              <ul className="mt-4 grid gap-2">{p.keyFeatures.map((a) => <li key={a} className="flex gap-3"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />{a}</li>)}</ul>
            </section>
          )}

          {p.eligibility && (
            <section aria-labelledby="elig">
              <h2 id="elig" className="h-card">{t('detail.eligibility')}</h2>
              <dl className="mt-4">{ELIGIBILITY_FIELDS.map((k) => <Row key={k} k={t(`f.${k}`)} v={p.eligibility[k]} />)}</dl>
            </section>
          )}

          {p.benefits && (
            <section aria-labelledby="benefits">
              <h2 id="benefits" className="h-card">{t('detail.benefits')}</h2>
              <dl className="mt-4">
                <Row k={t('f.death')} v={p.benefits.death} />
                <Row k={t('f.maturity')} v={p.benefits.maturity} />
                <Row k={t('f.survival')} v={p.benefits.survival} />
              </dl>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-panel border border-emerald-200 bg-emerald-50/60 p-5">
                  <h3 className="font-semibold text-emerald-900">{t('detail.guaranteed')}</h3>
                  <p className="mt-2 text-[15px]"><Value v={p.benefits.guaranteed} /></p>
                </div>
                <div className="rounded-panel border border-amber-200 bg-amber-50/60 p-5">
                  <h3 className="font-semibold text-amber-900">{t('detail.nonGuaranteed')}</h3>
                  <p className="mt-2 text-[15px]"><Value v={p.benefits.nonGuaranteed} /></p>
                </div>
              </div>
            </section>
          )}

          {!withdrawn && (
            <section aria-labelledby="conditions">
              <h2 id="conditions" className="h-card">{t('detail.conditions')}</h2>
              <dl className="mt-4">
                <Row k={t('detail.loan')} v={p.loan} />
                <Row k={t('detail.surrender')} v={p.surrender} />
                {p.gracePeriod && <Row k={t('detail.grace')} v={p.gracePeriod} />}
                {p.riskCommencement && <Row k={t('detail.risk')} v={p.riskCommencement} />}
                {p.riderPremium && <Row k={t('detail.riderPremium')} v={p.riderPremium} />}
              </dl>
              {p.exclusions?.length > 0 && (
                <>
                  <h3 className="mt-6 font-semibold text-midnight">{t('detail.exclusions')}</h3>
                  <ul className="mt-2 grid gap-2 text-[15px]">{p.exclusions.map((x) => <li key={x}>{x}</li>)}</ul>
                </>
              )}
            </section>
          )}

          {riders.length > 0 && (
            <section aria-labelledby="riders">
              <h2 id="riders" className="h-card">{t('detail.riders')}</h2>
              <ul className="mt-4 grid gap-2">
                {riders.map((r) => (
                  <li key={r.id}><Link to={`/policies/${r.id}`} className="link">{r.name}</Link> <span className="text-[14px] text-slate">UIN {r.uin}</span></li>
                ))}
              </ul>
              {p.ridersNote && <p className="mt-3 text-[14px] text-slate">{p.ridersNote}</p>}
            </section>
          )}

          <section aria-labelledby="sources">
            <h2 id="sources" className="h-card">{t('detail.sources')}</h2>
            <ul className="mt-4 grid gap-2">
              {docs.map(([k, key]) => (
                <li key={k}>
                  <a href={p.sources[k]} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-2">
                    <Icon name={k === 'productUrl' ? 'external' : 'doc'} className="h-4 w-4" /> {t(key)}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] text-slate">{t('detail.verified', { d: fmtDate(p.lastVerified, lang) })}</p>
          </section>

          <Disclaimer />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="panel p-6">
            <h2 className="h-card">{withdrawn ? t('cta.callback') : t('cta.askPolicy')}</h2>
            <div className="mt-5">
              <EnquiryForm compact policyId={p.id} policyName={p.name} defaultCategory={withdrawn ? 'existing' : ['individual', 'pension', 'ulip', 'micro', 'rider', 'group'].includes(p.category) ? p.category : ''} />
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="section bg-white" aria-labelledby="related">
          <div className="wrap">
            <h2 id="related" className="h-section">{t('detail.related')}</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <PolicyCard key={r.id} p={r} />)}</div>
          </div>
        </section>
      )}
    </article>
  );
}
