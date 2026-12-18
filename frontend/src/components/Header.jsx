import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext.jsx';
import { waLink } from '../lib/whatsapp.js';
import Icon from './Icon.jsx';

const NAV = [
  ['/', 'nav.home'],
  ['/about', 'nav.about'],
  ['/policies', 'nav.policies'],
  ['/categories', 'nav.categories'],
  ['/compare', 'nav.compare'],
  ['/tools', 'nav.tools'],
  ['/faq', 'nav.faq'],
  ['/contact', 'nav.contact'],
];

export default function Header() {
  const { t, toggle, lang } = useLang();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const linkCls = ({ isActive }) =>
    `whitespace-nowrap rounded-md px-2.5 py-2 text-[15px] font-medium transition-colors ${isActive ? 'text-gold-soft' : 'text-ivory/85 hover:text-white'}`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-midnight/95 backdrop-blur supports-[backdrop-filter]:bg-midnight/85">
      <div className="wrap flex h-[68px] items-center justify-between gap-4">
        <Link to="/" className="flex items-baseline gap-2.5 text-ivory" aria-label="Chitra, LIC advisor: home">
          <span className="font-display text-[26px] leading-none tracking-wide">Chitra</span>
          <span className="h-4 w-px bg-gold/70" aria-hidden="true" />
          <span className="whitespace-nowrap text-[13px] font-semibold text-gold-soft">{t('brand.role')}</span>
        </Link>

        <nav aria-label="Main" className={lang === 'ta' ? 'hidden 2xl:block' : 'hidden xl:block'}>
          <ul className="flex items-center gap-0.5">
            {NAV.map(([to, key]) => (
              <li key={to}>
                <NavLink to={to} end={to === '/'} className={linkCls}>
                  {t(key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button type="button" onClick={toggle} className="btn-ghost-light btn-sm" aria-label={t('nav.langLabel')} lang={lang === 'en' ? 'ta' : 'en'}>
            {t('nav.lang')}
          </button>
          <a href={waLink('general', lang)} target="_blank" rel="noopener noreferrer" className="btn-gold btn-sm hidden whitespace-nowrap sm:inline-flex">
            {t('cta.talk')}
          </a>
          <button type="button" className={`btn-ghost-light btn-sm ${lang === 'ta' ? '2xl:hidden' : 'xl:hidden'}`} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'close' : 'menu'} />
            <span className="sr-only">{open ? t('nav.close') : t('nav.menu')}</span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className={`border-t border-white/10 bg-midnight ${lang === 'ta' ? '2xl:hidden' : 'xl:hidden'}`}>
          <ul className="wrap grid gap-1 py-4">
            {NAV.map(([to, key]) => (
              <li key={to}>
                <NavLink to={to} end={to === '/'} className={({ isActive }) => `block rounded-lg px-3 py-3 text-[17px] ${isActive ? 'bg-white/10 text-gold-soft' : 'text-ivory'}`}>
                  {t(key)}
                </NavLink>
              </li>
            ))}
            <li className="pt-2 sm:hidden">
              <a href={waLink('general', lang)} target="_blank" rel="noopener noreferrer" className="btn-gold w-full">
                {t('cta.talk')}
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
