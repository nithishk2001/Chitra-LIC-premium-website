import { useLang } from '../i18n/LanguageContext.jsx';
import { waLink } from '../lib/whatsapp.js';
import Icon from './Icon.jsx';

export default function FloatingWhatsApp() {
  const { t, lang } = useLang();
  return (
    <a
      href={waLink('general', lang)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-[#1F7A4D] px-4 text-white shadow-lift transition-transform hover:-translate-y-0.5 print:hidden"
      aria-label={`${t('cta.whatsapp')}: ${t('cta.talk')}`}
    >
      <Icon name="whatsapp" filled className="h-6 w-6" />
      <span className="hidden text-[15px] font-semibold md:inline">{t('cta.whatsapp')}</span>
    </a>
  );
}
