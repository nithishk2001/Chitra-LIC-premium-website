import { DISCLAIMER } from '../config/site.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import Icon from './Icon.jsx';

export default function Disclaimer({ className = '' }) {
  const { lang } = useLang();
  return (
    <p className={`flex gap-3 rounded-lg border border-gold/40 bg-gold-soft/30 px-4 py-3 text-[14px] text-charcoal ${className}`}>
      <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" />
      <span>{DISCLAIMER[lang]}</span>
    </p>
  );
}
