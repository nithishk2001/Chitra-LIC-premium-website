import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Accordion from '../components/Accordion.jsx';
import Disclaimer from '../components/Disclaimer.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import Icon from '../components/Icon.jsx';
import Kolam from '../components/Kolam.jsx';
import PolicyCard from '../components/PolicyCard.jsx';
import { ADVISOR } from '../config/site.js';
import { FAQS } from '../data/faq.js';
import { CATEGORIES, GOALS, label } from '../data/taxonomy.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { inCategory, isCurrent, useCatalogue } from '../lib/catalogue.jsx';
import { useSeo } from '../lib/seo.js';
import { telLink, waLink } from '../lib/whatsapp.js';

const FEATURED = ['new-tech-term', 'new-jeevan-anand', 'amritbaal', 'jeevan-umang', 'new-jeevan-shanti', 'bima-lakshmi'];
const GOAL_ICON = { protect: 'shield', save: 'seed', child: 'child', retire: 'sun', health: 'heart', invest: 'chart', existing: 'help' };

function Hero() {
  const { t, lang } = useLang();
  return (
    <section className="relative overflow-hidden bg-midnight text-ivory">
      <div className="wrap grid items-center gap-12 py-14 md:grid-cols-[1.1fr_0.9fr] md:py-20 lg:py-24">
        <div>
          <h1 className={`h-display text-ivory ${lang === 'ta' ? 'max-w-[24ch]' : 'max-w-[16ch]'}`}>{t('hero.title')}</h1>
          <p className="lead mt-6 max-w-[46ch] text-ivory/80">{t('hero.body')}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/policies" className="btn-gold">{t('cta.explore')}</Link>
            <a href={waLink('general', lang)} target="_blank" rel="noopener noreferrer" className="btn-ghost-light">
              <Icon name="whatsapp" filled className="h-5 w-5" />
              {t('cta.talk')}
            </a>
          </div>
        </div>

        <figure className="relative mx-auto w-full max-w-[420px]">
          {/* The kolam is drawn once on load around the portrait; it holds still afterwards. */}
          <Kolam size={9} className="absolute -inset-[14%] h-[128%] w-[128%]" />
          <div className="relative mx-auto aspect-[4/5] w-[78%] overflow-hidden rounded-[999px_999px_1.25rem_1.25rem] border border-gold/60 bg-royal">
            <picture>
              <source srcSet={ADVISOR.photoWebp} type="image/webp" />
              <img src={ADVISOR.photo} alt={t('hero.photoAlt')} width="816" height="1085" className="h-full w-full object-cover object-top" fetchPriority="high" />
            </picture>
          </div>
          <figcaption className="relative mx-auto -mt-8 w-[88%] rounded-panel border border-gold/40 bg-royal/95 px-5 py-4 text-center shadow-lift backdrop-blur">
            <span className="block font-display text-2xl text-ivory">{lang === 'ta' ? ADVISOR.nameTa : ADVISOR.name}</span>
            <span className="mt-1 block text-[14px] text-gold-soft">{t('hero.plate.role')}</span>
            <span className="mt-0.5 block text-[13px] text-ivory/70">
              {t('hero.plate.code')} {ADVISOR.agentCode}, {lang === 'ta' ? 'திருச்சிராப்பள்ளி' : 'Tiruchirappalli'}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function Goals() {
  const { t, lang } = useLang();
  const { products } = useCatalogue();
  const [active, setActive] = useState('protect');
  const goal = GOALS.find((g) => g.id === active);
  const count = useMemo(() => products.filter((p) => (goal.id === 'existing' ? p.status === 'withdrawn' : isCurrent(p) && p.category !== 'group' && goal.filter(p))).length, [products, goal]);
  const to = goal.id === 'existing' ? '/policies?status=withdrawn' : `/policies?goal=${goal.id}`;
  return (
    <section className="section bg-white" aria-labelledby="goals-title">
      <div className="wrap">
        <h2 id="goals-title" className="h-section max-w-[24ch]">{t('home.goals.title')}</h2>
        <p className="lead mt-3 max-w-prose">{t('home.goals.body')}</p>
        <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-wrap content-start gap-2" role="group" aria-label={t('cat.goal')}>
            {GOALS.map((g) => (
              <button key={g.id} type="button" className="chip" aria-pressed={g.id === active} onClick={() => setActive(g.id)}>
                <Icon name={GOAL_ICON[g.id]} className="h-[18px] w-[18px]" />
                {label(g, lang)}
              </button>
            ))}
          </div>
          <div className="rounded-panel border-l-4 border-gold bg-ivory p-6 sm:p-8" aria-live="polite">
            <h3 className="h-card">{label(goal, lang)}</h3>
            <p className="mt-3 text-charcoal/90">{label(goal.explain, lang)}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link to={to} className="btn-primary btn-sm">{t('home.goals.see')}</Link>
              <span className="text-[14px] text-slate">{t('home.goals.count', { n: count })}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { t, lang } = useLang();
  const { products, byId } = useCatalogue();
  useSeo({
    description: 'Chitra M is an LIC insurance advisor in Tiruchirappalli. Explore current LIC policies with official plan numbers and UINs, compare plans and get guidance in Tamil or English.',
    path: '/',
  });
  const featured = FEATURED.map((id) => byId.get(id)).filter(Boolean);
  const cats = CATEGORIES.filter((c) => c.id !== 'withdrawn');

  return (
    <>
      <Hero />

      <section className="section" aria-labelledby="intro-title">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 id="intro-title" className="h-section">{t('home.intro.title')}</h2>
            <p className="lead mt-5">{t('home.intro.body')}</p>
            <Link to="/about" className="link mt-6 inline-block">{t('nav.about')}</Link>
          </div>
          <div>
            <h3 className="font-display text-2xl text-midnight">{t('home.why.title')}</h3>
            <ul className="mt-6 grid gap-6">
              {[1, 2, 3].map((n) => (
                <li key={n} className="border-l-2 border-gold pl-5">
                  <p className="font-semibold text-midnight">{t(`home.why.${n}.t`)}</p>
                  <p className="mt-1 text-slate">{t(`home.why.${n}.b`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Goals />

      <section className="section" aria-labelledby="cats-title">
        <div className="wrap">
          <h2 id="cats-title" className="h-section">{t('home.cats.title')}</h2>
          <p className="lead mt-3 max-w-prose">{t('home.cats.body')}</p>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-panel border border-midnight/10 bg-midnight/10 sm:grid-cols-2 lg:grid-cols-4">
            {cats.map((c) => {
              const n = products.filter((p) => inCategory(p, c.id) && isCurrent(p)).length;
              return (
                <li key={c.id} className="bg-white">
                  <Link to={`/policies?category=${c.id}`} className="group flex h-full flex-col p-6 hover:bg-ivory">
                    <span className="font-display text-[44px] leading-none text-gold-deep">{n}</span>
                    <span className="mt-3 font-semibold text-midnight group-hover:text-royal">{label(c, lang)}</span>
                    <span className="mt-1 text-[14px] text-slate">{label(c.blurb, lang)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-[14px] text-slate">
            <Link to="/policies?status=withdrawn" className="link">{label(CATEGORIES.find((c) => c.id === 'withdrawn'), lang)}</Link>: {label(CATEGORIES.find((c) => c.id === 'withdrawn').blurb, lang)}
          </p>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="featured-title">
        <div className="wrap">
          <h2 id="featured-title" className="h-section">{t('home.featured.title')}</h2>
          <p className="lead mt-3 max-w-prose">{t('home.featured.body')}</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => <PolicyCard key={p.id} p={p} />)}
          </div>
          <Link to="/policies" className="btn-ghost mt-8">{t('cta.explore')}</Link>
        </div>
      </section>

      <section className="section bg-royal text-ivory" aria-labelledby="cmp-title">
        <div className="wrap grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 id="cmp-title" className="h-section text-ivory">{t('home.compare.title')}</h2>
            <p className="lead mt-3 max-w-prose text-ivory/80">{t('home.compare.body')}</p>
          </div>
          <div className="md:text-right">
            <Link to="/compare" className="btn-gold">{t('home.compare.cta')}</Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="lang-title">
        <div className="wrap grid items-center gap-10 md:grid-cols-[auto_1fr]">
          <Kolam size={5} animate={false} className="hidden h-40 w-40 md:block" />
          <div>
            <h2 id="lang-title" lang="ta" className="font-tamil text-[26px] font-semibold leading-snug text-midnight sm:text-[30px]">
              உங்கள் சந்தேகங்களுக்கு தமிழிலும் ஆங்கிலத்திலும் விளக்கம் பெறலாம்.
            </h2>
            <p className="lead mt-4 max-w-prose">{t('home.lang.body')}</p>
          </div>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="faq-title">
        <div className="wrap max-w-4xl">
          <h2 id="faq-title" className="h-section">{t('home.faq.title')}</h2>
          <div className="mt-8">
            <Accordion items={FAQS.slice(0, 5).map((f) => ({ q: label(f.q, lang), a: label(f.a, lang) }))} />
          </div>
          <Link to="/faq" className="link mt-6 inline-block">{t('home.faq.all')}</Link>
        </div>
      </section>

      <section className="section" aria-labelledby="contact-title">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 id="contact-title" className="h-section">{t('home.contact.title')}</h2>
            <p className="lead mt-4">{t('home.contact.body')}</p>
            <div className="mt-8 grid gap-3">
              <a href={waLink('general', lang)} target="_blank" rel="noopener noreferrer" className="btn-primary w-full sm:w-auto">
                <Icon name="whatsapp" filled /> {t('cta.whatsapp')}
              </a>
              <a href={telLink()} className="btn-ghost w-full sm:w-auto">
                <Icon name="phone" /> {t('cta.call')} {ADVISOR.phoneDisplay}
              </a>
            </div>
          </div>
          <div className="panel p-6 sm:p-8">
            <h3 className="h-card">{t('form.title')}</h3>
            <div className="mt-6"><EnquiryForm /></div>
          </div>
        </div>
        <div className="wrap mt-12"><Disclaimer /></div>
      </section>
    </>
  );
}
