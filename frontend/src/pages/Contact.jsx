import Disclaimer from '../components/Disclaimer.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import Icon from '../components/Icon.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { ADVISOR } from '../config/site.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { useSeo } from '../lib/seo.js';
import { telLink, waLink } from '../lib/whatsapp.js';

export default function Contact() {
  const { t, lang } = useLang();
  useSeo({ title: 'Contact Chitra M', description: 'WhatsApp, call or request a callback from Chitra M, LIC advisor in Tiruchirappalli. Guidance in Tamil and English.', path: '/contact' });
  const rows = [
    ['whatsapp', t('cta.whatsapp'), ADVISOR.phoneDisplay, waLink('general', lang), true],
    ['phone', t('contact.phone'), ADVISOR.phoneDisplay, telLink()],
    ['mail', t('contact.email'), ADVISOR.email, `mailto:${ADVISOR.email}`],
    ['pin', t('contact.location'), lang === 'ta' ? ADVISOR.locationTa : ADVISOR.location],
  ];
  return (
    <>
      <PageHeader title={t('contact.title')} lead={t('contact.body')} />
      <div className="wrap grid gap-10 py-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <ul className="grid gap-3">
            {rows.map(([icon, k, v, href, ext]) => (
              <li key={k} className="panel flex items-center gap-4 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mist text-royal"><Icon name={icon} filled={icon === 'whatsapp'} /></span>
                <div className="min-w-0">
                  <p className="text-[14px] text-slate">{k}</p>
                  {href ? (
                    <a href={href} className="break-all font-semibold text-midnight hover:text-royal" {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{v}</a>
                  ) : (
                    <p className="font-semibold text-midnight">{v}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[15px] text-slate">{ADVISOR.officeAddress || t('contact.officePending')}</p>
          <p className="mt-2 text-[15px] text-slate">{t('contact.languages')}: {t('contact.langValue')}</p>
        </div>
        <div className="panel p-6 sm:p-8">
          <h2 className="h-card">{t('form.title')}</h2>
          <div className="mt-6"><EnquiryForm /></div>
        </div>
      </div>
      <div className="wrap pb-12"><Disclaimer /></div>
    </>
  );
}
