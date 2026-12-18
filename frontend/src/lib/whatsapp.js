import { ADVISOR } from '../config/site.js';
import { WA_TEMPLATES } from '../i18n/strings.js';

export function fill(template, vars = {}) {
  return Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v ?? ''), template).replace(/\s+/g, ' ').trim();
}

export function waLink(kind, lang = 'en', vars = {}) {
  const tpl = (WA_TEMPLATES[kind] || WA_TEMPLATES.general)[lang] || WA_TEMPLATES.general.en;
  return `https://wa.me/${ADVISOR.phone}?text=${encodeURIComponent(fill(tpl, vars))}`;
}

export const telLink = () => `tel:+${ADVISOR.phone}`;
