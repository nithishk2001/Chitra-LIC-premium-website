import PageHeader from '../components/PageHeader.jsx';
import { ADVISOR } from '../config/site.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { useSeo } from '../lib/seo.js';

const CONTENT = {
  en: [
    ['What we collect', 'Only what you type into the callback form: your name, mobile number, the kind of policy you are interested in, your preferred language and call time, and an optional question. We never ask for Aadhaar, PAN, bank, card or medical details on this website, and the form blocks numbers that look like them.'],
    ['Why', 'To call you back about your enquiry. Your details are not sold, shared with third parties or used for marketing lists.'],
    ['Where it is kept', 'In this website’s own database, readable only by Chitra and people she authorises, through a password-protected admin area. If the database is unavailable, the form opens WhatsApp instead and nothing is stored on this site.'],
    ['How long', 'Enquiries are kept only as long as needed to follow up. You can ask Chitra to delete your details at any time.'],
    ['Language preference', 'Your choice of Tamil or English is saved in your own browser so the site remembers it. Your comparison list is kept in the browser tab only.'],
    ['Contact', `To see, correct or delete your details, contact Chitra on ${ADVISOR.phoneDisplay} or ${ADVISOR.email}.`],
  ],
  ta: [
    ['என்ன சேகரிக்கிறோம்', 'அழைப்புப் படிவத்தில் நீங்கள் தட்டச்சு செய்வது மட்டும்: பெயர், கைபேசி எண், ஆர்வமுள்ள பாலிசி வகை, விருப்ப மொழி, அழைப்பு நேரம், விருப்பமான கேள்வி. இந்தத் தளத்தில் ஆதார், பான், வங்கி, கார்டு அல்லது மருத்துவ விவரங்களை ஒருபோதும் கேட்பதில்லை; அவற்றைப் போலத் தோன்றும் எண்களைப் படிவம் தடுக்கும்.'],
    ['ஏன்', 'உங்கள் கேள்வி தொடர்பாகத் திரும்ப அழைக்க மட்டும். உங்கள் விவரங்கள் விற்கப்படுவதில்லை, மூன்றாம் தரப்பினருடன் பகிரப்படுவதில்லை.'],
    ['எங்கு சேமிக்கப்படுகிறது', 'இந்தத் தளத்தின் சொந்தத் தரவுத்தளத்தில்; கடவுச்சொல் பாதுகாப்புள்ள நிர்வாகப் பகுதி மூலம் சித்ரா மட்டுமே பார்க்க முடியும். தரவுத்தளம் கிடைக்காவிட்டால், படிவம் வாட்ஸ்அப்பைத் திறக்கும்; இந்தத் தளத்தில் எதுவும் சேமிக்கப்படாது.'],
    ['எவ்வளவு காலம்', 'பின்தொடர்வுக்குத் தேவையான காலம் வரை மட்டும். எப்போது வேண்டுமானாலும் உங்கள் விவரங்களை நீக்கச் சொல்லலாம்.'],
    ['மொழி விருப்பம்', 'தமிழ் அல்லது ஆங்கிலம் என்ற உங்கள் தேர்வு உங்கள் உலாவியிலேயே சேமிக்கப்படும். ஒப்பீட்டுப் பட்டியல் அந்த உலாவித் தாவலில் மட்டும் இருக்கும்.'],
    ['தொடர்புக்கு', `உங்கள் விவரங்களைப் பார்க்க, திருத்த அல்லது நீக்க, சித்ராவை ${ADVISOR.phoneDisplay} அல்லது ${ADVISOR.email} மூலம் தொடர்புகொள்ளுங்கள்.`],
  ],
};

export default function Privacy() {
  const { lang } = useLang();
  useSeo({ title: 'Privacy', description: 'What this website collects, why, and how to have your details deleted.', path: '/privacy' });
  return (
    <>
      <PageHeader title={lang === 'ta' ? 'தனியுரிமைக் கொள்கை' : 'Privacy'} />
      <div className="wrap max-w-3xl space-y-8 py-12">
        {CONTENT[lang].map(([h, b]) => (
          <section key={h}>
            <h2 className="h-card">{h}</h2>
            <p className="mt-2 text-[17px]">{b}</p>
          </section>
        ))}
      </div>
    </>
  );
}
