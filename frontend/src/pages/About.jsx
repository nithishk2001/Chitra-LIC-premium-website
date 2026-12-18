import { Link } from 'react-router-dom';
import Disclaimer from '../components/Disclaimer.jsx';
import Kolam from '../components/Kolam.jsx';
import { ADVISOR } from '../config/site.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { useSeo } from '../lib/seo.js';
import { waLink } from '../lib/whatsapp.js';

export default function About() {
  const { t, lang } = useLang();
  useSeo({ title: 'About Chitra M', description: 'Chitra M (B.A., B.Ed.) is an LIC agent in Tiruchirappalli, agent code 04809665, who explains LIC policies in Tamil and English.', path: '/about' });
  const facts = [
    [t('about.qualification'), ADVISOR.qualification],
    [t('about.code'), ADVISOR.agentCode],
    [t('contact.location'), lang === 'ta' ? ADVISOR.locationTa : ADVISOR.location],
    [t('contact.languages'), t('contact.langValue')],
    // Shown only once Chitra confirms them in config/site.js.
    ...(ADVISOR.yearsOfExperience ? [[lang === 'ta' ? 'அனுபவம்' : 'Experience', `${ADVISOR.yearsOfExperience}`]] : []),
    ...(ADVISOR.branch ? [[lang === 'ta' ? 'கிளை' : 'Branch', ADVISOR.branch]] : []),
  ];
  return (
    <>
      <section className="relative overflow-hidden bg-royal text-ivory">
        <div className="wrap grid items-center gap-10 py-14 md:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h1 className="h-display text-ivory">{t('about.title')}</h1>
            <p className="lead mt-5 max-w-prose text-ivory/85">{t('about.lead')}</p>
          </div>
          <div className="relative mx-auto w-64">
            <Kolam size={7} animate={false} className="absolute -inset-10 h-[calc(100%+5rem)] w-[calc(100%+5rem)] opacity-60" />
            <picture>
              <source srcSet={ADVISOR.photoWebp} type="image/webp" />
              <img src={ADVISOR.photo} alt={t('hero.photoAlt')} width="816" height="1085" loading="lazy" className="relative aspect-[4/5] w-full rounded-[999px_999px_1.25rem_1.25rem] border border-gold/60 object-cover object-top" />
            </picture>
          </div>
        </div>
      </section>
      <div className="wrap grid gap-12 py-14 lg:grid-cols-[1.3fr_1fr]">
        <div className="max-w-prose space-y-5 text-[17px]">
          <p>{t('about.body1')}</p>
          <p>{t('about.body2')}</p>
          <div className="flex flex-wrap gap-3 pt-3">
            <a href={waLink('general', lang)} target="_blank" rel="noopener noreferrer" className="btn-primary">{t('cta.talk')}</a>
            <Link to="/contact" className="btn-ghost">{t('nav.contact')}</Link>
          </div>
        </div>
        <aside className="panel p-6 sm:p-8">
          <h2 className="h-card">{t('about.facts')}</h2>
          <dl className="mt-4">
            {facts.map(([k, v]) => (
              <div key={k} className="dl-row"><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <p className="mt-5 text-[14px] text-slate">{t('about.note')}</p>
        </aside>
      </div>
      <div className="wrap pb-14"><Disclaimer /></div>
    </>
  );
}
