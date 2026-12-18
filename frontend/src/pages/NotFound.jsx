import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext.jsx';
import { useSeo } from '../lib/seo.js';

export default function NotFound({ message }) {
  const { t } = useLang();
  useSeo({ title: 'Page not found', path: '/404' });
  return (
    <div className="wrap grid min-h-[50vh] content-center justify-items-start gap-5 py-20">
      <h1 className="h-display">404</h1>
      <p className="lead max-w-prose">{message || t('common.notFound')}</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/" className="btn-primary">{t('nav.home')}</Link>
        <Link to="/policies" className="btn-ghost">{t('cta.explore')}</Link>
      </div>
    </div>
  );
}
