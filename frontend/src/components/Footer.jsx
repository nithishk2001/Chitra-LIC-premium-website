import { Link } from 'react-router-dom';
import { ADVISOR, DISCLAIMER } from '../config/site.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { telLink, waLink } from '../lib/whatsapp.js';
import Kolam from './Kolam.jsx';

export default function Footer() {
  const { t, lang } = useLang();
  return (
    <footer className="relative overflow-hidden bg-midnight text-ivory/80">
      <Kolam size={7} animate={false} className="pointer-events-none absolute -right-24 -top-16 h-80 w-80 opacity-[0.12]" />
      <div className="wrap relative grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <p className="font-display text-3xl text-ivory">{lang === 'ta' ? ADVISOR.nameTa : ADVISOR.name}</p>
          <p className="mt-1 text-gold-soft">{t('brand.role')}, {t('hero.plate.code').toLowerCase()} {ADVISOR.agentCode}</p>
          <p className="mt-4 max-w-sm">{t('footer.tagline')}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid gap-2">
            {[['/policies', 'nav.policies'], ['/categories', 'nav.categories'], ['/compare', 'nav.compare'], ['/tools', 'nav.tools'], ['/faq', 'nav.faq'], ['/about', 'nav.about'], ['/privacy', 'footer.privacy']].map(([to, k]) => (
              <li key={to}>
                <Link to={to} className="hover:text-white">{t(k)}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid content-start gap-2">
          <a href={waLink('general', lang)} target="_blank" rel="noopener noreferrer" className="hover:text-white">{t('cta.whatsapp')}: {ADVISOR.phoneDisplay}</a>
          <a href={telLink()} className="hover:text-white">{t('contact.phone')}: {ADVISOR.phoneDisplay}</a>
          <a href={`mailto:${ADVISOR.email}`} className="break-all hover:text-white">{ADVISOR.email}</a>
          <p>{lang === 'ta' ? ADVISOR.locationTa : ADVISOR.location}</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap grid gap-3 py-6 text-[13px] leading-relaxed text-ivory/65">
          <p>{DISCLAIMER[lang]}</p>
          <p>{t('footer.solicitation')}</p>
          <p>{t('footer.data')}</p>
          <p>© {new Date().getFullYear()} {ADVISOR.name}</p>
        </div>
      </div>
    </footer>
  );
}
