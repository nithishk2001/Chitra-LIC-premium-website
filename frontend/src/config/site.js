// Advisor details. Verified items come from the brief and the previous website.
// Anything marked `null` needs confirmation from Chitra before it is shown.
export const ADVISOR = {
  name: 'Chitra M',
  nameTa: 'சித்ரா எம்',
  qualification: 'B.A., B.Ed.',
  agentCode: '04809665',
  location: 'Tiruchirappalli, Tamil Nadu, India',
  locationTa: 'திருச்சிராப்பள்ளி, தமிழ்நாடு',
  languages: ['Tamil', 'English'],
  // From the previous website (chitra_lic_website/index.html).
  phone: '916383251692',
  phoneDisplay: '+91 63832 51692',
  email: 'chitra27074@gmail.com',
  // Real portrait from the previous website, resized (original: chitra_lic_website/images/chitra-hd.png).
  photo: '/images/chitra-m.jpg',
  photoWebp: '/images/chitra-m.webp',
  // Placeholders: leave null until Chitra confirms. The UI hides null values.
  yearsOfExperience: null,
  officeAddress: null,
  branch: null,
};

// Public site URL used for canonical links and the sitemap. Change before deploying.
export const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://www.example.com';

// Backend API base. When unset, the site runs fully static and enquiries open in WhatsApp.
// Set VITE_API_BASE=none (or empty) for a static-only build: the form then hands over to WhatsApp.
const apiEnv = import.meta.env.VITE_API_BASE;
export const API_BASE = apiEnv === undefined ? '/api' : apiEnv === 'none' ? '' : apiEnv;

export const DISCLAIMER = {
  en: 'Policy features, eligibility, premiums and benefits are subject to the official LIC policy document and applicable terms and conditions. Please verify details with LIC before making a purchase decision.',
  ta: 'பாலிசி அம்சங்கள், தகுதி, பிரீமியம் மற்றும் பலன்கள் அனைத்தும் LIC-இன் அதிகாரப்பூர்வ பாலிசி ஆவணம் மற்றும் பொருந்தும் விதிமுறைகளுக்கு உட்பட்டவை. வாங்கும் முன் LIC-இடம் விவரங்களை உறுதிப்படுத்திக் கொள்ளுங்கள்.',
};
