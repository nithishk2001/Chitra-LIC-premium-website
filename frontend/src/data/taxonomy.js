// Category, subcategory, goal and status vocabulary, in English and Tamil.
export const CATEGORIES = [
  {
    id: 'individual',
    en: 'Individual life plans',
    ta: 'தனிநபர் ஆயுள் திட்டங்கள்',
    blurb: { en: 'Term, endowment, money-back and whole life plans you can buy for yourself or your family.', ta: 'உங்களுக்கும் குடும்பத்துக்கும் வாங்கக்கூடிய டேர்ம், எண்டோவ்மென்ட், மணி-பேக், முழு ஆயுள் திட்டங்கள்.' },
  },
  {
    id: 'pension',
    en: 'Pension and retirement',
    ta: 'ஓய்வூதியத் திட்டங்கள்',
    blurb: { en: 'Immediate and deferred annuities that turn savings into income for life.', ta: 'சேமிப்பை வாழ்நாள் வருமானமாக மாற்றும் உடனடி மற்றும் ஒத்திவைக்கப்பட்ட ஓய்வூதியத் திட்டங்கள்.' },
  },
  {
    id: 'ulip',
    en: 'Unit linked plans (ULIPs)',
    ta: 'யூனிட் லிங்க்டு திட்டங்கள் (யூலிப்)',
    blurb: { en: 'Life cover with market-linked investment. Returns are not guaranteed.', ta: 'சந்தை சார்ந்த முதலீட்டுடன் ஆயுள் பாதுகாப்பு. வருமானம் உறுதியானதல்ல.' },
  },
  {
    id: 'health',
    en: 'Health cover',
    ta: 'உடல்நலக் காப்பீடு',
    blurb: { en: 'LIC lists no standalone individual health plan as active today. Health cover is available through riders.', ta: 'தற்போது தனி உடல்நலத் திட்டம் LIC பட்டியலில் இல்லை. ரைடர்கள் மூலம் உடல்நலப் பாதுகாப்பு பெறலாம்.' },
    virtual: true,
  },
  {
    id: 'micro',
    en: 'Micro insurance',
    ta: 'சிறு காப்பீடு',
    blurb: { en: 'Small-cover plans up to Rs. 2 lakh, without medical examination for standard lives.', ta: 'மருத்துவப் பரிசோதனை இல்லாமல் ரூ.2 லட்சம் வரையிலான சிறு காப்பீட்டுத் திட்டங்கள்.' },
  },
  {
    id: 'rider',
    en: 'Riders (add-ons)',
    ta: 'ரைடர்கள் (கூடுதல் இணைப்புகள்)',
    blurb: { en: 'Optional benefits added to an eligible base policy. Not sold on their own.', ta: 'தகுதியான அடிப்படைப் பாலிசியுடன் சேர்க்கப்படும் கூடுதல் பலன்கள். தனியாக விற்கப்படுவதில்லை.' },
  },
  {
    id: 'group',
    en: 'Group schemes',
    ta: 'குழுத் திட்டங்கள்',
    blurb: { en: 'Bought by employers, lenders or organisations for their members, not by individuals.', ta: 'தனிநபர்கள் அல்ல; நிறுவனங்கள், கடன் வழங்குவோர், அமைப்புகள் தங்கள் உறுப்பினர்களுக்காக வாங்குபவை.' },
  },
  {
    id: 'gift-city',
    en: 'GIFT City products',
    ta: 'GIFT City திட்டங்கள்',
    blurb: { en: 'Offered from LIC’s GIFT City (IFSC) office. Eligibility is restricted.', ta: 'LIC-இன் GIFT City (IFSC) அலுவலகம் மூலம். தகுதி கட்டுப்படுத்தப்பட்டது.' },
  },
  {
    id: 'withdrawn',
    en: 'Withdrawn plans archive',
    ta: 'திரும்பப் பெறப்பட்ட திட்டங்கள்',
    blurb: { en: 'Plans LIC no longer sells. For existing policyholders’ reference only.', ta: 'LIC இனி விற்காத திட்டங்கள். ஏற்கனவே உள்ள பாலிசிதாரர்களின் குறிப்புக்காக மட்டும்.' },
  },
];

export const SUBCATEGORIES = {
  term: { en: 'Term assurance', ta: 'டேர்ம் காப்பீடு' },
  'credit-life': { en: 'Loan protection', ta: 'கடன் பாதுகாப்பு' },
  endowment: { en: 'Endowment', ta: 'எண்டோவ்மென்ட்' },
  'money-back': { en: 'Money back', ta: 'மணி-பேக்' },
  'whole-life': { en: 'Whole life', ta: 'முழு ஆயுள்' },
  'immediate-annuity': { en: 'Immediate annuity', ta: 'உடனடி ஓய்வூதியம்' },
  'deferred-annuity': { en: 'Deferred annuity', ta: 'ஒத்திவைக்கப்பட்ட ஓய்வூதியம்' },
  'linked-pension': { en: 'Unit linked pension', ta: 'யூனிட் லிங்க்டு ஓய்வூதியம்' },
  ulip: { en: 'ULIP', ta: 'யூலிப்' },
  'micro-savings': { en: 'Micro savings', ta: 'சிறு சேமிப்பு' },
  accident: { en: 'Accident cover', ta: 'விபத்துக் காப்பீடு' },
  waiver: { en: 'Premium waiver', ta: 'பிரீமியம் தள்ளுபடி' },
  health: { en: 'Health / critical illness', ta: 'உடல்நலம் / தீவிர நோய்' },
  'group-term': { en: 'Group term', ta: 'குழு டேர்ம்' },
  'group-micro-term': { en: 'Group micro term', ta: 'குழு சிறு டேர்ம்' },
  'group-credit-life': { en: 'Group credit life', ta: 'குழு கடன் ஆயுள்' },
  'employee-benefit': { en: 'Employee benefits', ta: 'ஊழியர் நலன்கள்' },
  'government-scheme': { en: 'Government scheme', ta: 'அரசுத் திட்டம்' },
  'group-rider': { en: 'Group rider', ta: 'குழு ரைடர்' },
  'group-annuity': { en: 'Group annuity', ta: 'குழு ஓய்வூதியம்' },
  'gift-city': { en: 'GIFT City', ta: 'GIFT City' },
  'withdrawn-individual': { en: 'Individual (withdrawn)', ta: 'தனிநபர் (திரும்பப் பெறப்பட்டது)' },
  'withdrawn-group': { en: 'Group (withdrawn)', ta: 'குழு (திரும்பப் பெறப்பட்டது)' },
};

export const STATUSES = {
  active: { en: 'Active', ta: 'நடப்பில் உள்ளது', tone: 'active' },
  verification: { en: 'Status requires verification', ta: 'நிலை உறுதிப்படுத்த வேண்டும்', tone: 'warn' },
  withdrawn: { en: 'Withdrawn', ta: 'திரும்பப் பெறப்பட்டது', tone: 'muted' },
  discontinued: { en: 'Discontinued', ta: 'நிறுத்தப்பட்டது', tone: 'muted' },
  unavailable: { en: 'Temporarily unavailable', ta: 'தற்காலிகமாகக் கிடைக்காது', tone: 'warn' },
};

export const GOALS = [
  {
    id: 'protect',
    en: 'Protect my family',
    ta: 'என் குடும்பத்தைப் பாதுகாக்க',
    explain: {
      en: 'Term plans pay a lump sum to your family if you die during the policy term. They cost far less than savings plans because nothing is paid back if you survive. Loan-protection plans reduce cover as a loan is repaid.',
      ta: 'பாலிசி காலத்தில் நீங்கள் மரணமடைந்தால் டேர்ம் திட்டம் குடும்பத்துக்கு ஒரு பெரிய தொகையை வழங்கும். உயிருடன் இருந்தால் பணம் திரும்ப வராது என்பதால் சேமிப்புத் திட்டங்களை விட பிரீமியம் மிகக் குறைவு.',
    },
    filter: (p) => p.goals.includes('protect'),
  },
  {
    id: 'save',
    en: 'Save for my future',
    ta: 'என் எதிர்காலத்துக்குச் சேமிக்க',
    explain: {
      en: 'Endowment, money-back and whole life plans combine life cover with a planned payout. Some add bonuses (not guaranteed); others add Guaranteed Additions. Compare the guaranteed part separately.',
      ta: 'எண்டோவ்மென்ட், மணி-பேக், முழு ஆயுள் திட்டங்கள் ஆயுள் பாதுகாப்புடன் திட்டமிட்ட தொகையையும் வழங்கும். சிலவற்றில் போனஸ் (உறுதியல்ல), சிலவற்றில் உறுதியான கூடுதல் தொகை சேரும்.',
    },
    filter: (p) => p.goals.includes('save'),
  },
  {
    id: 'child',
    en: 'Plan my child’s future',
    ta: 'குழந்தையின் எதிர்காலத்துக்கு',
    explain: {
      en: 'Children’s plans time payouts around education and early adulthood. Many allow a Premium Waiver Benefit Rider so premiums stop if the parent (proposer) dies.',
      ta: 'குழந்தைகளுக்கான திட்டங்கள் படிப்பு மற்றும் இளமைக் காலத் தேவைகளுக்கு ஏற்ப தொகையை வழங்கும். பெற்றோர் மரணமடைந்தால் பிரீமியம் நிற்கும் ரைடரும் பல திட்டங்களில் உண்டு.',
    },
    filter: (p) => p.goals.includes('child'),
  },
  {
    id: 'retire',
    en: 'Prepare for retirement',
    ta: 'ஓய்வுக்குத் தயாராக',
    explain: {
      en: 'Annuity plans convert a lump sum (or regular saving) into a pension. Immediate annuities start at once; deferred annuities start after a waiting period. The annuity option you pick decides what your family receives on death.',
      ta: 'ஓய்வூதியத் திட்டங்கள் ஒரு தொகையை வாழ்நாள் ஓய்வூதியமாக மாற்றும். உடனடி ஓய்வூதியம் உடனே தொடங்கும்; ஒத்திவைக்கப்பட்டது சில ஆண்டுகளுக்குப் பின் தொடங்கும்.',
    },
    filter: (p) => p.goals.includes('retire'),
  },
  {
    id: 'health',
    en: 'Protect my health',
    ta: 'என் உடல்நலத்தைப் பாதுகாக்க',
    explain: {
      en: 'As of the last check, LIC lists no standalone individual health plan as active. Critical illness riders can be added to eligible life policies. LIC’s earlier Cancer Cover and Arogya Rakshak plans appear in the withdrawn archive.',
      ta: 'கடைசியாகச் சரிபார்த்தபோது, தனி உடல்நலத் திட்டம் LIC பட்டியலில் நடப்பில் இல்லை. தீவிர நோய் ரைடர்களைத் தகுதியான ஆயுள் பாலிசியுடன் சேர்க்கலாம்.',
    },
    filter: (p) => p.goals.includes('health'),
  },
  {
    id: 'invest',
    en: 'Explore investment-linked insurance',
    ta: 'முதலீட்டுடன் இணைந்த காப்பீடு',
    explain: {
      en: 'ULIPs invest part of your premium in market-linked funds. The fund value can go up or down, there is a five-year lock-in, and only specific elements (such as Guaranteed Additions) are guaranteed.',
      ta: 'யூலிப் உங்கள் பிரீமியத்தின் ஒரு பகுதியைச் சந்தை சார்ந்த நிதிகளில் முதலீடு செய்யும். நிதி மதிப்பு ஏறலாம், இறங்கலாம்; ஐந்து ஆண்டு லாக்-இன் உண்டு.',
    },
    filter: (p) => p.goals.includes('invest'),
  },
  {
    id: 'existing',
    en: 'Help with my existing policy',
    ta: 'என் தற்போதைய பாலிசிக்கு உதவி',
    explain: {
      en: 'Chitra can help with premium payments, revival after a missed premium, policy loans, nomination and address changes, and claims. If your plan is no longer sold, look it up in the withdrawn archive.',
      ta: 'பிரீமியம் செலுத்துதல், தவறிய பிரீமியத்துக்குப் பின் புதுப்பித்தல், பாலிசி கடன், நாமினி, முகவரி மாற்றம், கிளைம் ஆகியவற்றில் சித்ரா உதவுவார்.',
    },
    filter: (p) => p.status === 'withdrawn',
  },
];

export const label = (obj, lang) => (obj ? obj[lang] || obj.en : '');
