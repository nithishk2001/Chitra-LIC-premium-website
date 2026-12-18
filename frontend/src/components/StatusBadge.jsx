import { STATUSES, label } from '../data/taxonomy.js';
import { useLang } from '../i18n/LanguageContext.jsx';

export default function StatusBadge({ status }) {
  const { lang } = useLang();
  const s = STATUSES[status] || STATUSES.verification;
  const cls = s.tone === 'active' ? 'badge-active' : s.tone === 'warn' ? 'badge-warn' : 'badge-muted';
  return (
    <span className={cls}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.tone === 'active' ? 'bg-emerald-600' : s.tone === 'warn' ? 'bg-amber-600' : 'bg-slate'}`} aria-hidden="true" />
      {label(s, lang)}
    </span>
  );
}
