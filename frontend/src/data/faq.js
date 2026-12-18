// General explanations only. Exact rules always come from the plan's policy document.
// Where a rule varies by plan, the answer says so rather than quoting one number.
export const FAQ_TOPICS = [
  { id: 'basics', en: 'Basics', ta: 'அடிப்படைகள்' },
  { id: 'plans', en: 'Types of plans', ta: 'திட்ட வகைகள்' },
  { id: 'service', en: 'After you buy', ta: 'வாங்கிய பின்' },
];

export const FAQS = [
  {
    topic: 'plans',
    q: { en: 'What is a term plan?', ta: 'டேர்ம் திட்டம் என்றால் என்ன?' },
    a: {
      en: 'A term plan pays a lump sum to your nominee if you die during the policy term. If you survive the term, nothing is paid back in most term plans. Because there is no savings part, the premium is much lower than for an endowment plan with the same cover.',
      ta: 'பாலிசி காலத்தில் நீங்கள் மரணமடைந்தால், உங்கள் நாமினிக்கு ஒரு பெரிய தொகையை டேர்ம் திட்டம் வழங்கும். காலம் முடியும் வரை உயிருடன் இருந்தால், பெரும்பாலான டேர்ம் திட்டங்களில் பணம் திரும்ப வராது. சேமிப்புப் பகுதி இல்லாததால், அதே காப்பீட்டுத் தொகைக்கு எண்டோவ்மென்ட் திட்டத்தை விட பிரீமியம் மிகக் குறைவு.',
    },
  },
  {
    topic: 'plans',
    q: { en: 'What is an endowment plan?', ta: 'எண்டோவ்மென்ட் திட்டம் என்றால் என்ன?' },
    a: {
      en: 'An endowment plan combines life cover with savings. Your family receives the death benefit if you die during the term; if you survive, you receive the maturity amount. In participating plans, part of that amount is bonus, which LIC declares each year and does not guarantee.',
      ta: 'எண்டோவ்மென்ட் திட்டம் ஆயுள் காப்பீட்டையும் சேமிப்பையும் இணைக்கிறது. காலத்தில் மரணம் நேர்ந்தால் குடும்பத்துக்கு மரணப் பலன்; உயிருடன் இருந்தால் உங்களுக்கு முதிர்வுத் தொகை. லாபப் பங்கு உள்ள திட்டங்களில் அதில் ஒரு பகுதி போனஸ்; அதை LIC ஒவ்வொரு ஆண்டும் அறிவிக்கும், அது உறுதியானதல்ல.',
    },
  },
  {
    topic: 'plans',
    q: { en: 'How is a money-back plan different?', ta: 'மணி-பேக் திட்டம் எப்படி வேறுபடுகிறது?' },
    a: {
      en: 'A money-back plan pays part of the sum assured at fixed points during the term (survival benefits), and the rest at maturity. In many money-back plans, the full death benefit is still payable even if survival benefits have already been paid. Check the plan’s brochure for the exact schedule.',
      ta: 'மணி-பேக் திட்டம் காப்பீட்டுத் தொகையின் ஒரு பகுதியைக் குறிப்பிட்ட இடைவெளிகளில் (உயிர்வாழ் பலன்) வழங்கும்; மீதி முதிர்வில் கிடைக்கும். பல மணி-பேக் திட்டங்களில், முன்பே உயிர்வாழ் பலன் பெற்றிருந்தாலும் முழு மரணப் பலன் வழங்கப்படும். சரியான அட்டவணைக்குத் திட்டக் கையேட்டைப் பாருங்கள்.',
    },
  },
  {
    topic: 'plans',
    q: { en: 'What does whole life cover mean?', ta: 'முழு ஆயுள் காப்பீடு என்றால் என்ன?' },
    a: {
      en: 'Whole life plans cover you up to a high age, usually 100, instead of a fixed term. Some LIC whole life plans also pay a yearly survival benefit after the premium paying term. The details differ from plan to plan.',
      ta: 'குறிப்பிட்ட காலத்துக்குப் பதிலாக, முழு ஆயுள் திட்டங்கள் பொதுவாக 100 வயது வரை பாதுகாப்பு தரும். சில LIC முழு ஆயுள் திட்டங்கள் பிரீமியம் செலுத்தும் காலத்துக்குப் பிறகு ஆண்டுதோறும் உயிர்வாழ் பலனும் தரும். விவரங்கள் திட்டத்துக்குத் திட்டம் மாறுபடும்.',
    },
  },
  {
    topic: 'plans',
    q: { en: 'Which plans are meant for children?', ta: 'குழந்தைகளுக்கான திட்டங்கள் எவை?' },
    a: {
      en: 'LIC has plans where the child is the life assured, with payouts timed for education and other milestones, such as Amritbaal, Jeevan Tarun and the Children’s Money Back plan. Check who the life assured is and whether a premium waiver rider is available if the parent dies.',
      ta: 'குழந்தையே காப்பீட்டாளராக இருக்கும், கல்வி போன்ற முக்கியத் தருணங்களுக்கு ஏற்ப பணம் வழங்கும் திட்டங்கள் LIC-இல் உள்ளன, உதாரணமாக அம்ரித்பால், ஜீவன் தருண், சில்ட்ரன்ஸ் மணி பேக். காப்பீட்டாளர் யார், பெற்றோர் மரணமடைந்தால் பிரீமியம் தள்ளுபடி ரைடர் கிடைக்குமா என்பதைப் பாருங்கள்.',
    },
  },
  {
    topic: 'plans',
    q: { en: 'How do LIC pension plans work?', ta: 'LIC ஓய்வூதியத் திட்டங்கள் எப்படிச் செயல்படுகின்றன?' },
    a: {
      en: 'An immediate annuity (such as Jeevan Akshay-VII) turns a lump sum into income that starts straight away. A deferred annuity (such as New Jeevan Shanti) starts the income after a waiting period. The annuity rate is fixed when you buy and depends on your age and the option you choose.',
      ta: 'உடனடி ஓய்வூதியம் (உதாரணம்: ஜீவன் அக்ஷய்-VII) ஒரு மொத்தத் தொகையை உடனே தொடங்கும் வருமானமாக மாற்றும். ஒத்திவைக்கப்பட்ட ஓய்வூதியம் (உதாரணம்: நியூ ஜீவன் சாந்தி) ஒரு காத்திருப்புக் காலத்துக்குப் பிறகு வருமானம் தொடங்கும். ஓய்வூதிய விகிதம் வாங்கும் போதே நிர்ணயிக்கப்படும்; அது வயது மற்றும் தேர்வு செய்யும் விருப்பத்தைப் பொறுத்தது.',
    },
  },
  {
    topic: 'plans',
    q: { en: 'What is a ULIP, and what is the risk?', ta: 'யூலிப் என்றால் என்ன, அதில் உள்ள அபாயம் என்ன?' },
    a: {
      en: 'A unit linked plan invests part of your premium in funds whose value goes up and down with the market. The investment risk is yours. Returns are not guaranteed, and money is locked in for the first five years.',
      ta: 'யூனிட் லிங்க்டு திட்டம் உங்கள் பிரீமியத்தின் ஒரு பகுதியைச் சந்தையுடன் ஏறி இறங்கும் நிதிகளில் முதலீடு செய்கிறது. முதலீட்டு அபாயம் உங்களுடையது. வருமானம் உறுதியானதல்ல; முதல் ஐந்து ஆண்டுகள் பணத்தை எடுக்க இயலாது.',
    },
  },
  {
    topic: 'plans',
    q: { en: 'Does LIC sell health insurance?', ta: 'LIC உடல்நலக் காப்பீடு விற்கிறதா?' },
    a: {
      en: 'When this site’s data was last checked, LIC’s website listed no standalone individual health plan as active; its earlier Cancer Cover and Arogya Rakshak plans appear under withdrawn products. Health-related cover is available through riders such as the critical illness riders, added to an eligible base plan.',
      ta: 'இந்தத் தளத்தின் தகவல் கடைசியாகச் சரிபார்க்கப்பட்ட போது, தனி உடல்நலத் திட்டம் எதுவும் நடப்பில் இருப்பதாக LIC இணையதளம் பட்டியலிடவில்லை; முன்பிருந்த கேன்சர் கவர், ஆரோக்ய ரக்ஷக் திட்டங்கள் திரும்பப் பெறப்பட்டவை பட்டியலில் உள்ளன. தகுதியான அடிப்படைத் திட்டத்துடன் சேர்க்கப்படும் தீவிர நோய் ரைடர்கள் மூலம் உடல்நலப் பாதுகாப்பு பெறலாம்.',
    },
  },
  {
    topic: 'plans',
    q: { en: 'What is a rider?', ta: 'ரைடர் என்றால் என்ன?' },
    a: {
      en: 'A rider is an optional add-on to a base policy, for example extra cover for accidental death or a waiver of future premiums. It costs an extra premium, has its own conditions, and is not sold on its own. Each brochure lists which riders that plan allows.',
      ta: 'ரைடர் என்பது அடிப்படைப் பாலிசியுடன் சேர்க்கும் கூடுதல் இணைப்பு, உதாரணமாக விபத்து மரணத்துக்குக் கூடுதல் காப்பீடு அல்லது எதிர்கால பிரீமியம் தள்ளுபடி. இதற்குக் கூடுதல் பிரீமியம் உண்டு, தனி நிபந்தனைகள் உண்டு; தனியாக விற்கப்படாது. எந்த ரைடர்கள் அனுமதிக்கப்படும் என்பது ஒவ்வொரு கையேட்டிலும் உள்ளது.',
    },
  },
  {
    topic: 'service',
    q: { en: 'Can I take a loan against my policy?', ta: 'பாலிசி மீது கடன் பெற முடியுமா?' },
    a: {
      en: 'Many savings plans allow a loan once the policy has acquired a surrender value, within limits set in the policy document. Term plans and some other plans do not allow loans. The interest rate is set by LIC from time to time.',
      ta: 'பல சேமிப்புத் திட்டங்களில், சரண்டர் மதிப்பு உருவான பிறகு, பாலிசி ஆவணத்தில் உள்ள வரம்புகளுக்குள் கடன் பெறலாம். டேர்ம் திட்டங்களிலும் வேறு சில திட்டங்களிலும் கடன் கிடையாது. வட்டி விகிதத்தை LIC அவ்வப்போது நிர்ணயிக்கும்.',
    },
  },
  {
    topic: 'service',
    q: { en: 'What happens if I miss a premium?', ta: 'பிரீமியம் செலுத்தத் தவறினால் என்ன ஆகும்?' },
    a: {
      en: 'Every plan has a grace period after the due date during which cover continues. If the premium is still unpaid after that, the policy lapses or becomes paid-up, depending on how long you have paid. A lapsed policy can usually be revived within a period set in the policy document by paying the arrears with interest; LIC may ask for proof of health.',
      ta: 'ஒவ்வொரு திட்டத்திலும் நிலுவை தேதிக்குப் பின் ஒரு சலுகைக் காலம் உண்டு; அதுவரை காப்பீடு தொடரும். அதன் பிறகும் செலுத்தவில்லை என்றால், நீங்கள் எவ்வளவு காலம் செலுத்தியிருக்கிறீர்கள் என்பதைப் பொறுத்து பாலிசி காலாவதியாகும் அல்லது பெய்டு-அப் ஆகும். பாலிசி ஆவணத்தில் குறிப்பிட்ட காலத்துக்குள், நிலுவையை வட்டியுடன் செலுத்தி பொதுவாகப் புதுப்பிக்கலாம்; LIC உடல்நலச் சான்று கேட்கலாம்.',
    },
  },
  {
    topic: 'service',
    q: { en: 'How does a claim work?', ta: 'க்ளெய்ம் எப்படி நடக்கும்?' },
    a: {
      en: 'For a maturity claim, LIC usually contacts the policyholder before the due date; you return the discharge form with the documents it asks for. For a death claim, the nominee informs the servicing branch and submits the claim forms with the death certificate and other documents. Chitra can help your family with the paperwork.',
      ta: 'முதிர்வு க்ளெய்முக்கு, LIC பொதுவாக நிலுவை தேதிக்கு முன் பாலிசிதாரரைத் தொடர்புகொள்ளும்; கேட்கும் ஆவணங்களுடன் டிஸ்சார்ஜ் படிவத்தைத் திருப்பி அளிக்க வேண்டும். மரண க்ளெய்முக்கு, நாமினி சேவைக் கிளைக்குத் தெரிவித்து, இறப்புச் சான்றிதழ் மற்றும் பிற ஆவணங்களுடன் க்ளெய்ம் படிவங்களைச் சமர்ப்பிக்க வேண்டும். ஆவணப் பணிகளில் சித்ரா உங்கள் குடும்பத்துக்கு உதவுவார்.',
    },
  },
  {
    topic: 'basics',
    q: { en: 'Which documents will I need to buy a policy?', ta: 'பாலிசி வாங்க என்ன ஆவணங்கள் தேவை?' },
    a: {
      en: 'Usually a proposal form, proof of identity, proof of address, age proof and a photograph, plus income proof or medical reports for higher cover. These are collected only when you decide to apply, through LIC’s official process, never through this website.',
      ta: 'பொதுவாக முன்மொழிவுப் படிவம், அடையாளச் சான்று, முகவரிச் சான்று, வயதுச் சான்று, புகைப்படம்; அதிகக் காப்பீட்டுக்கு வருமானச் சான்று அல்லது மருத்துவ அறிக்கைகள். நீங்கள் விண்ணப்பிக்க முடிவு செய்யும் போது மட்டும், LIC-இன் அதிகாரப்பூர்வ நடைமுறை மூலம் இவை பெறப்படும்; இந்த இணையதளம் வழியாக ஒருபோதும் இல்லை.',
    },
  },
  {
    topic: 'basics',
    q: { en: 'Can I return a policy if I change my mind?', ta: 'மனம் மாறினால் பாலிசியைத் திருப்பி அளிக்க முடியுமா?' },
    a: {
      en: 'Yes. Every policy has a free-look period, counted from the date you receive the policy document, during which you can return it if you disagree with the terms. LIC refunds the premium after the deductions stated in the policy document. Check your document for the exact period.',
      ta: 'ஆம். பாலிசி ஆவணம் கிடைத்த நாளிலிருந்து ஒரு "ஃப்ரீ-லுக்" காலம் உண்டு; விதிமுறைகள் ஏற்கவில்லை என்றால் அதற்குள் திருப்பி அளிக்கலாம். பாலிசி ஆவணத்தில் குறிப்பிட்ட கழிவுகளுக்குப் பிறகு LIC பிரீமியத்தைத் திருப்பித் தரும். சரியான காலத்துக்கு உங்கள் ஆவணத்தைப் பாருங்கள்.',
    },
  },
  {
    topic: 'basics',
    q: { en: 'Can this website tell me my exact premium?', ta: 'இந்த இணையதளம் என் சரியான பிரீமியத்தைச் சொல்லுமா?' },
    a: {
      en: 'No. Premiums depend on age, term, sum assured, health and other factors, and LIC does not publish full premium tables for every plan. Chitra can give you an official quotation; LIC’s own website also has premium calculators for some plans.',
      ta: 'இல்லை. பிரீமியம் வயது, காலம், காப்பீட்டுத் தொகை, உடல்நலம் போன்றவற்றைப் பொறுத்தது; எல்லாத் திட்டங்களுக்கும் முழு பிரீமியம் அட்டவணையை LIC வெளியிடுவதில்லை. சித்ரா அதிகாரப்பூர்வ மதிப்பீட்டைத் தருவார்; சில திட்டங்களுக்கு LIC இணையதளத்திலும் பிரீமியம் கணிப்பான் உள்ளது.',
    },
  },
  {
    topic: 'basics',
    q: { en: 'Is this the official LIC website?', ta: 'இது LIC-இன் அதிகாரப்பூர்வ இணையதளமா?' },
    a: {
      en: 'No. This is the personal website of Chitra M, an LIC agent (agent code 04809665). Product details are taken from licindia.in and linked to the official documents. For anything you decide on, the official LIC policy document is final.',
      ta: 'இல்லை. இது LIC முகவர் சித்ரா எம் (முகவர் குறியீடு 04809665) அவர்களின் தனிப்பட்ட இணையதளம். திட்ட விவரங்கள் licindia.in-இலிருந்து எடுக்கப்பட்டு அதிகாரப்பூர்வ ஆவணங்களுடன் இணைக்கப்பட்டுள்ளன. எந்த முடிவுக்கும் LIC-இன் அதிகாரப்பூர்வ பாலிசி ஆவணமே இறுதியானது.',
    },
  },
];
