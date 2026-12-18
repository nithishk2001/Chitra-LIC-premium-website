import { useId, useState } from 'react';
import { CATEGORIES, label } from '../data/taxonomy.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { api } from '../lib/api.js';
import { waLink } from '../lib/whatsapp.js';
import { useToast } from '../lib/toast.jsx';

// Numbers that look like Aadhaar (12 digits), PAN (ABCDE1234F) or a bank account
// (9 to 18 digits) are blocked from the free-text question so they are never stored.
export const SENSITIVE = [/\b\d{4}\s?\d{4}\s?\d{4}\b/, /\b[A-Z]{5}\d{4}[A-Z]\b/i, /\b\d{9,18}\b/];
export const MOBILE = /^[6-9]\d{9}$/;

export function cleanMobile(v) {
  const d = (v || '').replace(/\D/g, '');
  return d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.startsWith('0') ? d.slice(1) : d;
}

export function validate(v) {
  const e = {};
  if ((v.name || '').trim().length < 2) e.name = 'form.err.name';
  if (!MOBILE.test(cleanMobile(v.mobile))) e.mobile = 'form.err.mobile';
  if ((v.question || '').length > 1000) e.question = 'form.err.question';
  else if (SENSITIVE.some((r) => r.test(v.question || ''))) e.question = 'form.err.sensitive';
  if (!v.consent) e.consent = 'form.err.consent';
  return e;
}

const INTEREST = ['individual', 'pension', 'ulip', 'health', 'micro', 'rider', 'group', 'existing'];

export default function EnquiryForm({ defaultCategory = '', policyId = '', policyName = '', compact = false }) {
  const { t, lang } = useLang();
  const toast = useToast();
  const uid = useId();
  const [v, setV] = useState({ name: '', mobile: '', category: defaultCategory, language: lang, time: 'any', question: '', consent: false, website: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | sent

  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const catLabel = (id) => (id === 'existing' ? (lang === 'ta' ? 'ஏற்கனவே உள்ள பாலிசி' : 'Existing policy help') : label(CATEGORIES.find((c) => c.id === id), lang));

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(v);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`${uid}-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setState('sending');
    const payload = {
      name: v.name.trim(),
      mobile: cleanMobile(v.mobile),
      category: v.category || null,
      policy_id: policyId || null,
      language: v.language,
      preferred_time: v.time,
      question: v.question.trim() || null,
      consent: true,
      website: v.website, // honeypot: real people leave this empty
    };
    try {
      await api('/enquiries', { method: 'POST', body: payload });
      setState('sent');
      toast.show(t('form.sent'), 'success');
    } catch {
      // No backend (static hosting) or network failure: hand over to WhatsApp with the same details.
      const text = {
        name: payload.name,
        mobile: payload.mobile,
        category: [catLabel(v.category) || t('form.categoryAny'), policyName].filter(Boolean).join(', '),
        language: v.language === 'ta' ? 'Tamil' : 'English',
        time: t(`form.time.${v.time}`),
        question: payload.question || '',
      };
      window.open(waLink('callback', lang, text), '_blank', 'noopener');
      setState('idle');
      toast.show(t('form.fallback'), 'info', 8000);
    }
  };

  if (state === 'sent') {
    return (
      <div className="panel p-6" role="status">
        <p className="h-card">{t('form.sent')}</p>
      </div>
    );
  }

  const field = (k) => ({ id: `${uid}-${k}`, 'aria-invalid': errors[k] ? 'true' : undefined, 'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined });
  const Err = ({ k }) => (errors[k] ? <p id={`${uid}-${k}-err`} className="field-error">{t(errors[k])}</p> : null);

  return (
    <form onSubmit={onSubmit} noValidate className={`grid gap-4 ${compact ? '' : 'sm:grid-cols-2'}`}>
      <div>
        <label htmlFor={`${uid}-name`} className="field-label">{t('form.name')}</label>
        <input {...field('name')} className="field" autoComplete="name" value={v.name} onChange={set('name')} maxLength={80} required />
        <Err k="name" />
      </div>
      <div>
        <label htmlFor={`${uid}-mobile`} className="field-label">{t('form.mobile')}</label>
        <input {...field('mobile')} className="field" type="tel" inputMode="numeric" autoComplete="tel-national" value={v.mobile} onChange={set('mobile')} maxLength={16} placeholder="98xxxxxxxx" required />
        {errors.mobile ? <Err k="mobile" /> : <p className="mt-1 text-[13px] text-slate">{t('form.mobileHint')}</p>}
      </div>
      <div>
        <label htmlFor={`${uid}-category`} className="field-label">{t('form.category')}</label>
        <select id={`${uid}-category`} className="field" value={v.category} onChange={set('category')}>
          <option value="">{t('form.categoryAny')}</option>
          {INTEREST.map((id) => <option key={id} value={id}>{catLabel(id)}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${uid}-language`} className="field-label">{t('form.language')}</label>
        <select id={`${uid}-language`} className="field" value={v.language} onChange={set('language')}>
          <option value="ta">தமிழ் (Tamil)</option>
          <option value="en">English</option>
        </select>
      </div>
      <div className={compact ? '' : 'sm:col-span-2'}>
        <label htmlFor={`${uid}-time`} className="field-label">{t('form.time')}</label>
        <select id={`${uid}-time`} className="field" value={v.time} onChange={set('time')}>
          {['morning', 'afternoon', 'evening', 'any'].map((k) => <option key={k} value={k}>{t(`form.time.${k}`)}</option>)}
        </select>
      </div>
      <div className={compact ? '' : 'sm:col-span-2'}>
        <label htmlFor={`${uid}-question`} className="field-label">{t('form.question')}</label>
        <textarea {...field('question')} className="field min-h-[110px]" value={v.question} onChange={set('question')} maxLength={1000} />
        <Err k="question" />
      </div>
      {/* Honeypot field, hidden from people and assistive technology. */}
      <div className="hidden" aria-hidden="true">
        <label>Website<input tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} /></label>
      </div>
      <p className={`rounded-lg bg-mist px-4 py-3 text-[14px] text-charcoal ${compact ? '' : 'sm:col-span-2'}`}>{t('form.privacy')}</p>
      <div className={compact ? '' : 'sm:col-span-2'}>
        <label className="flex items-start gap-3 text-[15px]">
          <input {...field('consent')} type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#172B4D]" checked={v.consent} onChange={set('consent')} />
          <span>{t('form.consent')}</span>
        </label>
        <Err k="consent" />
      </div>
      <div className={compact ? '' : 'sm:col-span-2'}>
        <button type="submit" className="btn-primary w-full sm:w-auto" disabled={state === 'sending'}>
          {state === 'sending' ? t('form.sending') : t('form.submit')}
        </button>
      </div>
    </form>
  );
}
