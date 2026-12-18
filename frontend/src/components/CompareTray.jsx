import { Link, useLocation } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext.jsx';
import { useCompare } from '../lib/compare.jsx';

export default function CompareTray() {
  const { t } = useLang();
  const { ids, clear } = useCompare();
  const { pathname } = useLocation();
  if (!ids.length || pathname === '/compare') return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/40 bg-royal text-ivory print:hidden" role="region" aria-label={t('nav.compare')}>
      <div className="wrap flex flex-wrap items-center gap-3 py-3 pr-24">
        <p className="text-[15px]">{t('cmp.tray', { n: ids.length })}</p>
        <Link to="/compare" className="btn-gold btn-sm">{t('cmp.open')}</Link>
        <button type="button" onClick={clear} className="btn-ghost-light btn-sm">{t('cmp.clear')}</button>
      </div>
    </div>
  );
}
