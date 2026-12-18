import Accordion from '../components/Accordion.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Disclaimer from '../components/Disclaimer.jsx';
import { FAQS, FAQ_TOPICS } from '../data/faq.js';
import { label } from '../data/taxonomy.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { useSeo } from '../lib/seo.js';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q.en, acceptedAnswer: { '@type': 'Answer', text: f.a.en } })),
};

export default function Faq() {
  const { t, lang } = useLang();
  useSeo({ title: 'LIC policy questions answered', description: 'Plain answers about term, endowment, money-back, pension and ULIP plans, riders, loans, missed premiums and claims, in Tamil and English.', path: '/faq', jsonLd });
  return (
    <>
      <PageHeader title={t('faq.title')} lead={t('faq.body')} />
      <div className="wrap max-w-4xl py-12">
        {FAQ_TOPICS.map((topic) => (
          <section key={topic.id} className="mb-12" aria-labelledby={`faq-${topic.id}`}>
            <h2 id={`faq-${topic.id}`} className="h-card mb-4">{label(topic, lang)}</h2>
            <Accordion items={FAQS.filter((f) => f.topic === topic.id).map((f) => ({ q: label(f.q, lang), a: label(f.a, lang) }))} />
          </section>
        ))}
        <Disclaimer />
      </div>
    </>
  );
}
