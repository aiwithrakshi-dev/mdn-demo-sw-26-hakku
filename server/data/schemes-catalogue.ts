/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import type { RuleClause, SchemeValueModel } from '../../shared/engine';

export interface CuratedSchemeSeed {
  slug: string;
  names: { en: string; kn: string; hi: string };
  summary: { en: string; kn: string; hi: string };
  level: 'central' | 'karnataka';
  department: string;
  benefitType: 'cash' | 'subsidy' | 'loan' | 'insurance' | 'pension' | 'scholarship' | 'service';
  valueModel: SchemeValueModel;
  howToApply: {
    mode: 'portal' | 'office' | 'both';
    portalUrl?: string;
    portalName?: string;
    office?: string;
    helpline?: string;
    steps: { en: string[]; kn: string[]; hi: string[] };
  };
  documents: string[];
  deadlines: string;
  status: 'open' | 'closed' | 'paused';
  lastCheckedAt: string;
  clauses: RuleClause[];
  exclusions: string[];
  prerequisites: string[];
  sources: Array<{
    url: string;
    title: string;
    kind: 'scheme_page' | 'notification' | 'guideline';
    checkedAt: string;
    excerpt: string;
  }>;
  tests: Array<{
    label: string;
    profile: Record<string, unknown>;
    expectedResult: 'likely_eligible' | 'need_more_info' | 'not_eligible';
  }>;
}

const CHECKED_DATE = '2026-12-04';

export const CURATED_SCHEMES: CuratedSchemeSeed[] = [
  // 1. Gruha Lakshmi (Karnataka)
  {
    slug: 'karnataka-gruha-lakshmi',
    names: {
      en: 'Gruha Lakshmi Scheme (Karnataka)',
      kn: 'ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆ (ಕರ್ನಾಟಕ)',
      hi: 'गृह लक्ष्मी योजना (कर्नाटक)',
    },
    summary: {
      en: 'Monthly ₹2,000 direct bank transfer to the woman head of eligible Karnataka households holding a BPL, AAY, or APL ration card.',
      kn: 'ಬಿಪಿಎಲ್, ಅಂತ್ಯೋದಯ ಅಥವಾ ಎಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ ಹೊಂದಿರುವ ಕರ್ನಾಟಕದ ಕುಟುಂಬದ ಯಜಮಾನಿ ಮಹಿಳೆಗೆ ಪ್ರತಿ ತಿಂಗಳು ₹2,000 ನೇರ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ.',
      hi: 'कर्नाटक के पात्र परिवारों की महिला मुखिया को प्रति माह ₹2,000 सीधे बैंक खाते में सहायता।',
    },
    level: 'karnataka',
    department: 'Department of Women & Child Development, Government of Karnataka',
    benefitType: 'cash',
    valueModel: {
      kind: 'cash_yearly',
      statedAmountInr: 24000,
      displayLabel: {
        en: '₹24,000 a year (₹2,000/month, as stated by the scheme)',
        kn: 'ವರ್ಷಕ್ಕೆ ₹24,000 (ತಿಂಗಳಿಗೆ ₹2,000, ಯೋಜನೆಯಲ್ಲಿ ತಿಳಿಸಿದಂತೆ)',
        hi: '₹24,000 प्रति वर्ष (₹2,000/माह, योजना के अनुसार)',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://sevasindhugs.karnataka.gov.in/',
      portalName: 'Seva Sindhu Guarantee Schemes Portal',
      office: 'Grama One, Karnataka One, Bangalore One, or Bapuji Seva Kendra',
      helpline: '1902',
      steps: {
        en: [
          'Keep your ration card (with woman listed as head of household) and Aadhaar-seeded bank passbook ready.',
          'Visit Seva Sindhu Guarantee Portal or your nearest Grama One / Karnataka One centre (free of charge).',
          'Complete e-KYC and collect the acknowledgement slip with your application number.',
        ],
        kn: [
          'ಮಹಿಳೆ ಯಜಮಾನಿ ಎಂದು ಇರುವ ಪಡಿತರ ಚೀಟಿ ಮತ್ತು ಆಧಾರ್ ಲಿಂಕ್ ಆದ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಸಿದ್ಧವಾಗಿಡಿ.',
          'ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್ ಅಥವಾ ಹತ್ತಿರದ ಗ್ರಾಮ ಒನ್ / ಕರ್ನಾಟಕ ಒನ್ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ (ಉಚಿತ).',
          'ಇ-ಕೆವೈಸಿ ಪೂರ್ಣಗೊಳಿಸಿ ಅರ್ಜಿ ಸ್ವೀಕೃತಿ ಪತ್ರ ಪಡೆಯಿರಿ.',
        ],
        hi: [
          'महिला मुखिया वाला राशन कार्ड और आधार से जुड़ी बैंक पासबुक तैयार रखें।',
          'सेवा सिंधु पोर्टल या नजदीकी ग्राम वन / कर्नाटक वन केंद्र जाएँ (निःशुल्क)।',
          'ई-केवाईसी पूरा करें और पावती रसीद संभाल कर रखें।',
        ],
      },
    },
    documents: ['ration_card', 'aadhaar_masked', 'bank_passbook'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'gl_gender',
        logic: { '==': [{ var: 'gender' }, 'female'] },
        fields: ['gender'],
        explanation: {
          en: 'Applicant is the woman head of the household',
          kn: 'ಅರ್ಜಿದಾರರು ಕುಟುಂಬದ ಯಜಮಾನಿ ಮಹಿಳೆ',
          hi: 'आवेदक परिवार की महिला मुखिया हैं',
        },
        sourceUrl: 'https://sevasindhu.karnataka.gov.in/Sevasindhu/English',
        sourceTitle: 'Seva Sindhu — Gruha Lakshmi',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'gl_ration',
        logic: { in: [{ var: 'ration_card_type' }, ['AAY', 'BPL_PHH', 'APL']] },
        fields: ['ration_card_type'],
        explanation: {
          en: 'Household holds a valid Karnataka ration card (AAY, BPL, or APL)',
          kn: 'ಕುಟುಂಬವು ಮಾನ್ಯ ಕರ್ನಾಟಕ ಪಡಿತರ ಚೀಟಿ ಹೊಂದಿದೆ',
          hi: 'परिवार के पास वैध कर्नाटक राशन कार्ड है',
        },
        sourceUrl: 'https://sevasindhu.karnataka.gov.in/Sevasindhu/English',
        sourceTitle: 'Seva Sindhu — Gruha Lakshmi',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'gl_no_tax',
        logic: { '==': [{ var: 'is_income_tax_payer' }, false] },
        fields: ['is_income_tax_payer'],
        explanation: {
          en: 'Neither the woman nor her spouse pays Income Tax or GST',
          kn: 'ಮಹಿಳೆ ಅಥವಾ ಪತಿ ಆದಾಯ ತೆರಿಗೆ / ಜಿಎಸ್‌ಟಿ ಪಾವತಿಸುವವರಲ್ಲ',
          hi: 'महिला या उनके पति आयकर या जीएसटी नहीं भरते',
        },
        sourceUrl: 'https://sevasindhu.karnataka.gov.in/Sevasindhu/English',
        sourceTitle: 'Seva Sindhu — Gruha Lakshmi',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://sevasindhu.karnataka.gov.in/Sevasindhu/English',
        title: 'Seva Sindhu — Government of Karnataka Guarantee Schemes',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Gruha Lakshmi provides ₹2,000 per month to the woman head of household listed on Antyodaya, BPL, or APL ration cards in Karnataka, excluding Income Tax and GST payers. Helpline: 1902.',
      },
    ],
    tests: [
      {
        label: 'Eligible woman with BPL card and non-taxpayer',
        profile: { gender: 'female', ration_card_type: 'BPL_PHH', is_income_tax_payer: false },
        expectedResult: 'likely_eligible',
      },
      {
        label: 'Ineligible income tax payer',
        profile: { gender: 'female', ration_card_type: 'APL', is_income_tax_payer: true },
        expectedResult: 'not_eligible',
      },
    ],
  },

  // 2. PM-KISAN (Central)
  {
    slug: 'pm-kisan',
    names: {
      en: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
      kn: 'ಪಿಎಂ-ಕಿಸಾನ್ (ಪ್ರಧಾನ ಮಂತ್ರಿ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ)',
      hi: 'पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)',
    },
    summary: {
      en: '₹6,000 per year in three ₹2,000 instalments to landholding farmer families across India.',
      kn: 'ಭೂಮಿ ಹೊಂದಿರುವ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ವರ್ಷಕ್ಕೆ ₹6,000 (ಮೂರು ₹2,000 ಕಂತುಗಳಲ್ಲಿ) ನೇರ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ.',
      hi: 'खेती योग्य भूमि वाले किसान परिवारों को प्रति वर्ष ₹6,000 तीन किस्तों में सीधे बैंक खाते में।',
    },
    level: 'central',
    department: 'Ministry of Agriculture & Farmers Welfare, Government of India',
    benefitType: 'cash',
    valueModel: {
      kind: 'cash_yearly',
      statedAmountInr: 6000,
      displayLabel: {
        en: '₹6,000 a year (as stated by the scheme)',
        kn: 'ವರ್ಷಕ್ಕೆ ₹6,000 (ಯೋಜನೆಯಲ್ಲಿ ತಿಳಿಸಿದಂತೆ)',
        hi: '₹6,000 प्रति वर्ष (योजना के अनुसार)',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://pmkisan.gov.in/',
      portalName: 'PM-KISAN Official Portal',
      office: 'Nearest CSC / Grama One centre or Raitha Samparka Kendra',
      helpline: '155261',
      steps: {
        en: [
          'Keep your cultivable land RTC (Pahani), Aadhaar-seeded bank passbook, and mobile number ready.',
          'Register under "New Farmer Registration" on pmkisan.gov.in or at your nearest CSC / Raitha Samparka Kendra.',
          'Complete mandatory e-KYC and land seeding verification.',
        ],
        kn: [
          'ನಿಮ್ಮ ಕೃಷಿ ಭೂಮಿ ಪಹಣಿ (RTC), ಆಧಾರ್ ಲಿಂಕ್ ಆದ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಸಿದ್ಧವಾಗಿಡಿ.',
          'pmkisan.gov.in ನಲ್ಲಿ ಅಥವಾ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ / ಗ್ರಾಮ ಒನ್‌ನಲ್ಲಿ ನೋಂದಾಯಿಸಿ.',
          'ಇ-ಕೆವೈಸಿ ಮತ್ತು ಭೂ ದಾಖಲೆ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳಿಸಿ.',
        ],
        hi: [
          'भूमि रिकॉर्ड (RTC/खतौनी) और आधार से जुड़ा बैंक खाता तैयार रखें।',
          'pmkisan.gov.in या नजदीकी CSC केंद्र पर नया किसान पंजीकरण करें।',
          'ई-केवाईसी और भूमि सत्यापन पूरा करें।',
        ],
      },
    },
    documents: ['land_rtc', 'aadhaar_masked', 'bank_passbook'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'pmk_land',
        logic: { '==': [{ var: 'owns_agricultural_land' }, true] },
        fields: ['owns_agricultural_land'],
        explanation: {
          en: 'Family owns cultivable agricultural land in their name',
          kn: 'ಕುಟುಂಬದ ಹೆಸರಿನಲ್ಲಿ ಕೃಷಿ ಯೋಗ್ಯ ಭೂಮಿ ಇದೆ',
          hi: 'परिवार के नाम पर खेती योग्य भूमि है',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/pm-kisan',
        sourceTitle: 'myScheme — PM-KISAN',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'pmk_no_tax',
        logic: { '==': [{ var: 'is_income_tax_payer' }, false] },
        fields: ['is_income_tax_payer'],
        explanation: {
          en: 'Not an Income Tax payer (institutional landholders and taxpayers are excluded)',
          kn: 'ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರಲ್ಲ',
          hi: 'आयकर दाता नहीं हैं',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/pm-kisan',
        sourceTitle: 'myScheme — PM-KISAN',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://www.myscheme.gov.in/schemes/pm-kisan',
        title: 'myScheme — Pradhan Mantri Kisan Samman Nidhi',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Under PM-KISAN, ₹6,000 per year is transferred in three equal instalments of ₹2,000 directly into bank accounts of landholding farmer families, excluding income tax payers and institutional landholders.',
      },
    ],
    tests: [
      {
        label: 'Eligible landholding farmer',
        profile: { owns_agricultural_land: true, is_income_tax_payer: false },
        expectedResult: 'likely_eligible',
      },
      {
        label: 'Ineligible non-landholder',
        profile: { owns_agricultural_land: false, is_income_tax_payer: false },
        expectedResult: 'not_eligible',
      },
    ],
  },

  // 3. Karnataka Sandhya Suraksha Yojane
  {
    slug: 'karnataka-sandhya-suraksha',
    names: {
      en: 'Sandhya Suraksha Yojane (Senior Citizen Pension)',
      kn: 'ಸಂಧ್ಯಾ ಸುರಕ್ಷಾ ಯೋಜನೆ (ಹಿರಿಯ ನಾಗರಿಕರ ಪಿಂಚಣಿ)',
      hi: 'संध्या सुरक्षा योजना (वरिष्ठ नागरिक पेंशन)',
    },
    summary: {
      en: 'Monthly ₹1,200 pension for Karnataka senior citizens aged 65 and above who do not receive another pension.',
      kn: '65 ವರ್ಷ ಮತ್ತು ಮೇಲ್ಪಟ್ಟ, ಬೇರೆ ಪಿಂಚಣಿ ಪಡೆಯದ ಕರ್ನಾಟಕದ ಹಿರಿಯ ನಾಗರಿಕರಿಗೆ ತಿಂಗಳಿಗೆ ₹1,200 ಪಿಂಚಣಿ.',
      hi: '65 वर्ष या अधिक उम्र के कर्नाटक के वरिष्ठ नागरिकों को ₹1,200 मासिक पेंशन।',
    },
    level: 'karnataka',
    department: 'Directorate of Social Security & Pensions, Revenue Department, Karnataka',
    benefitType: 'pension',
    valueModel: {
      kind: 'pension_yearly',
      statedAmountInr: 14400,
      displayLabel: {
        en: '₹14,400 a year (₹1,200/month, as stated by the scheme)',
        kn: 'ವರ್ಷಕ್ಕೆ ₹14,400 (ತಿಂಗಳಿಗೆ ₹1,200, ಯೋಜನೆಯಲ್ಲಿ ತಿಳಿಸಿದಂತೆ)',
        hi: '₹14,400 प्रति वर्ष (₹1,200/माह, योजना के अनुसार)',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://sevasindhu.karnataka.gov.in/category/Sandhya%20Suraksha%20Yojane.html',
      portalName: 'Seva Sindhu — Sandhya Suraksha',
      office: 'Nadakacheri / Atalji Janasnehi Kendra or Tahsildar Office',
      helpline: '155245',
      steps: {
        en: [
          'Gather age proof (65+), income certificate, residence proof, and bank passbook.',
          'Apply at your nearest Nadakacheri / Grama One centre or on Seva Sindhu.',
          'Revenue Inspector verifies details and pension begins via DBT.',
        ],
        kn: [
          'ವಯಸ್ಸಿನ ದಾಖಲೆ (65+), ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ, ನಿವಾಸ ದಾಖಲೆ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಸಿದ್ಧವಾಗಿಡಿ.',
          'ನಾಡಕಚೇರಿ / ಗ್ರಾಮ ಒನ್ ಅಥವಾ ಸೇವಾ ಸಿಂಧು ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
          'ಕಂದಾಯ ನಿರೀಕ್ಷಕರ ಪರಿಶೀಲನೆಯ ನಂತರ ಪಿಂಚಣಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮೆಯಾಗುತ್ತದೆ.',
        ],
        hi: [
          'आयु प्रमाण (65+), आय प्रमाण पत्र, निवास प्रमाण और बैंक पासबुक तैयार रखें।',
          'नादकचेरी / ग्राम वन केंद्र या सेवा सिंधु पर आवेदन करें।',
          'सत्यापन के बाद पेंशन सीधे बैंक खाते में आएगी।',
        ],
      },
    },
    documents: ['age_proof', 'income_certificate', 'residence_proof', 'bank_passbook'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'ss_age',
        logic: { '>=': [{ var: 'age' }, 65] },
        fields: ['age'],
        explanation: {
          en: 'Applicant is 65 years or older',
          kn: 'ಅರ್ಜಿದಾರರಿಗೆ 65 ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚು ವಯಸ್ಸಾಗಿದೆ',
          hi: 'आवेदक की आयु 65 वर्ष या अधिक है',
        },
        sourceUrl: 'https://revenue.karnataka.gov.in/124/know-more-about-directorate-of-social-security-and-pension/en',
        sourceTitle: 'Karnataka Revenue Dept — Social Security & Pensions',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'ss_income',
        logic: { '<=': [{ var: 'annual_income_inr' }, 32000] },
        fields: ['annual_income_inr'],
        explanation: {
          en: 'Annual household income is within the scheme limit (up to ₹32,000)',
          kn: 'ವಾರ್ಷಿಕ ಆದಾಯ ಯೋಜನೆಯ ಮಿತಿಯೊಳಗಿದೆ (₹32,000 ವರೆಗೆ)',
          hi: 'वार्षिक आय योजना की सीमा के भीतर है',
        },
        sourceUrl: 'https://revenue.karnataka.gov.in/124/know-more-about-directorate-of-social-security-and-pension/en',
        sourceTitle: 'Karnataka Revenue Dept — Social Security & Pensions',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: ['ignoaps-old-age-pension'],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://revenue.karnataka.gov.in/124/know-more-about-directorate-of-social-security-and-pension/en',
        title: 'Revenue Department, Govt of Karnataka — Social Security & Pension',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Sandhya Suraksha Yojane: Senior citizens aged 65 years or more who are not availing other public or private pensions receive ₹1,200 per month.',
      },
    ],
    tests: [
      {
        label: 'Eligible 65+ low-income senior',
        profile: { age: 65, annual_income_inr: 30000 },
        expectedResult: 'likely_eligible',
      },
      {
        label: 'Ineligible younger applicant',
        profile: { age: 48, annual_income_inr: 30000 },
        expectedResult: 'not_eligible',
      },
    ],
  },

  // 4. Karnataka Udyogini Scheme (Women Entrepreneurs)
  {
    slug: 'karnataka-udyogini',
    names: {
      en: 'Udyogini Scheme (Women Entrepreneurship Subsidy)',
      kn: 'ಉದ್ಯೋಗಿನಿ ಯೋಜನೆ (ಮಹಿಳಾ ಉದ್ಯಮಶೀಲತೆ ಸಬ್ಸಿಡಿ)',
      hi: 'उद्योगिनी योजना (महिला उद्यमिता सब्सिडी)',
    },
    summary: {
      en: 'Bank loan of ₹1 lakh to ₹3 lakh for women entrepreneurs in Karnataka with 30% subsidy (General) or 50% subsidy (SC/ST).',
      kn: 'ಕರ್ನಾಟಕದ ಮಹಿಳಾ ಉದ್ಯಮಿಗಳಿಗೆ ₹1 ಲಕ್ಷದಿಂದ ₹3 ಲಕ್ಷದವರೆಗೆ ಬ್ಯಾಂಕ್ ಸಾಲ ಮತ್ತು 30% (ಸಾಮಾನ್ಯ) ಅಥವಾ 50% (SC/ST) ಸಬ್ಸಿಡಿ.',
      hi: 'कर्नाटक की महिला उद्यमियों को ₹1–3 लाख तक बैंक ऋण पर 30% से 50% सब्सिडी।',
    },
    level: 'karnataka',
    department: 'Karnataka State Women’s Development Corporation (KSWDC)',
    benefitType: 'subsidy',
    valueModel: {
      kind: 'subsidy',
      statedAmountInr: 90000,
      displayLabel: {
        en: '30%–50% subsidy on loans up to ₹3,00,000 (as stated by KSWDC)',
        kn: '₹3,00,000 ವರೆಗಿನ ಸಾಲದ ಮೇಲೆ 30%–50% ಸಬ್ಸಿಡಿ (KSWDC ಪ್ರಕಾರ)',
        hi: '₹3,00,000 तक के ऋण पर 30%–50% सब्सिडी (KSWDC के अनुसार)',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://kswdc.karnataka.gov.in/21/udyogini/en',
      portalName: 'KSWDC / Seva Sindhu',
      office: 'CDPO Office (Child Development Project Officer) at Taluk level',
      helpline: '080-22164857',
      steps: {
        en: [
          'Prepare a simple project report for your tailoring, shop, or service business.',
          'Submit application via Seva Sindhu or your Taluk CDPO office with income and residence certificates.',
          'After committee approval, the bank sanctions the loan and KSWDC releases the subsidy.',
        ],
        kn: [
          'ನಿಮ್ಮ ದರ್ಜಿ ಅಂಗಡಿ ಅಥವಾ ಸಣ್ಣ ವ್ಯಾಪಾರಕ್ಕಾಗಿ ಸರಳ ಯೋಜನಾ ವರದಿ ಸಿದ್ಧಪಡಿಸಿ.',
          'ಸೇವಾ ಸಿಂಧು ಅಥವಾ ತಾಲೂಕು CDPO ಕಚೇರಿಯಲ್ಲಿ ಆದಾಯ ಮತ್ತು ನಿವಾಸ ಪ್ರಮಾಣಪತ್ರದೊಂದಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
          'ಸಮಿತಿ ಅನುಮೋದನೆಯ ನಂತರ ಬ್ಯಾಂಕ್ ಸಾಲ ಮತ್ತು KSWDC ಸಬ್ಸಿಡಿ ನೀಡುತ್ತದೆ.',
        ],
        hi: [
          'अपनी सिलाई दुकान या छोटे व्यवसाय की सरल परियोजना रिपोर्ट तैयार करें।',
          'सेवा सिंधु या तालुका CDPO कार्यालय में आय और निवास प्रमाण पत्र के साथ आवेदन करें।',
          'मंजूरी के बाद बैंक ऋण और KSWDC सब्सिडी जारी करेगा।',
        ],
      },
    },
    documents: ['aadhaar_masked', 'residence_proof', 'income_certificate', 'bank_passbook', 'business_project_report'],
    deadlines: 'Annual application window announced by KSWDC',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'ud_gender',
        logic: { '==': [{ var: 'gender' }, 'female'] },
        fields: ['gender'],
        explanation: {
          en: 'Applicant is a woman entrepreneur',
          kn: 'ಅರ್ಜಿದಾರರು ಮಹಿಳಾ ಉದ್ಯಮಿ',
          hi: 'आवेदक महिला उद्यमी हैं',
        },
        sourceUrl: 'https://kswdc.karnataka.gov.in/21/udyogini/en',
        sourceTitle: 'KSWDC — Udyogini Scheme',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'ud_age',
        logic: { and: [{ '>=': [{ var: 'age' }, 18] }, { '<=': [{ var: 'age' }, 55] }] },
        fields: ['age'],
        explanation: {
          en: 'Age is between 18 and 55 years',
          kn: 'ವಯಸ್ಸು 18 ರಿಂದ 55 ವರ್ಷಗಳ ಒಳಗಿದೆ',
          hi: 'आयु 18 से 55 वर्ष के बीच है',
        },
        sourceUrl: 'https://kswdc.karnataka.gov.in/21/udyogini/en',
        sourceTitle: 'KSWDC — Udyogini Scheme',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'ud_income',
        logic: { '<=': [{ var: 'annual_income_inr' }, 200000] },
        fields: ['annual_income_inr'],
        explanation: {
          en: 'Annual family income is below ₹1.5 lakh (General) or ₹2.0 lakh (SC/ST)',
          kn: 'ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ ₹1.5 ಲಕ್ಷ (ಸಾಮಾನ್ಯ) ಅಥವಾ ₹2.0 ಲಕ್ಷ (SC/ST) ಒಳಗಿದೆ',
          hi: 'वार्षिक पारिवारिक आय ₹1.5 लाख (सामान्य) या ₹2.0 लाख (SC/ST) से कम है',
        },
        sourceUrl: 'https://kswdc.karnataka.gov.in/21/udyogini/en',
        sourceTitle: 'KSWDC — Udyogini Scheme',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'ud_occ',
        logic: { in: [{ var: 'occupation' }, ['tailor_artisan', 'micro_business', 'street_vendor', 'homemaker', 'unemployed']] },
        fields: ['occupation'],
        explanation: {
          en: 'Intends to start or expand a self-employment business or service',
          kn: 'ಸ್ವಯಂ ಉದ್ಯೋಗ ಅಥವಾ ಸಣ್ಣ ವ್ಯಾಪಾರ ಆರಂಭಿಸಲು / ವಿಸ್ತರಿಸಲು ಇಚ್ಛಿಸುತ್ತಾರೆ',
          hi: 'स्व-रोज़गार या छोटा व्यवसाय शुरू/विस्तार करना चाहती हैं',
        },
        sourceUrl: 'https://kswdc.karnataka.gov.in/21/udyogini/en',
        sourceTitle: 'KSWDC — Udyogini Scheme',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://kswdc.karnataka.gov.in/21/udyogini/en',
        title: 'Karnataka State Women’s Development Corporation — Udyogini',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Under Udyogini, women aged 18–55 in Karnataka can avail bank loans from ₹1 lakh to ₹3 lakh with 30% subsidy (General/Special, income below ₹1.50 lakh) and 50% subsidy (SC/ST, income below ₹2.00 lakh).',
      },
    ],
    tests: [
      {
        label: 'Eligible woman tailor in Arsikere',
        profile: { gender: 'female', age: 34, annual_income_inr: 100000, occupation: 'tailor_artisan' },
        expectedResult: 'likely_eligible',
      },
      {
        label: 'Ineligible male applicant',
        profile: { gender: 'male', age: 34, annual_income_inr: 100000, occupation: 'tailor_artisan' },
        expectedResult: 'not_eligible',
      },
    ],
  },

  // 5. PM Vishwakarma (Central)
  {
    slug: 'pm-vishwakarma',
    names: {
      en: 'PM Vishwakarma Scheme (Traditional Artisans & Tailors)',
      kn: 'ಪಿಎಂ ವಿಶ್ವಕರ್ಮ ಯೋಜನೆ (ಸಾಂಪ್ರದಾಯಿಕ ಕುಶಲಕರ್ಮಿಗಳು ಮತ್ತು ದರ್ಜಿಗಳು)',
      hi: 'पीएम विश्वकर्मा योजना (पारंपरिक कारीगर और दर्ज़ी)',
    },
    summary: {
      en: '₹15,000 toolkit e-voucher, free skill training with ₹500/day stipend, and collateral-free loans up to ₹3 lakh at 5% interest for 18 traditional trades including tailors, carpenters, and blacksmiths.',
      kn: 'ದರ್ಜಿಗಳು, ಬಡಗಿಗಳು ಸೇರಿದಂತೆ 18 ಸಾಂಪ್ರದಾಯಿಕ ವೃತ್ತಿಗಳಿಗೆ ₹15,000 ಟೂಲ್‌ಕಿಟ್, ತರಬೇತಿ ಭತ್ಯೆ ಮತ್ತು 5% ಬಡ್ಡಿಯಲ್ಲಿ ₹3 ಲಕ್ಷದವರೆಗೆ ಸಾಲ.',
      hi: 'दर्ज़ी, बढ़ई सहित 18 पारंपरिक कारीगरों को ₹15,000 टूलकिट, प्रशिक्षण और 5% ब्याज पर ₹3 लाख तक का ऋण।',
    },
    level: 'central',
    department: 'Ministry of Micro, Small & Medium Enterprises (MSME)',
    benefitType: 'subsidy',
    valueModel: {
      kind: 'subsidy',
      statedAmountInr: 15000,
      displayLabel: {
        en: '₹15,000 toolkit grant + loans up to ₹3,00,000 at 5% (as stated by MSME)',
        kn: '₹15,000 ಟೂಲ್‌ಕಿಟ್ + 5% ಬಡ್ಡಿಯಲ್ಲಿ ₹3,00,000 ವರೆಗೆ ಸಾಲ',
        hi: '₹15,000 टूलकिट अनुदान + 5% पर ₹3,00,000 तक ऋण',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://pmvishwakarma.gov.in/',
      portalName: 'PM Vishwakarma Portal',
      office: 'Nearest Common Service Centre (CSC) / Grama One',
      helpline: '18002677777',
      steps: {
        en: [
          'Visit your nearest CSC with Aadhaar, ration card, and bank passbook.',
          'Register under your traditional trade (e.g., Darzi / Tailor, Carpenter, Potter).',
          'After 3-tier verification (Gram Panchayat/ULB, District, State), receive your PM Vishwakarma ID and toolkit voucher.',
        ],
        kn: [
          'ಆಧಾರ್, ಪಡಿತರ ಚೀಟಿ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್‌ನೊಂದಿಗೆ ಹತ್ತಿರದ CSC ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.',
          'ನಿಮ್ಮ ಸಾಂಪ್ರದಾಯಿಕ ವೃತ್ತಿಯಡಿ (ದರ್ಜಿ, ಬಡಗಿ ಇತ್ಯಾದಿ) ನೋಂದಾಯಿಸಿ.',
          'ಪರಿಶೀಲನೆಯ ನಂತರ ಪಿಎಂ ವಿಶ್ವಕರ್ಮ ಗುರುತಿನ ಚೀಟಿ ಮತ್ತು ಟೂಲ್‌ಕಿಟ್ ವೋಚರ್ ಪಡೆಯಿರಿ.',
        ],
        hi: [
          'आधार, राशन कार्ड और बैंक पासबुक के साथ नजदीकी CSC केंद्र जाएँ।',
          'अपने पारंपरिक व्यवसाय (दर्ज़ी, बढ़ई आदि) में पंजीकरण कराएँ।',
          'सत्यापन के बाद प्रमाण पत्र और ₹15,000 का टूलकिट वाउचर प्राप्त करें।',
        ],
      },
    },
    documents: ['aadhaar_masked', 'ration_card', 'bank_passbook'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'pmv_occ',
        logic: { '==': [{ var: 'occupation' }, 'tailor_artisan'] },
        fields: ['occupation'],
        explanation: {
          en: 'Works in one of the 18 eligible traditional artisan/craftsman trades (including tailors)',
          kn: '18 ಸಾಂಪ್ರದಾಯಿಕ ಕುಶಲಕರ್ಮಿ ವೃತ್ತಿಗಳಲ್ಲಿ ಒಂದರಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತಿದ್ದಾರೆ',
          hi: '18 पारंपरिक कारीगर व्यवसायों (दर्ज़ी सहित) में कार्यरत हैं',
        },
        sourceUrl: 'https://pmvishwakarma.gov.in/',
        sourceTitle: 'Ministry of MSME — PM Vishwakarma',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'pmv_age',
        logic: { '>=': [{ var: 'age' }, 18] },
        fields: ['age'],
        explanation: {
          en: 'Applicant is at least 18 years old',
          kn: 'ಅರ್ಜಿದಾರರಿಗೆ ಕನಿಷ್ಠ 18 ವರ್ಷ ವಯಸ್ಸಾಗಿದೆ',
          hi: 'आवेदक की आयु कम से कम 18 वर्ष है',
        },
        sourceUrl: 'https://pmvishwakarma.gov.in/',
        sourceTitle: 'Ministry of MSME — PM Vishwakarma',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: ['pmegp-msme'],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://pmvishwakarma.gov.in/',
        title: 'PM Vishwakarma Official Portal — Ministry of MSME',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Artisans aged 18+ in 18 traditional trades (including Darzi/Tailor, Carpenter, Blacksmith, Potter, Cobbler) receive ₹15,000 toolkit incentive, training stipend, and collateral-free loans up to ₹3 lakh at 5% interest.',
      },
    ],
    tests: [
      {
        label: 'Eligible tailor aged 34',
        profile: { occupation: 'tailor_artisan', age: 34 },
        expectedResult: 'likely_eligible',
      },
      {
        label: 'Ineligible student',
        profile: { occupation: 'student', age: 22 },
        expectedResult: 'not_eligible',
      },
    ],
  },

  // 6. Ayushman Bharat PM-JAY (Central + Karnataka Arogya Karnataka)
  {
    slug: 'ayushman-bharat-pmjay',
    names: {
      en: 'Ayushman Bharat — Arogya Karnataka (PM-JAY)',
      kn: 'ಆಯುಷ್ಮಾನ್ ಭಾರತ್ — ಆರೋಗ್ಯ ಕರ್ನಾಟಕ (PM-JAY)',
      hi: 'आयुष्मान भारत — आरोग्य कर्नाटक (PM-JAY)',
    },
    summary: {
      en: 'Cashless secondary and tertiary hospitalisation cover up to ₹5,00,000 per family per year for BPL/AAY households.',
      kn: 'ಬಿಪಿಎಲ್ / ಅಂತ್ಯೋದಯ ಕುಟುಂಬಗಳಿಗೆ ಪ್ರತಿ ವರ್ಷ ₹5,00,000 ವರೆಗೆ ನಗದು ರಹಿತ ಆಸ್ಪತ್ರೆ ಚಿಕಿತ್ಸಾ ವಿಮೆ.',
      hi: 'बीपीएल / अंत्योदय परिवारों को प्रति वर्ष ₹5,00,000 तक कैशलेस अस्पताल इलाज की सुविधा।',
    },
    level: 'central',
    department: 'National Health Authority & Suvarna Arogya Suraksha Trust (Karnataka)',
    benefitType: 'insurance',
    valueModel: {
      kind: 'insurance_cover',
      statedAmountInr: 500000,
      displayLabel: {
        en: 'Up to ₹5,00,000/year health cover (insurance cover, not cash)',
        kn: 'ವರ್ಷಕ್ಕೆ ₹5,00,000 ವರೆಗೆ ಆರೋಗ್ಯ ವಿಮಾ ಕವರ್ (ನಗದು ಅಲ್ಲ)',
        hi: '₹5,00,000/वर्ष तक स्वास्थ्य बीमा कवर (नकद नहीं)',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://beneficiary.nha.gov.in/',
      portalName: 'NHA Beneficiary Portal',
      office: 'Government Hospital Ayushman Mitra Desk or Grama One',
      helpline: '14555',
      steps: {
        en: [
          'Check family eligibility on beneficiary.nha.gov.in using mobile OTP and ration card.',
          'Complete e-KYC to generate your Ayushman Bharat — Arogya Karnataka card.',
          'Show the card at any empanelled government or private hospital for cashless care.',
        ],
        kn: [
          'beneficiary.nha.gov.in ನಲ್ಲಿ ಮೊಬೈಲ್ OTP ಮತ್ತು ಪಡಿತರ ಚೀಟಿ ಬಳಸಿ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ.',
          'ಇ-ಕೆವೈಸಿ ಪೂರ್ಣಗೊಳಿಸಿ ಆಯುಷ್ಮಾನ್ ಕಾರ್ಡ್ ಪಡೆಯಿರಿ.',
          'ನೋಂದಾಯಿತ ಆಸ್ಪತ್ರೆಗಳಲ್ಲಿ ನಗದು ರಹಿತ ಚಿಕಿತ್ಸೆಗೆ ಕಾರ್ಡ್ ತೋರಿಸಿ.',
        ],
        hi: [
          'beneficiary.nha.gov.in पर मोबाइल OTP और राशन कार्ड से पात्रता जाँचें।',
          'ई-केवाईसी पूरा कर आयुष्मान कार्ड डाउनलोड करें।',
          'सूचीबद्ध अस्पतालों में कैशलेस इलाज के लिए कार्ड दिखाएँ।',
        ],
      },
    },
    documents: ['ration_card', 'aadhaar_masked'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'ab_ration',
        logic: { in: [{ var: 'ration_card_type' }, ['AAY', 'BPL_PHH']] },
        fields: ['ration_card_type'],
        explanation: {
          en: 'Household holds a BPL (PHH) or Antyodaya (AAY) ration card',
          kn: 'ಕುಟುಂಬವು ಬಿಪಿಎಲ್ ಅಥವಾ ಅಂತ್ಯೋದಯ ಪಡಿತರ ಚೀಟಿ ಹೊಂದಿದೆ',
          hi: 'परिवार के पास बीपीएल या अंत्योदय राशन कार्ड है',
        },
        sourceUrl: 'https://pmjay.gov.in/',
        sourceTitle: 'National Health Authority — PM-JAY',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: [],
    sources: [
      {
        url: 'https://pmjay.gov.in/',
        title: 'Ayushman Bharat PM-JAY Official Portal',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Ayushman Bharat PM-JAY provides health cover of ₹5 lakh per family per year for secondary and tertiary care hospitalisation to eligible BPL/SECC households.',
      },
    ],
    tests: [
      { label: 'Eligible BPL family', profile: { ration_card_type: 'BPL_PHH' }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible APL family (for full BPL cover)', profile: { ration_card_type: 'APL' }, expectedResult: 'not_eligible' },
    ],
  },

  // 7. PM SVANidhi (Street Vendors)
  {
    slug: 'pm-svanidhi',
    names: {
      en: 'PM SVANidhi (Street Vendor Micro-Credit)',
      kn: 'ಪಿಎಂ ಸ್ವನಿಧಿ (ಬೀದಿಬದಿ ವ್ಯಾಪಾರಿಗಳ ಸಾಲ ಯೋಜನೆ)',
      hi: 'पीएम स्वनिधि (स्ट्रीट वेंडर माइक्रो-क्रेडिट)',
    },
    summary: {
      en: 'Collateral-free working capital loans starting at ₹10,000 (up to ₹50,000 on timely repayment) with 7% interest subsidy for urban street vendors.',
      kn: 'ನಗರದ ಬೀದಿಬದಿ ವ್ಯಾಪಾರಿಗಳಿಗೆ ₹10,000 ದಿಂದ ₹50,000 ವರೆಗೆ ಭದ್ರತೆ ರಹಿತ ಸಾಲ ಮತ್ತು 7% ಬಡ್ಡಿ ಸಬ್ಸಿಡಿ.',
      hi: 'शहरी स्ट्रीट वेंडरों को ₹10,000 से ₹50,000 तक बिना गारंटी कार्यशील पूंजी ऋण और 7% ब्याज सब्सिडी।',
    },
    level: 'central',
    department: 'Ministry of Housing & Urban Affairs (MoHUA)',
    benefitType: 'loan',
    valueModel: {
      kind: 'loan_limit',
      statedAmountInr: 50000,
      displayLabel: {
        en: 'Working capital loan ₹10,000 to ₹50,000 + 7% interest subsidy',
        kn: '₹10,000 ರಿಂದ ₹50,000 ವರೆಗೆ ಸಾಲ + 7% ಬಡ್ಡಿ ಸಬ್ಸಿಡಿ',
        hi: '₹10,000 से ₹50,000 तक ऋण + 7% ब्याज सब्सिडी',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://pmsvanidhi.mohua.gov.in/',
      portalName: 'PM SVANidhi Portal',
      office: 'Urban Local Body (Municipality / Corporation) or CSC',
      helpline: '1800111979',
      steps: {
        en: [
          'Obtain Certificate of Vending or Letter of Recommendation from your Urban Local Body.',
          'Apply online at pmsvanidhi.mohua.gov.in or at a CSC with your bank passbook.',
          'Repay on time to unlock ₹20,000 and ₹50,000 tranches plus digital cashback.',
        ],
        kn: [
          'ನಗರ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆಯಿಂದ ವ್ಯಾಪಾರ ಪ್ರಮಾಣಪತ್ರ ಅಥವಾ ಶಿಫಾರಸು ಪತ್ರ ಪಡೆಯಿರಿ.',
          'pmsvanidhi.mohua.gov.in ಅಥವಾ CSC ಕೇಂದ್ರದಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
          'ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಮರುಪಾವತಿ ಮಾಡಿ ಹೆಚ್ಚಿನ ಸಾಲ ಮತ್ತು ಬಡ್ಡಿ ಸಬ್ಸಿಡಿ ಪಡೆಯಿರಿ.',
        ],
        hi: [
          'नगर निकाय से वेंडिंग प्रमाण पत्र या अनुशंसा पत्र प्राप्त करें।',
          'pmsvanidhi.mohua.gov.in या CSC केंद्र पर आवेदन करें।',
          'समय पर भुगतान कर ₹20,000 और ₹50,000 तक का अगला ऋण पाएं।',
        ],
      },
    },
    documents: ['aadhaar_masked', 'bank_passbook', 'business_project_report'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'sva_occ',
        logic: { '==': [{ var: 'occupation' }, 'street_vendor'] },
        fields: ['occupation'],
        explanation: {
          en: 'Applicant is an active street vendor',
          kn: 'ಅರ್ಜಿದಾರರು ಬೀದಿಬದಿ ವ್ಯಾಪಾರಿ',
          hi: 'आवेदक स्ट्रीट वेंडर हैं',
        },
        sourceUrl: 'https://pmsvanidhi.mohua.gov.in/',
        sourceTitle: 'MoHUA — PM SVANidhi',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'sva_area',
        logic: { '==': [{ var: 'area_type' }, 'urban'] },
        fields: ['area_type'],
        explanation: {
          en: 'Vending in an urban or peri-urban town/city area',
          kn: 'ನಗರ ಅಥವಾ ಪಟ್ಟಣ ಪ್ರದೇಶದಲ್ಲಿ ವ್ಯಾಪಾರ ಮಾಡುತ್ತಿದ್ದಾರೆ',
          hi: 'शहरी या कस्बाई क्षेत्र में व्यवसाय करते हैं',
        },
        sourceUrl: 'https://pmsvanidhi.mohua.gov.in/',
        sourceTitle: 'MoHUA — PM SVANidhi',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://pmsvanidhi.mohua.gov.in/',
        title: 'PM SVANidhi Official Portal — MoHUA',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Urban street vendors receive collateral-free working capital loans of ₹10,000 (1st tranche), ₹20,000 (2nd), and ₹50,000 (3rd) with 7% annual interest subsidy.',
      },
    ],
    tests: [
      { label: 'Eligible urban street vendor', profile: { occupation: 'street_vendor', area_type: 'urban' }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible rural farmer', profile: { occupation: 'farmer', area_type: 'rural' }, expectedResult: 'not_eligible' },
    ],
  },

  // 8. PM Mudra Yojana (Central)
  {
    slug: 'pm-mudra-yojana',
    names: {
      en: 'PM Mudra Yojana (Shishu / Kishore / Tarun Business Loans)',
      kn: 'ಪಿಎಂ ಮುದ್ರಾ ಯೋಜನೆ (ಸಣ್ಣ ವ್ಯಾಪಾರ ಸಾಲ)',
      hi: 'पीएम मुद्रा योजना (लघु व्यवसाय ऋण)',
    },
    summary: {
      en: 'Collateral-free loans up to ₹10 lakh (Shishu up to ₹50,000, Kishore up to ₹5 lakh, Tarun up to ₹10 lakh) for non-farm small businesses.',
      kn: 'ಕೃಷಿಯೇತರ ಸಣ್ಣ ಉದ್ಯಮಗಳಿಗೆ ಭದ್ರತೆ ರಹಿತ ₹10 ಲಕ್ಷದವರೆಗೆ ಬ್ಯಾಂಕ್ ಸಾಲ.',
      hi: 'गैर-कृषि छोटे व्यवसायों के लिए बिना गारंटी ₹10 लाख तक का ऋण।',
    },
    level: 'central',
    department: 'Department of Financial Services, Ministry of Finance',
    benefitType: 'loan',
    valueModel: {
      kind: 'loan_limit',
      statedAmountInr: 1000000,
      displayLabel: {
        en: 'Business loan up to ₹10,00,000 (loan, not grant)',
        kn: '₹10,00,000 ವರೆಗೆ ವ್ಯಾಪಾರ ಸಾಲ (ಅನುದಾನ ಅಲ್ಲ)',
        hi: '₹10,00,000 तक व्यवसाय ऋण (अनुदान नहीं)',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://www.jansamarth.in/',
      portalName: 'JanSamarth Portal / Any Bank Branch',
      office: 'Nearest Public Sector Bank, Regional Rural Bank, or NBFC',
      helpline: '18001801111',
      steps: {
        en: [
          'Prepare a simple business plan and cost quotation for equipment or stock.',
          'Apply online on jansamarth.in or walk into your local bank branch with ID and bank passbook.',
          'Bank assesses viability and sanctions Shishu, Kishore, or Tarun Mudra loan without collateral.',
        ],
        kn: [
          'ನಿಮ್ಮ ವ್ಯಾಪಾರ ಯೋಜನೆ ಮತ್ತು ಉಪಕರಣದ ದರಪಟ್ಟಿ ಸಿದ್ಧಪಡಿಸಿ.',
          'jansamarth.in ನಲ್ಲಿ ಅಥವಾ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಶಾಖೆಯಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
          'ಬ್ಯಾಂಕ್ ಪರಿಶೀಲಿಸಿ ಭದ್ರತೆ ರಹಿತ ಮುದ್ರಾ ಸಾಲ ಮಂಜೂರು ಮಾಡುತ್ತದೆ.',
        ],
        hi: [
          'अपनी व्यवसाय योजना और उपकरण/स्टॉक का कोटेशन तैयार करें।',
          'jansamarth.in या नजदीकी बैंक शाखा में आवेदन करें।',
          'बैंक मूल्यांकन के बाद बिना गारंटी मुद्रा ऋण स्वीकृत करेगा।',
        ],
      },
    },
    documents: ['aadhaar_masked', 'bank_passbook', 'business_project_report'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'mudra_age',
        logic: { '>=': [{ var: 'age' }, 18] },
        fields: ['age'],
        explanation: {
          en: 'Applicant is an adult (18 years or older)',
          kn: 'ಅರ್ಜಿದಾರರಿಗೆ 18 ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚು ವಯಸ್ಸಾಗಿದೆ',
          hi: 'आवेदक की आयु 18 वर्ष या अधिक है',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/pmmy',
        sourceTitle: 'myScheme — PM Mudra Yojana',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'mudra_occ',
        logic: { in: [{ var: 'occupation' }, ['micro_business', 'tailor_artisan', 'street_vendor', 'unemployed']] },
        fields: ['occupation'],
        explanation: {
          en: 'Running or starting a non-farm micro or small enterprise',
          kn: 'ಕೃಷಿಯೇತರ ಸಣ್ಣ ಉದ್ಯಮ ನಡೆಸುತ್ತಿದ್ದಾರೆ ಅಥವಾ ಆರಂಭಿಸುತ್ತಿದ್ದಾರೆ',
          hi: 'गैर-कृषि सूक्ष्म या लघु उद्यम चलाते या शुरू करना चाहते हैं',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/pmmy',
        sourceTitle: 'myScheme — PM Mudra Yojana',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://www.myscheme.gov.in/schemes/pmmy',
        title: 'myScheme — Pradhan Mantri Mudra Yojana',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'PMMY provides collateral-free loans up to ₹10 lakh to non-corporate, non-farm small/micro enterprises through banks, RRBs, and MFIs.',
      },
    ],
    tests: [
      { label: 'Eligible small shop owner', profile: { age: 34, occupation: 'micro_business' }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible minor', profile: { age: 16, occupation: 'student' }, expectedResult: 'not_eligible' },
    ],
  },

  // 9. Karnataka Gruha Jyothi
  {
    slug: 'karnataka-gruha-jyothi',
    names: {
      en: 'Gruha Jyothi Scheme (Free Domestic Electricity)',
      kn: 'ಗೃಹ ಜ್ಯೋತಿ ಯೋಜನೆ (ಉಚಿತ ಗೃಹ ವಿದ್ಯುತ್)',
      hi: 'गृह ज्योति योजना (मुफ़्त घरेलू बिजली)',
    },
    summary: {
      en: 'Free domestic electricity up to 200 units per month (based on 12-month average + 10% buffer) for Karnataka households.',
      kn: 'ಕರ್ನಾಟಕದ ಗೃಹ ವಿದ್ಯುತ್ ಗ್ರಾಹಕರಿಗೆ ತಿಂಗಳಿಗೆ 200 ಯೂನಿಟ್ ವರೆಗೆ ಉಚಿತ ವಿದ್ಯುತ್.',
      hi: 'कर्नाटक के घरेलू उपभोक्ताओं को प्रति माह 200 यूनिट तक मुफ़्त बिजली।',
    },
    level: 'karnataka',
    department: 'Energy Department, Government of Karnataka',
    benefitType: 'subsidy',
    valueModel: {
      kind: 'service',
      statedAmountInr: null,
      displayLabel: {
        en: 'Up to 200 free electricity units/month (value depends on usage)',
        kn: 'ತಿಂಗಳಿಗೆ 200 ಯೂನಿಟ್ ವರೆಗೆ ಉಚಿತ ವಿದ್ಯುತ್',
        hi: 'प्रति माह 200 यूनिट तक मुफ़्त बिजली',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://sevasindhugs.karnataka.gov.in/',
      portalName: 'Seva Sindhu — Gruha Jyothi',
      office: 'ESCOM Office, Grama One, or Karnataka One',
      helpline: '1912',
      steps: {
        en: [
          'Keep your ESCOM electricity bill Account ID and Aadhaar ready.',
          'Register on Seva Sindhu Guarantee Portal (tenants can also register with rental agreement).',
          'Zero bill applies automatically from the next billing cycle within your 200-unit entitlement.',
        ],
        kn: [
          'ನಿಮ್ಮ ವಿದ್ಯುತ್ ಬಿಲ್ ಖಾತೆ ಸಂಖ್ಯೆ (Account ID) ಮತ್ತು ಆಧಾರ್ ಸಿದ್ಧವಾಗಿಡಿ.',
          'ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೋಂದಾಯಿಸಿ (ಬಾಡಿಗೆದಾರರೂ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು).',
          'ಮುಂದಿನ ಬಿಲ್ಲಿಂಗ್ ಅವಧಿಯಿಂದ 200 ಯೂನಿಟ್ ಒಳಗೆ ಶೂನ್ಯ ಬಿಲ್ ಸಿಗುತ್ತದೆ.',
        ],
        hi: [
          'अपने बिजली बिल का खाता नंबर और आधार तैयार रखें।',
          'सेवा सिंधु पोर्टल पर पंजीकरण करें (किरायेदार भी पात्र हैं)।',
          'अगले बिल चक्र से 200 यूनिट तक शून्य बिल लागू होगा।',
        ],
      },
    },
    documents: ['electricity_bill', 'aadhaar_masked'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'gj_district',
        logic: { '!=': [{ var: 'district' }, ''] },
        fields: ['district'],
        explanation: {
          en: 'Resident household in Karnataka with a domestic ESCOM electricity connection',
          kn: 'ಕರ್ನಾಟಕದಲ್ಲಿ ಗೃಹ ವಿದ್ಯುತ್ ಸಂಪರ್ಕ ಹೊಂದಿರುವ ಕುಟುಂಬ',
          hi: 'कर्नाटक में घरेलू बिजली कनेक्शन वाला परिवार',
        },
        sourceUrl: 'https://sevasindhu.karnataka.gov.in/Sevasindhu/English',
        sourceTitle: 'Seva Sindhu — Gruha Jyothi',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: [],
    sources: [
      {
        url: 'https://sevasindhu.karnataka.gov.in/Sevasindhu/English',
        title: 'Seva Sindhu — Gruha Jyothi Scheme',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Gruha Jyothi provides up to 200 units of free electricity per month to domestic households in Karnataka. Helpline: 1912.',
      },
    ],
    tests: [
      { label: 'Eligible Hassan household', profile: { district: 'Hassan' }, expectedResult: 'likely_eligible' },
      { label: 'Unknown district', profile: {}, expectedResult: 'need_more_info' },
    ],
  },

  // 10. Karnataka Anna Bhagya
  {
    slug: 'karnataka-anna-bhagya',
    names: {
      en: 'Anna Bhagya Scheme (Food Security)',
      kn: 'ಅನ್ನ ಭಾಗ್ಯ ಯೋಜನೆ (ಆಹಾರ ಭದ್ರತೆ)',
      hi: 'अन्न भाग्य योजना (खाद्य सुरक्षा)',
    },
    summary: {
      en: '10 kg free food grains per member per month (5 kg central NFSA + 5 kg Karnataka state / DBT equivalent) for AAY and BPL ration card holders.',
      kn: 'ಅಂತ್ಯೋದಯ ಮತ್ತು ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ ಹೊಂದಿರುವ ಪ್ರತಿ ಸದಸ್ಯರಿಗೆ ತಿಂಗಳಿಗೆ 10 ಕೆಜಿ ಉಚಿತ ಆಹಾರ ಧಾನ್ಯ.',
      hi: 'अंत्योदय और बीपीएल राशन कार्ड धारक प्रत्येक सदस्य को प्रति माह 10 किलो मुफ़्त अनाज।',
    },
    level: 'karnataka',
    department: 'Department of Food, Civil Supplies & Consumer Affairs, Karnataka',
    benefitType: 'service',
    valueModel: {
      kind: 'service',
      statedAmountInr: null,
      displayLabel: {
        en: '10 kg free food grains per person/month (as stated by the scheme)',
        kn: 'ಪ್ರತಿ ಸದಸ್ಯರಿಗೆ ತಿಂಗಳಿಗೆ 10 ಕೆಜಿ ಉಚಿತ ಆಹಾರ ಧಾನ್ಯ',
        hi: 'प्रति सदस्य 10 किलो मुफ़्त अनाज/माह',
      },
    },
    howToApply: {
      mode: 'office',
      portalUrl: 'https://ahara.kar.nic.in/',
      portalName: 'Ahara Karnataka Portal',
      office: 'Your Fair Price Shop (Ration Depot) or Taluk Food Office',
      helpline: '1967',
      steps: {
        en: [
          'Ensure e-KYC is completed for all family members on your BPL or AAY ration card.',
          'Collect monthly food grains from your Fair Price Shop; any state cash equivalent is sent via DBT.',
        ],
        kn: [
          'ನಿಮ್ಮ ಬಿಪಿಎಲ್ / ಅಂತ್ಯೋದಯ ಪಡಿತರ ಚೀಟಿಯ ಎಲ್ಲಾ ಸದಸ್ಯರ ಇ-ಕೆವೈಸಿ ಪೂರ್ಣಗೊಳಿಸಿ.',
          'ನ್ಯಾಯಬೆಲೆ ಅಂಗಡಿಯಿಂದ ಪ್ರತಿ ತಿಂಗಳು ಆಹಾರ ಧಾನ್ಯ ಪಡೆಯಿರಿ.',
        ],
        hi: [
          'अपने बीपीएल / अंत्योदय राशन कार्ड के सभी सदस्यों का ई-केवाईसी पूरा कराएँ।',
          'उचित मूल्य दुकान से हर माह अनाज प्राप्त करें।',
        ],
      },
    },
    documents: ['ration_card', 'aadhaar_masked', 'bank_passbook'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'abg_ration',
        logic: { in: [{ var: 'ration_card_type' }, ['AAY', 'BPL_PHH']] },
        fields: ['ration_card_type'],
        explanation: {
          en: 'Family holds an Antyodaya (AAY) or Priority Household (BPL/PHH) ration card',
          kn: 'ಕುಟುಂಬವು ಅಂತ್ಯೋದಯ ಅಥವಾ ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ ಹೊಂದಿದೆ',
          hi: 'परिवार के पास अंत्योदय या बीपीएल राशन कार्ड है',
        },
        sourceUrl: 'https://ahara.kar.nic.in/',
        sourceTitle: 'Ahara Karnataka — Anna Bhagya',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: [],
    sources: [
      {
        url: 'https://ahara.kar.nic.in/',
        title: 'Department of Food & Civil Supplies, Karnataka',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Anna Bhagya provides 10 kg food grains per member per month to Antyodaya (AAY) and Priority Household (PHH/BPL) ration card holders in Karnataka. Helpline: 1967.',
      },
    ],
    tests: [
      { label: 'Eligible AAY card holder', profile: { ration_card_type: 'AAY' }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible no ration card', profile: { ration_card_type: 'none' }, expectedResult: 'not_eligible' },
    ],
  },

  // 11. Karnataka Shakti Scheme
  {
    slug: 'karnataka-shakti',
    names: {
      en: 'Shakti Scheme (Free Bus Travel for Women)',
      kn: 'ಶಕ್ತಿ ಯೋಜನೆ (ಮಹಿಳೆಯರಿಗೆ ಉಚಿತ ಬಸ್ ಪ್ರಯಾಣ)',
      hi: 'शक्ति योजना (महिलाओं के लिए मुफ़्त बस यात्रा)',
    },
    summary: {
      en: 'Free travel in non-AC state road transport buses (KSRTC, BMTC, NWKRTC, KKRTC) across Karnataka for women and transgender residents.',
      kn: 'ಕರ್ನಾಟಕದ ಮಹಿಳೆಯರು ಮತ್ತು ತೃತೀಯ ಲಿಂಗಿಗಳಿಗೆ ರಾಜ್ಯ ರಸ್ತೆ ಸಾರಿಗೆ (KSRTC, BMTC ಇತ್ಯಾದಿ) ಸಾಮಾನ್ಯ ಬಸ್‌ಗಳಲ್ಲಿ ಉಚಿತ ಪ್ರಯಾಣ.',
      hi: 'कर्नाटक की महिलाओं और ट्रांसजेंडर निवासियों को राज्य की साधारण बसों में निःशुल्क यात्रा।',
    },
    level: 'karnataka',
    department: 'Transport Department, Government of Karnataka',
    benefitType: 'service',
    valueModel: {
      kind: 'service',
      statedAmountInr: null,
      displayLabel: {
        en: 'Free state bus travel within Karnataka (service benefit)',
        kn: 'ಕರ್ನಾಟಕದಾದ್ಯಂತ ಉಚಿತ ಸರ್ಕಾರಿ ಬಸ್ ಪ್ರಯಾಣ',
        hi: 'कर्नाटक में मुफ़्त सरकारी बस यात्रा',
      },
    },
    howToApply: {
      mode: 'office',
      portalUrl: 'https://sevasindhu.karnataka.gov.in/Sevasindhu/English',
      portalName: 'No prior registration required',
      office: 'Show any Karnataka address ID directly to the bus conductor',
      helpline: '1902',
      steps: {
        en: [
          'Carry any government photo ID showing a Karnataka address (Aadhaar, Voter ID, Driving Licence).',
          'Show it to the bus conductor on KSRTC, BMTC, NWKRTC, or KKRTC non-AC buses to receive a ₹0 Shakti ticket.',
        ],
        kn: [
          'ಕರ್ನಾಟಕದ ವಿಳಾಸವಿರುವ ಯಾವುದೇ ಸರ್ಕಾರಿ ಗುರುತಿನ ಚೀಟಿ ತೆಗೆದುಕೊಂಡು ಹೋಗಿ.',
          'ಬಸ್ ನಿರ್ವಾಹಕರಿಗೆ ತೋರಿಸಿ ₹0 ಶಕ್ತಿ ಟಿಕೆಟ್ ಪಡೆಯಿರಿ.',
        ],
        hi: [
          'कर्नाटक पते वाला कोई भी सरकारी फोटो पहचान पत्र साथ रखें।',
          'बस कंडक्टर को दिखाकर ₹0 शक्ति टिकट प्राप्त करें।',
        ],
      },
    },
    documents: ['aadhaar_masked', 'residence_proof'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'shakti_gender',
        logic: { in: [{ var: 'gender' }, ['female', 'other']] },
        fields: ['gender'],
        explanation: {
          en: 'Applicant is a woman or transgender resident of Karnataka',
          kn: 'ಅರ್ಜಿದಾರರು ಕರ್ನಾಟಕದ ಮಹಿಳೆ ಅಥವಾ ತೃತೀಯ ಲಿಂಗಿ ನಿವಾಸಿ',
          hi: 'आवेदक कर्नाटक की महिला या ट्रांसजेंडर निवासी हैं',
        },
        sourceUrl: 'https://sevasindhu.karnataka.gov.in/Sevasindhu/English',
        sourceTitle: 'Government of Karnataka — Shakti Scheme',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: [],
    sources: [
      {
        url: 'https://sevasindhu.karnataka.gov.in/Sevasindhu/English',
        title: 'Government of Karnataka — Shakti Free Bus Travel',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Women and gender-minority residents of Karnataka travel free on non-luxury KSRTC, BMTC, NWKRTC, and KKRTC buses within Karnataka by showing a valid photo ID.',
      },
    ],
    tests: [
      { label: 'Eligible woman resident', profile: { gender: 'female' }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible male resident', profile: { gender: 'male' }, expectedResult: 'not_eligible' },
    ],
  },

  // 12. PM Jeevan Jyoti Bima Yojana (PMJJBY)
  {
    slug: 'pm-jeevan-jyoti-bima',
    names: {
      en: 'PM Jeevan Jyoti Bima Yojana (PMJJBY Life Insurance)',
      kn: 'ಪಿಎಂ ಜೀವನ್ ಜ್ಯೋತಿ ಬಿಮಾ ಯೋಜನೆ (ಜೀವ ವಿಮೆ)',
      hi: 'पीएम जीवन ज्योति बीमा योजना (जीवन बीमा)',
    },
    summary: {
      en: '₹2,00,000 life insurance cover for death due to any reason, at ₹436 per year premium through your bank account.',
      kn: 'ವರ್ಷಕ್ಕೆ ₹436 ಪ್ರೀಮಿಯಂನಲ್ಲಿ ಯಾವುದೇ ಕಾರಣದಿಂದ ಮರಣ ಸಂಭವಿಸಿದಲ್ಲಿ ₹2,00,000 ಜೀವ ವಿಮಾ ರಕ್ಷಣೆ.',
      hi: '₹436 प्रति वर्ष प्रीमियम पर किसी भी कारण से मृत्यु होने पर ₹2,00,000 का जीवन बीमा।',
    },
    level: 'central',
    department: 'Department of Financial Services, Ministry of Finance',
    benefitType: 'insurance',
    valueModel: {
      kind: 'insurance_cover',
      statedAmountInr: 200000,
      displayLabel: {
        en: '₹2,00,000 life cover at ₹436/year (insurance cover, not cash)',
        kn: '₹436/ವರ್ಷಕ್ಕೆ ₹2,00,000 ಜೀವ ವಿಮಾ ಕವರ್ (ನಗದು ಅಲ್ಲ)',
        hi: '₹436/वर्ष पर ₹2,00,000 जीवन बीमा कवर (नकद नहीं)',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://www.jansuraksha.gov.in/',
      portalName: 'JanSuraksha Portal / Your Bank Branch',
      office: 'Your savings bank branch or Business Correspondent',
      helpline: '18001801111',
      steps: {
        en: [
          'Visit your bank branch or open net-banking / mobile banking.',
          'Submit the PMJJBY auto-debit consent form (₹436/year) and nominate a family member.',
        ],
        kn: [
          'ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಶಾಖೆಗೆ ಭೇಟಿ ನೀಡಿ ಅಥವಾ ಮೊಬೈಲ್ ಬ್ಯಾಂಕಿಂಗ್ ಬಳಸಿ.',
          'PMJJBY ಆಟೋ-ಡೆಬಿಟ್ ಫಾರ್ಮ್ (₹436/ವರ್ಷ) ನೀಡಿ ನಾಮಿನಿ ಹೆಸರಿಸಿ.',
        ],
        hi: [
          'अपनी बैंक शाखा जाएँ या मोबाइल बैंकिंग खोलें।',
          'PMJJBY फॉर्म (₹436/वर्ष) भरें और नॉमिनी दर्ज करें।',
        ],
      },
    },
    documents: ['bank_passbook', 'aadhaar_masked'],
    deadlines: 'Annual renewal (June 1 – May 31)',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'pmjjby_age',
        logic: { and: [{ '>=': [{ var: 'age' }, 18] }, { '<=': [{ var: 'age' }, 50] }] },
        fields: ['age'],
        explanation: {
          en: 'Age is between 18 and 50 years',
          kn: 'ವಯಸ್ಸು 18 ರಿಂದ 50 ವರ್ಷಗಳ ಒಳಗಿದೆ',
          hi: 'आयु 18 से 50 वर्ष के बीच है',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/pmjjby',
        sourceTitle: 'myScheme — PMJJBY',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://www.myscheme.gov.in/schemes/pmjjby',
        title: 'myScheme — Pradhan Mantri Jeevan Jyoti Bima Yojana',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'PMJJBY offers ₹2 lakh life insurance cover for people aged 18 to 50 with a savings bank account at an annual premium of ₹436.',
      },
    ],
    tests: [
      { label: 'Eligible 34-year-old', profile: { age: 34 }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible 65-year-old', profile: { age: 65 }, expectedResult: 'not_eligible' },
    ],
  },

  // 13. PM Suraksha Bima Yojana (PMSBY)
  {
    slug: 'pm-suraksha-bima',
    names: {
      en: 'PM Suraksha Bima Yojana (PMSBY Accident Insurance)',
      kn: 'ಪಿಎಂ ಸುರಕ್ಷಾ ಬಿಮಾ ಯೋಜನೆ (ಅಪಘಾತ ವಿಮೆ)',
      hi: 'पीएम सुरक्षा बीमा योजना (दुर्घटना बीमा)',
    },
    summary: {
      en: '₹2,00,000 accidental death and full disability cover (₹1 lakh partial disability) for just ₹20 per year.',
      kn: 'ವರ್ಷಕ್ಕೆ ಕೇವಲ ₹20 ಪ್ರೀಮಿಯಂನಲ್ಲಿ ₹2,00,000 ಅಪಘಾತ ವಿಮಾ ರಕ್ಷಣೆ.',
      hi: 'केवल ₹20 प्रति वर्ष प्रीमियम पर ₹2,00,000 दुर्घटना बीमा।',
    },
    level: 'central',
    department: 'Department of Financial Services, Ministry of Finance',
    benefitType: 'insurance',
    valueModel: {
      kind: 'insurance_cover',
      statedAmountInr: 200000,
      displayLabel: {
        en: '₹2,00,000 accident cover at ₹20/year (insurance cover, not cash)',
        kn: '₹20/ವರ್ಷಕ್ಕೆ ₹2,00,000 ಅಪಘಾತ ವಿಮಾ ಕವರ್ (ನಗದು ಅಲ್ಲ)',
        hi: '₹20/वर्ष पर ₹2,00,000 दुर्घटना बीमा कवर (नकद नहीं)',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://www.jansuraksha.gov.in/',
      portalName: 'JanSuraksha Portal / Your Bank Branch',
      office: 'Your savings bank branch',
      helpline: '18001801111',
      steps: {
        en: [
          'Ask your bank branch or Bank Mitra for the PMSBY enrolment form.',
          'Enable ₹20/year auto-debit and add your nominee details.',
        ],
        kn: [
          'ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಶಾಖೆಯಲ್ಲಿ PMSBY ನೋಂದಣಿ ಫಾರ್ಮ್ ಕೇಳಿ.',
          'ವರ್ಷಕ್ಕೆ ₹20 ಆಟೋ-ಡೆಬಿಟ್ ಮತ್ತು ನಾಮಿನಿ ವಿವರ ನೀಡಿ.',
        ],
        hi: [
          'अपनी बैंक शाखा में PMSBY नामांकन फॉर्म भरें।',
          '₹20/वर्ष ऑटो-डेबिट और नॉमिनी विवरण दर्ज करें।',
        ],
      },
    },
    documents: ['bank_passbook', 'aadhaar_masked'],
    deadlines: 'Annual renewal (June 1 – May 31)',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'pmsby_age',
        logic: { and: [{ '>=': [{ var: 'age' }, 18] }, { '<=': [{ var: 'age' }, 70] }] },
        fields: ['age'],
        explanation: {
          en: 'Age is between 18 and 70 years',
          kn: 'ವಯಸ್ಸು 18 ರಿಂದ 70 ವರ್ಷಗಳ ಒಳಗಿದೆ',
          hi: 'आयु 18 से 70 वर्ष के बीच है',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/pmsby',
        sourceTitle: 'myScheme — PMSBY',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://www.myscheme.gov.in/schemes/pmsby',
        title: 'myScheme — Pradhan Mantri Suraksha Bima Yojana',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'PMSBY provides accidental death and disability cover of ₹2 lakh for citizens aged 18 to 70 with a bank account at a premium of ₹20 per annum.',
      },
    ],
    tests: [
      { label: 'Eligible 48-year-old', profile: { age: 48 }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible 16-year-old', profile: { age: 16 }, expectedResult: 'not_eligible' },
    ],
  },

  // 14. Atal Pension Yojana (APY)
  {
    slug: 'atal-pension-yojana',
    names: {
      en: 'Atal Pension Yojana (Guaranteed Pension at 60)',
      kn: 'ಅಟಲ್ ಪಿಂಚಣಿ ಯೋಜನೆ (60 ವರ್ಷದ ನಂತರ ಖಚಿತ ಪಿಂಚಣಿ)',
      hi: 'अटल पेंशन योजना (60 वर्ष पर गारंटीड पेंशन)',
    },
    summary: {
      en: 'Guaranteed monthly pension of ₹1,000 to ₹5,000 after age 60 for non-taxpaying citizens aged 18–40.',
      kn: '18–40 ವರ್ಷದ ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿಸದ ನಾಗರಿಕರಿಗೆ 60 ವರ್ಷದ ನಂತರ ತಿಂಗಳಿಗೆ ₹1,000 ದಿಂದ ₹5,000 ಖಚಿತ ಪಿಂಚಣಿ.',
      hi: '18–40 वर्ष के गैर-आयकरदाता नागरिकों को 60 वर्ष के बाद ₹1,000 से ₹5,000 मासिक गारंटीड पेंशन।',
    },
    level: 'central',
    department: 'PFRDA, Ministry of Finance',
    benefitType: 'pension',
    valueModel: {
      kind: 'pension_yearly',
      statedAmountInr: 60000,
      displayLabel: {
        en: '₹12,000 to ₹60,000/year pension after age 60 (contributory)',
        kn: '60 ವರ್ಷದ ನಂತರ ವರ್ಷಕ್ಕೆ ₹12,000–₹60,000 ಪಿಂಚಣಿ',
        hi: '60 वर्ष के बाद ₹12,000–₹60,000/वर्ष पेंशन',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://enps.nsdl.com/eNPS/NationalPensionSystem.html',
      portalName: 'eNPS / Your Bank Branch',
      office: 'Your savings bank or post office branch',
      helpline: '1800110069',
      steps: {
        en: [
          'Visit your bank branch or post office with your savings account passbook.',
          'Choose your target monthly pension slab (₹1,000 to ₹5,000) and set up monthly auto-debit.',
        ],
        kn: [
          'ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಅಥವಾ ಅಂಚೆ ಕಚೇರಿಗೆ ಪಾಸ್‌ಬುಕ್‌ನೊಂದಿಗೆ ಭೇಟಿ ನೀಡಿ.',
          '₹1,000 ರಿಂದ ₹5,000 ಪಿಂಚಣಿ ಆಯ್ಕೆ ಮಾಡಿ ಮಾಸಿಕ ಆಟೋ-ಡೆಬಿಟ್ ಆರಂಭಿಸಿ.',
        ],
        hi: [
          'अपनी बैंक शाखा या डाकघर में पासबुक लेकर जाएँ।',
          '₹1,000 से ₹5,000 मासिक पेंशन स्लैब चुनें और ऑटो-डेबिट सेट करें।',
        ],
      },
    },
    documents: ['bank_passbook', 'aadhaar_masked'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'apy_age',
        logic: { and: [{ '>=': [{ var: 'age' }, 18] }, { '<=': [{ var: 'age' }, 40] }] },
        fields: ['age'],
        explanation: {
          en: 'Age is between 18 and 40 years',
          kn: 'ವಯಸ್ಸು 18 ರಿಂದ 40 ವರ್ಷಗಳ ಒಳಗಿದೆ',
          hi: 'आयु 18 से 40 वर्ष के बीच है',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/apy',
        sourceTitle: 'myScheme — Atal Pension Yojana',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'apy_no_tax',
        logic: { '==': [{ var: 'is_income_tax_payer' }, false] },
        fields: ['is_income_tax_payer'],
        explanation: {
          en: 'Applicant is not an Income Tax payer (required since Oct 2022)',
          kn: 'ಅರ್ಜಿದಾರರು ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರಲ್ಲ',
          hi: 'आवेदक आयकर दाता नहीं हैं',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/apy',
        sourceTitle: 'myScheme — Atal Pension Yojana',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://www.myscheme.gov.in/schemes/apy',
        title: 'myScheme — Atal Pension Yojana',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Atal Pension Yojana is open to citizens aged 18–40 who are not income tax payers, providing guaranteed pension of ₹1,000–₹5,000 per month from age 60.',
      },
    ],
    tests: [
      { label: 'Eligible 34-year-old non-taxpayer', profile: { age: 34, is_income_tax_payer: false }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible taxpayer', profile: { age: 34, is_income_tax_payer: true }, expectedResult: 'not_eligible' },
    ],
  },

  // 15. PM Awas Yojana — Gramin (Rural Housing)
  {
    slug: 'pm-awas-yojana-gramin',
    names: {
      en: 'PM Awas Yojana — Gramin (Rural Housing Assistance)',
      kn: 'ಪಿಎಂ ಆವಾಸ್ ಯೋಜನೆ — ಗ್ರಾಮೀಣ (ಮನೆ ನಿರ್ಮಾಣ ನೆರವು)',
      hi: 'पीएम आवास योजना — ग्रामीण (आवास सहायता)',
    },
    summary: {
      en: '₹1,20,000 financial assistance in plains (₹1,30,000 in hilly areas) for rural families without a pucca house.',
      kn: 'ಪಕ್ಕಾ ಮನೆ ಇಲ್ಲದ ಗ್ರಾಮೀಣ ಕುಟುಂಬಗಳಿಗೆ ಮನೆ ನಿರ್ಮಾಣಕ್ಕೆ ₹1,20,000 ನೆರವು.',
      hi: 'बिना पक्के मकान वाले ग्रामीण परिवारों को घर निर्माण के लिए ₹1,20,000 की सहायता।',
    },
    level: 'central',
    department: 'Ministry of Rural Development & Rajiv Gandhi Housing Corp (Karnataka)',
    benefitType: 'subsidy',
    valueModel: {
      kind: 'subsidy',
      statedAmountInr: 120000,
      displayLabel: {
        en: '₹1,20,000 housing grant (one-time, as stated by PMAY-G)',
        kn: '₹1,20,000 ಮನೆ ನಿರ್ಮಾಣ ಅನುದಾನ (ಒಮ್ಮೆ ಮಾತ್ರ)',
        hi: '₹1,20,000 आवास अनुदान (एकमुश्त)',
      },
    },
    howToApply: {
      mode: 'office',
      portalUrl: 'https://pmayg.nic.in/',
      portalName: 'PMAY-G Portal / Gram Panchayat',
      office: 'Your Gram Panchayat Office (Panchayat Development Officer)',
      helpline: '1800116446',
      steps: {
        en: [
          'Check if your family is on the Gram Sabha Awaas+ / SECC priority list.',
          'Submit ration card, Aadhaar, and bank passbook to your Gram Panchayat PDO.',
        ],
        kn: [
          'ಗ್ರಾಮ ಸಭೆಯ ಆವಾಸ್+ ಪಟ್ಟಿಯಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರು ಇದೆಯೇ ಪರಿಶೀಲಿಸಿ.',
          'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ PDO ಗೆ ಪಡಿತರ ಚೀಟಿ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಸಲ್ಲಿಸಿ.',
        ],
        hi: [
          'ग्राम सभा की आवास+ सूची में अपना नाम जाँचें।',
          'ग्राम पंचायत कार्यालय में राशन कार्ड और बैंक पासबुक जमा करें।',
        ],
      },
    },
    documents: ['ration_card', 'aadhaar_masked', 'bank_passbook', 'residence_proof'],
    deadlines: 'Selected through Gram Sabha priority list',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'pmayg_rural',
        logic: { '==': [{ var: 'area_type' }, 'rural'] },
        fields: ['area_type'],
        explanation: {
          en: 'Family lives in a rural village area',
          kn: 'ಕುಟುಂಬವು ಗ್ರಾಮೀಣ ಪ್ರದೇಶದಲ್ಲಿ ವಾಸಿಸುತ್ತದೆ',
          hi: 'परिवार ग्रामीण क्षेत्र में रहता है',
        },
        sourceUrl: 'https://pmayg.nic.in/',
        sourceTitle: 'Ministry of Rural Development — PMAY-G',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'pmayg_nopucca',
        logic: { '==': [{ var: 'has_pucca_house' }, false] },
        fields: ['has_pucca_house'],
        explanation: {
          en: 'Family does not already own a pucca (permanent) house',
          kn: 'ಕುಟುಂಬಕ್ಕೆ ಈಗಾಗಲೇ ಪಕ್ಕಾ ಮನೆ ಇಲ್ಲ',
          hi: 'परिवार के पास पहले से पक्का मकान नहीं है',
        },
        sourceUrl: 'https://pmayg.nic.in/',
        sourceTitle: 'Ministry of Rural Development — PMAY-G',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://pmayg.nic.in/',
        title: 'Pradhan Mantri Awaas Yojana — Gramin',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'PMAY-G provides ₹1.20 lakh assistance in plain areas to houseless rural families or those living in kutcha/dilapidated houses.',
      },
    ],
    tests: [
      { label: 'Eligible rural family without pucca house', profile: { area_type: 'rural', has_pucca_house: false }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible family with pucca house', profile: { area_type: 'rural', has_pucca_house: true }, expectedResult: 'not_eligible' },
    ],
  },

  // 16. Sukanya Samriddhi Yojana (SSY)
  {
    slug: 'sukanya-samriddhi-yojana',
    names: {
      en: 'Sukanya Samriddhi Yojana (Girl Child Savings)',
      kn: 'ಸುಕನ್ಯಾ ಸಮೃದ್ಧಿ ಯೋಜನೆ (ಹೆಣ್ಣು ಮಗುವಿನ ಉಳಿತಾಯ)',
      hi: 'सुकन्या समृद्धि योजना (बालिका बचत योजना)',
    },
    summary: {
      en: 'Government-backed high-interest savings account for parents of a girl child under 10 years, with tax-free maturity for education and marriage.',
      kn: '10 ವರ್ಷದೊಳಗಿನ ಹೆಣ್ಣು ಮಗುವಿನ ಪೋಷಕರಿಗೆ ಸರ್ಕಾರಿ ಬೆಂಬಲಿತ ಹೆಚ್ಚಿನ ಬಡ್ಡಿ ಉಳಿತಾಯ ಖಾತೆ.',
      hi: '10 वर्ष से कम उम्र की बेटी के माता-पिता के लिए सरकार समर्थित उच्च ब्याज बचत खाता।',
    },
    level: 'central',
    department: 'Department of Posts & Ministry of Finance',
    benefitType: 'service',
    valueModel: {
      kind: 'service',
      statedAmountInr: null,
      displayLabel: {
        en: 'High-interest government savings scheme (open from ₹250/year)',
        kn: 'ಹೆಚ್ಚಿನ ಬಡ್ಡಿಯ ಸರ್ಕಾರಿ ಉಳಿತಾಯ ಖಾತೆ (ವರ್ಷಕ್ಕೆ ₹250 ರಿಂದ ಆರಂಭ)',
        hi: 'उच्च ब्याज सरकारी बचत खाता (₹250/वर्ष से शुरू)',
      },
    },
    howToApply: {
      mode: 'office',
      portalUrl: 'https://www.indiapost.gov.in/',
      portalName: 'India Post / Authorised Bank Branch',
      office: 'Nearest Post Office or Nationalised Bank Branch',
      helpline: '18002666868',
      steps: {
        en: [
          'Visit your nearest Post Office or bank branch with the girl child’s birth certificate and parent ID.',
          'Open the SSY account with an initial deposit of ₹250 or more.',
        ],
        kn: [
          'ಹೆಣ್ಣು ಮಗುವಿನ ಜನನ ಪ್ರಮಾಣಪತ್ರ ಮತ್ತು ಪೋಷಕರ ಗುರುತಿನ ಚೀಟಿಯೊಂದಿಗೆ ಅಂಚೆ ಕಚೇರಿ ಅಥವಾ ಬ್ಯಾಂಕ್‌ಗೆ ಭೇಟಿ ನೀಡಿ.',
          'ಕನಿಷ್ಠ ₹250 ಠೇವಣಿಯೊಂದಿಗೆ ಸುಕನ್ಯಾ ಸಮೃದ್ಧಿ ಖಾತೆ ತೆರೆಯಿರಿ.',
        ],
        hi: [
          'बेटी के जन्म प्रमाण पत्र और अभिभावक पहचान पत्र के साथ डाकघर या बैंक जाएँ।',
          'कम से कम ₹250 जमा करके सुकन्या समृद्धि खाता खुलवाएँ।',
        ],
      },
    },
    documents: ['age_proof', 'aadhaar_masked'],
    deadlines: 'Before the girl child turns 10',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'ssy_girl',
        logic: { '==': [{ var: 'has_girl_child_under_10' }, true] },
        fields: ['has_girl_child_under_10'],
        explanation: {
          en: 'Parent or legal guardian of a girl child aged under 10 years',
          kn: '10 ವರ್ಷಕ್ಕಿಂತ ಕಡಿಮೆ ವಯಸ್ಸಿನ ಹೆಣ್ಣು ಮಗುವಿನ ಪೋಷಕರು',
          hi: '10 वर्ष से कम उम्र की बेटी के माता-पिता या अभिभावक',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/ssy',
        sourceTitle: 'myScheme — Sukanya Samriddhi Yojana',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: [],
    sources: [
      {
        url: 'https://www.myscheme.gov.in/schemes/ssy',
        title: 'myScheme — Sukanya Samriddhi Yojana',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Parents or legal guardians of a girl child below age 10 can open a Sukanya Samriddhi Account at any post office or authorised bank starting with ₹250.',
      },
    ],
    tests: [
      { label: 'Eligible parent of daughter under 10', profile: { has_girl_child_under_10: true }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible without daughter under 10', profile: { has_girl_child_under_10: false }, expectedResult: 'not_eligible' },
    ],
  },

  // 17. Karnataka Disabled Pension Scheme
  {
    slug: 'karnataka-disability-pension',
    names: {
      en: 'Karnataka Disability Pension Scheme',
      kn: 'ಕರ್ನಾಟಕ ಅಂಗವಿಕಲರ ಪಿಂಚಣಿ ಯೋಜನೆ',
      hi: 'कर्नाटक दिव्यांग पेंशन योजना',
    },
    summary: {
      en: 'Monthly pension of ₹800 (40%–74% disability) or ₹1,400 (75%+ disability) for BPL residents of Karnataka.',
      kn: '40%–74% ಅಂಗವೈಕಲ್ಯಕ್ಕೆ ತಿಂಗಳಿಗೆ ₹800 ಮತ್ತು 75%+ ಅಂಗವೈಕಲ್ಯಕ್ಕೆ ₹1,400 ಮಾಸಿಕ ಪಿಂಚಣಿ.',
      hi: 'कर्नाटक के बीपीएल दिव्यांग निवासियों को ₹800 से ₹1,400 मासिक पेंशन।',
    },
    level: 'karnataka',
    department: 'Directorate of Social Security & Pensions, Revenue Department, Karnataka',
    benefitType: 'pension',
    valueModel: {
      kind: 'pension_yearly',
      statedAmountInr: 9600,
      displayLabel: {
        en: '₹9,600 to ₹16,800 a year (₹800–₹1,400/month, as stated by Revenue Dept)',
        kn: 'ವರ್ಷಕ್ಕೆ ₹9,600–₹16,800 (ತಿಂಗಳಿಗೆ ₹800–₹1,400)',
        hi: '₹9,600 से ₹16,800 प्रति वर्ष (₹800–₹1,400/माह)',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://sevasindhu.karnataka.gov.in/',
      portalName: 'Seva Sindhu / Nadakacheri',
      office: 'Nadakacheri / Atalji Janasnehi Kendra',
      helpline: '155245',
      steps: {
        en: [
          'Keep your UDID / Medical Board Disability Certificate (40%+) and BPL ration card ready.',
          'Apply at your nearest Nadakacheri or on Seva Sindhu.',
        ],
        kn: [
          'ನಿಮ್ಮ UDID / 40%+ ಅಂಗವಿಕಲರ ಪ್ರಮಾಣಪತ್ರ ಮತ್ತು ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ ಸಿದ್ಧವಾಗಿಡಿ.',
          'ನಾಡಕಚೇರಿ ಅಥವಾ ಸೇವಾ ಸಿಂಧು ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
        ],
        hi: [
          'अपना UDID / 40%+ दिव्यांगता प्रमाण पत्र और बीपीएल राशन कार्ड तैयार रखें।',
          'नादकचेरी या सेवा सिंधु पर आवेदन करें।',
        ],
      },
    },
    documents: ['udid_disability', 'ration_card', 'bank_passbook', 'residence_proof'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'dp_udid',
        logic: { '==': [{ var: 'has_disability' }, 'yes_40_plus'] },
        fields: ['has_disability'],
        explanation: {
          en: 'Certified disability of 40% or above (UDID / Medical Board)',
          kn: '40% ಅಥವಾ ಹೆಚ್ಚಿನ ಪ್ರಮಾಣೀಕೃತ ಅಂಗವೈಕಲ್ಯ',
          hi: '40% या अधिक प्रमाणित दिव्यांगता',
        },
        sourceUrl: 'https://revenue.karnataka.gov.in/124/know-more-about-directorate-of-social-security-and-pension/en',
        sourceTitle: 'Karnataka Revenue Dept — Disabled Pension',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'dp_bpl',
        logic: { in: [{ var: 'ration_card_type' }, ['AAY', 'BPL_PHH']] },
        fields: ['ration_card_type'],
        explanation: {
          en: 'Belongs to a BPL / Antyodaya household',
          kn: 'ಬಿಪಿಎಲ್ / ಅಂತ್ಯೋದಯ ಕುಟುಂಬಕ್ಕೆ ಸೇರಿದವರು',
          hi: 'बीपीएल / अंत्योदय परिवार से संबंधित हैं',
        },
        sourceUrl: 'https://revenue.karnataka.gov.in/124/know-more-about-directorate-of-social-security-and-pension/en',
        sourceTitle: 'Karnataka Revenue Dept — Disabled Pension',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://revenue.karnataka.gov.in/124/know-more-about-directorate-of-social-security-and-pension/en',
        title: 'Karnataka Revenue Department — Disabled Pension Scheme',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Persons with 40% and above disability from BPL families receive ₹800/month (₹1,400/month for 75%+ disability).',
      },
    ],
    tests: [
      { label: 'Eligible BPL person with 40%+ disability', profile: { has_disability: 'yes_40_plus', ration_card_type: 'BPL_PHH' }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible without disability', profile: { has_disability: 'no', ration_card_type: 'BPL_PHH' }, expectedResult: 'not_eligible' },
    ],
  },

  // 18. Stand-Up India (SC/ST & Women Entrepreneurs)
  {
    slug: 'stand-up-india',
    names: {
      en: 'Stand-Up India Scheme (Greenfield Enterprise Loans)',
      kn: 'ಸ್ಟ್ಯಾಂಡ್-ಅಪ್ ಇಂಡಿಯಾ ಯೋಜನೆ (ಹೊಸ ಉದ್ಯಮ ಸಾಲ)',
      hi: 'स्टैंड-अप इंडिया योजना (ग्रीनफील्ड उद्यम ऋण)',
    },
    summary: {
      en: 'Composite bank loans between ₹10 lakh and ₹1 crore for setting up a new (greenfield) manufacturing, service, or trading business by women or SC/ST entrepreneurs.',
      kn: 'ಮಹಿಳೆಯರು ಅಥವಾ SC/ST ಉದ್ಯಮಿಗಳಿಗೆ ಹೊಸ ಉದ್ಯಮ ಆರಂಭಿಸಲು ₹10 ಲಕ್ಷದಿಂದ ₹1 ಕೋಟಿವರೆಗೆ ಬ್ಯಾಂಕ್ ಸಾಲ.',
      hi: 'महिलाओं या SC/ST उद्यमियों को नया व्यवसाय शुरू करने के लिए ₹10 लाख से ₹1 करोड़ तक का बैंक ऋण।',
    },
    level: 'central',
    department: 'Department of Financial Services, Ministry of Finance',
    benefitType: 'loan',
    valueModel: {
      kind: 'loan_limit',
      statedAmountInr: 1000000,
      displayLabel: {
        en: 'Bank loan ₹10,00,000 to ₹1,00,00,000 (loan, not grant)',
        kn: '₹10,00,000 ರಿಂದ ₹1,00,00,000 ವರೆಗೆ ಬ್ಯಾಂಕ್ ಸಾಲ',
        hi: '₹10,00,000 से ₹1,00,00,000 तक बैंक ऋण',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://www.standupmitra.in/',
      portalName: 'Stand-Up Mitra Portal',
      office: 'Nearest Scheduled Commercial Bank branch',
      helpline: '18001801111',
      steps: {
        en: [
          'Register on standupmitra.in or visit your bank branch with your project report.',
          'Confirm at least 51% shareholding is held by a woman or SC/ST entrepreneur.',
        ],
        kn: [
          'standupmitra.in ನಲ್ಲಿ ನೋಂದಾಯಿಸಿ ಅಥವಾ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಶಾಖೆಗೆ ಯೋಜನಾ ವರದಿಯೊಂದಿಗೆ ಭೇಟಿ ನೀಡಿ.',
          'ಕನಿಷ್ಠ 51% ಪಾಲುದಾರಿಕೆ ಮಹಿಳೆ ಅಥವಾ SC/ST ಉದ್ಯಮಿಯ ಹೆಸರಿನಲ್ಲಿರಬೇಕು.',
        ],
        hi: [
          'standupmitra.in पर पंजीकरण करें या अपनी बैंक शाखा जाएँ।',
          'कम से कम 51% हिस्सेदारी महिला या SC/ST उद्यमी के पास होनी चाहिए।',
        ],
      },
    },
    documents: ['aadhaar_masked', 'bank_passbook', 'business_project_report', 'caste_certificate'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'sui_age',
        logic: { '>=': [{ var: 'age' }, 18] },
        fields: ['age'],
        explanation: {
          en: 'Applicant is 18 years or older',
          kn: 'ಅರ್ಜಿದಾರರಿಗೆ 18 ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚು ವಯಸ್ಸಾಗಿದೆ',
          hi: 'आवेदक की आयु 18 वर्ष या अधिक है',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/sui',
        sourceTitle: 'myScheme — Stand-Up India',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'sui_group',
        logic: {
          or: [
            { '==': [{ var: 'gender' }, 'female'] },
            { in: [{ var: 'social_category' }, ['SC', 'ST']] },
          ],
        },
        fields: ['gender', 'social_category'],
        explanation: {
          en: 'Entrepreneur is a woman or belongs to Scheduled Caste (SC) / Scheduled Tribe (ST)',
          kn: 'ಉದ್ಯಮಿ ಮಹಿಳೆ ಅಥವಾ SC / ST ವರ್ಗಕ್ಕೆ ಸೇರಿದವರು',
          hi: 'उद्यमी महिला हैं या SC / ST वर्ग से हैं',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/sui',
        sourceTitle: 'myScheme — Stand-Up India',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'sui_occ',
        logic: { in: [{ var: 'occupation' }, ['micro_business', 'tailor_artisan', 'unemployed']] },
        fields: ['occupation'],
        explanation: {
          en: 'Setting up a greenfield enterprise in manufacturing, services, or trading',
          kn: 'ಹೊಸ ಉತ್ಪಾದನೆ, ಸೇವೆ ಅಥವಾ ವ್ಯಾಪಾರ ಉದ್ಯಮ ಆರಂಭಿಸುತ್ತಿದ್ದಾರೆ',
          hi: 'नया विनिर्माण, सेवा या व्यापार उद्यम शुरू कर रहे हैं',
        },
        sourceUrl: 'https://www.myscheme.gov.in/schemes/sui',
        sourceTitle: 'myScheme — Stand-Up India',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://www.myscheme.gov.in/schemes/sui',
        title: 'myScheme — Stand-Up India',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Stand-Up India facilitates bank loans between ₹10 lakh and ₹1 crore to at least one SC/ST borrower and at least one woman borrower per bank branch for a greenfield enterprise.',
      },
    ],
    tests: [
      { label: 'Eligible woman business owner', profile: { age: 34, gender: 'female', social_category: 'General', occupation: 'micro_business' }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible General-category male student', profile: { age: 22, gender: 'male', social_category: 'General', occupation: 'student' }, expectedResult: 'not_eligible' },
    ],
  },

  // 19. PMEGP (Prime Minister's Employment Generation Programme)
  {
    slug: 'pmegp-msme',
    names: {
      en: 'PMEGP (Employment Generation Subsidy)',
      kn: 'ಪಿಎಂಇಜಿಪಿ (ಉದ್ಯೋಗ ಸೃಷ್ಟಿ ಸಬ್ಸಿಡಿ ಯೋಜನೆ)',
      hi: 'पीएमईजीपी (रोज़गार सृजन सब्सिडी योजना)',
    },
    summary: {
      en: '15% to 35% government margin-money subsidy on bank loans for setting up new micro enterprises (no income ceiling).',
      kn: 'ಹೊಸ ಸೂಕ್ಷ್ಮ ಉದ್ಯಮ ಆರಂಭಿಸಲು ಬ್ಯಾಂಕ್ ಸಾಲದ ಮೇಲೆ 15% ರಿಂದ 35% ಸರ್ಕಾರಿ ಸಬ್ಸಿಡಿ (ಆದಾಯ ಮಿತಿ ಇಲ್ಲ).',
      hi: 'नए सूक्ष्म उद्यम स्थापित करने पर बैंक ऋण पर 15% से 35% सरकारी सब्सिडी (कोई आय सीमा नहीं)।',
    },
    level: 'central',
    department: 'Ministry of Micro, Small & Medium Enterprises (KVIC)',
    benefitType: 'subsidy',
    valueModel: {
      kind: 'subsidy',
      statedAmountInr: 175000,
      displayLabel: {
        en: '15%–35% margin-money subsidy on new enterprise loans (as stated by KVIC)',
        kn: 'ಹೊಸ ಉದ್ಯಮ ಸಾಲದ ಮೇಲೆ 15%–35% ಸಬ್ಸಿಡಿ',
        hi: 'नए उद्यम ऋण पर 15%–35% सब्सिडी',
      },
    },
    howToApply: {
      mode: 'portal',
      portalUrl: 'https://www.kviconline.gov.in/pmegpeportal/',
      portalName: 'KVIC PMEGP e-Portal',
      office: 'District Industries Centre (DIC) or KVIC Office',
      helpline: '180030000034',
      steps: {
        en: [
          'Register on kviconline.gov.in/pmegpeportal with your project report and ID.',
          'Select your financing bank branch; after loan sanction, complete short EDP training.',
        ],
        kn: [
          'kviconline.gov.in/pmegpeportal ನಲ್ಲಿ ಯೋಜನಾ ವರದಿಯೊಂದಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
          'ಬ್ಯಾಂಕ್ ಆಯ್ಕೆ ಮಾಡಿ, ಸಾಲ ಮಂಜೂರಾದ ನಂತರ EDP ತರಬೇತಿ ಪೂರ್ಣಗೊಳಿಸಿ.',
        ],
        hi: [
          'kviconline.gov.in/pmegpeportal पर प्रोजेक्ट रिपोर्ट के साथ आवेदन करें।',
          'बैंक चुनें और ऋण मंजूरी के बाद संक्षिप्त EDP प्रशिक्षण पूरा करें।',
        ],
      },
    },
    documents: ['aadhaar_masked', 'bank_passbook', 'business_project_report'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'pmegp_age',
        logic: { '>=': [{ var: 'age' }, 18] },
        fields: ['age'],
        explanation: {
          en: 'Applicant is above 18 years of age (no income ceiling)',
          kn: 'ಅರ್ಜಿದಾರರಿಗೆ 18 ವರ್ಷಕ್ಕಿಂತ ಹೆಚ್ಚು ವಯಸ್ಸಾಗಿದೆ (ಆದಾಯ ಮಿತಿ ಇಲ್ಲ)',
          hi: 'आवेदक की आयु 18 वर्ष से अधिक है (कोई आय सीमा नहीं)',
        },
        sourceUrl: 'https://pmegp.msme.gov.in/',
        sourceTitle: 'Ministry of MSME — PMEGP',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'pmegp_occ',
        logic: { in: [{ var: 'occupation' }, ['micro_business', 'tailor_artisan', 'unemployed']] },
        fields: ['occupation'],
        explanation: {
          en: 'Setting up a new micro enterprise in manufacturing or services',
          kn: 'ಹೊಸ ಸೂಕ್ಷ್ಮ ಉದ್ಯಮ ಆರಂಭಿಸುತ್ತಿದ್ದಾರೆ',
          hi: 'नया सूक्ष्म उद्यम स्थापित कर रहे हैं',
        },
        sourceUrl: 'https://pmegp.msme.gov.in/',
        sourceTitle: 'Ministry of MSME — PMEGP',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: ['pm-vishwakarma'],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://pmegp.msme.gov.in/',
        title: 'PMEGP Official Portal — Ministry of MSME',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Any individual above 18 years of age is eligible with no income ceiling to set up a new micro enterprise under PMEGP with 15%–35% margin money subsidy.',
      },
    ],
    tests: [
      { label: 'Eligible entrepreneur aged 28', profile: { age: 28, occupation: 'micro_business' }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible minor', profile: { age: 16, occupation: 'student' }, expectedResult: 'not_eligible' },
    ],
  },

  // 20. Karnataka Post-Matric Scholarship (SSP)
  {
    slug: 'karnataka-ssp-post-matric',
    names: {
      en: 'Karnataka State Scholarship Portal (Post-Matric Scholarship)',
      kn: 'ಕರ್ನಾಟಕ ರಾಜ್ಯ ವಿದ್ಯಾರ್ಥಿವೇತನ (ಮೆಟ್ರಿಕ್ ನಂತರದ ವಿದ್ಯಾರ್ಥಿವೇತನ)',
      hi: 'कर्नाटक राज्य पोस्ट-मैट्रिक छात्रवृत्ति (SSP)',
    },
    summary: {
      en: 'Annual tuition fee reimbursement and maintenance allowance for Karnataka students from SC, ST, OBC, and Minority families studying PUC, diploma, degree, or PG.',
      kn: 'ಪಿಯುಸಿ, ಡಿಪ್ಲೊಮಾ, ಪದವಿ ಅಥವಾ ಸ್ನಾತಕೋತ್ತರ ಓದುತ್ತಿರುವ SC, ST, OBC ಮತ್ತು ಅಲ್ಪಸಂಖ್ಯಾತ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಶುಲ್ಕ ಮರುಪಾವತಿ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ.',
      hi: 'पीयूसी, डिप्लोमा, स्नातक या स्नातकोत्तर पढ़ने वाले कर्नाटक के SC, ST, OBC व अल्पसंख्यक छात्रों को छात्रवृत्ति।',
    },
    level: 'karnataka',
    department: 'Social Welfare / Backward Classes / Minorities Dept, Karnataka',
    benefitType: 'scholarship',
    valueModel: {
      kind: 'scholarship',
      statedAmountInr: 15000,
      displayLabel: {
        en: 'Tuition + maintenance scholarship (varies by course, up to ₹15,000+/year)',
        kn: 'ಬೋಧನಾ ಶುಲ್ಕ + ನಿರ್ವಹಣಾ ವಿದ್ಯಾರ್ಥಿವೇತನ (ಕೋರ್ಸ್ ಅನುಸಾರ)',
        hi: 'ट्यूशन शुल्क + निर्वाह भत्ता छात्रवृत्ति (कोर्स के अनुसार)',
      },
    },
    howToApply: {
      mode: 'portal',
      portalUrl: 'https://ssp.postmatric.karnataka.gov.in/',
      portalName: 'Karnataka State Scholarship Portal (SSP)',
      office: 'Your college scholarship desk or Taluk Social Welfare Office',
      helpline: '1902',
      steps: {
        en: [
          'Create an SSP student account at ssp.postmatric.karnataka.gov.in.',
          'Link your SATS/University ID, RD-number Income & Caste certificate, and Aadhaar-seeded bank account.',
        ],
        kn: [
          'ssp.postmatric.karnataka.gov.in ನಲ್ಲಿ ವಿದ್ಯಾರ್ಥಿ ಖಾತೆ ರಚಿಸಿ.',
          'ಕಾಲೇಜು ಸಂಖ್ಯೆ, RD ಸಂಖ್ಯೆಯ ಆದಾಯ ಮತ್ತು ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ ಹಾಗೂ ಬ್ಯಾಂಕ್ ಖಾತೆ ಲಿಂಕ್ ಮಾಡಿ.',
        ],
        hi: [
          'ssp.postmatric.karnataka.gov.in पर छात्र खाता बनाएँ।',
          'कॉलेज आईडी, आय व जाति प्रमाण पत्र और बैंक खाता लिंक करें।',
        ],
      },
    },
    documents: ['student_bonafide', 'income_certificate', 'caste_certificate', 'bank_passbook'],
    deadlines: 'Annual academic cycle (usually Nov–Mar)',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'ssp_occ',
        logic: { '==': [{ var: 'occupation' }, 'student'] },
        fields: ['occupation'],
        explanation: {
          en: 'Currently enrolled as a student',
          kn: 'ಪ್ರಸ್ತುತ ವಿದ್ಯಾರ್ಥಿಯಾಗಿ ನೋಂದಾಯಿತರಾಗಿದ್ದಾರೆ',
          hi: 'वर्तमान में छात्र के रूप में नामांकित हैं',
        },
        sourceUrl: 'https://ssp.postmatric.karnataka.gov.in/',
        sourceTitle: 'Karnataka State Scholarship Portal',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'ssp_income',
        logic: { '<=': [{ var: 'annual_income_inr' }, 250000] },
        fields: ['annual_income_inr'],
        explanation: {
          en: 'Annual family income is within ₹2,50,000',
          kn: 'ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ ₹2,50,000 ಒಳಗಿದೆ',
          hi: 'वार्षिक पारिवारिक आय ₹2,50,000 के भीतर है',
        },
        sourceUrl: 'https://ssp.postmatric.karnataka.gov.in/',
        sourceTitle: 'Karnataka State Scholarship Portal',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'ssp_cat',
        logic: { in: [{ var: 'social_category' }, ['SC', 'ST', 'OBC']] },
        fields: ['social_category'],
        explanation: {
          en: 'Belongs to SC, ST, or OBC category (as per department scholarship rules)',
          kn: 'SC, ST ಅಥವಾ OBC ವರ್ಗಕ್ಕೆ ಸೇರಿದವರು',
          hi: 'SC, ST या OBC श्रेणी से संबंधित हैं',
        },
        sourceUrl: 'https://ssp.postmatric.karnataka.gov.in/',
        sourceTitle: 'Karnataka State Scholarship Portal',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://ssp.postmatric.karnataka.gov.in/',
        title: 'State Scholarship Portal — Government of Karnataka',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Karnataka SSP Post-Matric Scholarship supports SC/ST/OBC students domiciled in Karnataka with family income up to ₹2.50 lakh per annum.',
      },
    ],
    tests: [
      { label: 'Eligible OBC student', profile: { occupation: 'student', annual_income_inr: 100000, social_category: 'OBC' }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible high-income non-student', profile: { occupation: 'micro_business', annual_income_inr: 900000, social_category: 'General' }, expectedResult: 'not_eligible' },
    ],
  },

  // 21. Indira Gandhi National Old Age Pension (IGNOAPS)
  {
    slug: 'ignoaps-old-age-pension',
    names: {
      en: 'Indira Gandhi National Old Age Pension (IGNOAPS)',
      kn: 'ಇಂದಿರಾ ಗಾಂಧಿ ರಾಷ್ಟ್ರೀಯ ವೃದ್ಧಾಪ್ಯ ಪಿಂಚಣಿ (IGNOAPS)',
      hi: 'इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन (IGNOAPS)',
    },
    summary: {
      en: 'Monthly old-age pension of ₹600 (ages 60–64) or ₹1,200 (ages 65+) combined central + Karnataka state share for BPL seniors.',
      kn: 'ಬಿಪಿಎಲ್ ಕುಟುಂಬದ 60–64 ವರ್ಷದ ಹಿರಿಯರಿಗೆ ತಿಂಗಳಿಗೆ ₹600 ಮತ್ತು 65+ ವರ್ಷದವರಿಗೆ ₹1,200 ಪಿಂಚಣಿ.',
      hi: 'बीपीएल परिवार के 60–64 वर्ष के वरिष्ठों को ₹600 और 65+ को ₹1,200 मासिक पेंशन।',
    },
    level: 'central',
    department: 'Ministry of Rural Development & Karnataka Revenue Department',
    benefitType: 'pension',
    valueModel: {
      kind: 'pension_yearly',
      statedAmountInr: 7200,
      displayLabel: {
        en: '₹7,200 to ₹14,400 a year (₹600–₹1,200/month, as stated by Revenue Dept)',
        kn: 'ವರ್ಷಕ್ಕೆ ₹7,200–₹14,400 (ತಿಂಗಳಿಗೆ ₹600–₹1,200)',
        hi: '₹7,200 से ₹14,400 प्रति वर्ष (₹600–₹1,200/माह)',
      },
    },
    howToApply: {
      mode: 'both',
      portalUrl: 'https://sevasindhu.karnataka.gov.in/',
      portalName: 'Seva Sindhu / Nadakacheri',
      office: 'Nadakacheri / Atalji Janasnehi Kendra',
      helpline: '155245',
      steps: {
        en: [
          'Keep your age proof (60+), BPL ration card, and bank passbook ready.',
          'Apply at your local Nadakacheri or Seva Sindhu portal.',
        ],
        kn: [
          'ವಯಸ್ಸಿನ ದಾಖಲೆ (60+), ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಸಿದ್ಧವಾಗಿಡಿ.',
          'ನಾಡಕಚೇರಿ ಅಥವಾ ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
        ],
        hi: [
          'आयु प्रमाण (60+), बीपीएल राशन कार्ड और बैंक पासबुक तैयार रखें।',
          'नादकचेरी या सेवा सिंधु पोर्टल पर आवेदन करें।',
        ],
      },
    },
    documents: ['age_proof', 'ration_card', 'bank_passbook'],
    deadlines: 'Open year-round',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'ignoaps_age',
        logic: { '>=': [{ var: 'age' }, 60] },
        fields: ['age'],
        explanation: {
          en: 'Applicant is 60 years or older',
          kn: 'ಅರ್ಜಿದಾರರಿಗೆ 60 ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚು ವಯಸ್ಸಾಗಿದೆ',
          hi: 'आवेदक की आयु 60 वर्ष या अधिक है',
        },
        sourceUrl: 'https://revenue.karnataka.gov.in/124/know-more-about-directorate-of-social-security-and-pension/en',
        sourceTitle: 'Karnataka Revenue Dept — IGNOAPS',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'ignoaps_bpl',
        logic: { in: [{ var: 'ration_card_type' }, ['AAY', 'BPL_PHH']] },
        fields: ['ration_card_type'],
        explanation: {
          en: 'Belongs to a Below Poverty Line (BPL/AAY) household',
          kn: 'ಬಿಪಿಎಲ್ / ಅಂತ್ಯೋದಯ ಕುಟುಂಬಕ್ಕೆ ಸೇರಿದವರು',
          hi: 'बीपीएल / अंत्योदय परिवार से हैं',
        },
        sourceUrl: 'https://revenue.karnataka.gov.in/124/know-more-about-directorate-of-social-security-and-pension/en',
        sourceTitle: 'Karnataka Revenue Dept — IGNOAPS',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: ['karnataka-sandhya-suraksha'],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://revenue.karnataka.gov.in/124/know-more-about-directorate-of-social-security-and-pension/en',
        title: 'Karnataka Revenue Department — IGNOAPS',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Indira Gandhi National Old Age Pension Scheme: BPL persons aged 60–64 receive ₹600/month and 65+ receive ₹1,200/month combined Central and Karnataka State share.',
      },
    ],
    tests: [
      { label: 'Eligible 65-year-old BPL senior', profile: { age: 65, ration_card_type: 'BPL_PHH' }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible 34-year-old', profile: { age: 34, ration_card_type: 'BPL_PHH' }, expectedResult: 'not_eligible' },
    ],
  },

  // 22. Karnataka Krishi Bhagya
  {
    slug: 'karnataka-krishi-bhagya',
    names: {
      en: 'Krishi Bhagya Scheme (Farm Pond & Rainwater Harvesting Subsidy)',
      kn: 'ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆ (ಕೃಷಿ ಹೊಂಡ ಮತ್ತು ಮಳೆನೀರು ಕೊಯ್ಲು ಸಬ್ಸಿಡಿ)',
      hi: 'कृषि भाग्य योजना (खेत तालाब व वर्षा जल संचयन सब्सिडी)',
    },
    summary: {
      en: '80% subsidy (General) or 90% subsidy (SC/ST) for dryland farmers in Karnataka to build farm ponds, polythene lining, diesel/solar pump sets, and micro-irrigation.',
      kn: 'ಕರ್ನಾಟಕದ ಒಣಭೂಮಿ ರೈತರಿಗೆ ಕೃಷಿ ಹೊಂಡ, ಪಾಲಿಥೀನ್ ಹೊದಿಕೆ ಮತ್ತು ಪಂಪ್‌ಸೆಟ್‌ಗಳಿಗೆ 80% (ಸಾಮಾನ್ಯ) ಅಥವಾ 90% (SC/ST) ಸಬ್ಸಿಡಿ.',
      hi: 'कर्नाटक के किसानों को खेत तालाब और सूक्ष्म सिंचाई के लिए 80% से 90% सब्सिडी।',
    },
    level: 'karnataka',
    department: 'Department of Agriculture, Government of Karnataka',
    benefitType: 'subsidy',
    valueModel: {
      kind: 'subsidy',
      statedAmountInr: 80000,
      displayLabel: {
        en: '80%–90% subsidy on farm pond & irrigation package (as stated by Dept of Agriculture)',
        kn: 'ಕೃಷಿ ಹೊಂಡ ಮತ್ತು ನೀರಾವರಿ ಪ್ಯಾಕೇಜ್ ಮೇಲೆ 80%–90% ಸಬ್ಸಿಡಿ',
        hi: 'खेत तालाब व सिंचाई पैकेज पर 80%–90% सब्सिडी',
      },
    },
    howToApply: {
      mode: 'office',
      portalUrl: 'https://raitamitra.karnataka.gov.in/',
      portalName: 'Raita Mitra Portal / Raitha Samparka Kendra',
      office: 'Nearest Raitha Samparka Kendra (RSK)',
      helpline: '18004253553',
      steps: {
        en: [
          'Visit your local Raitha Samparka Kendra (RSK) with your land RTC (Pahani) and FRUITS ID.',
          'Submit the Krishi Bhagya package application; field officer inspects site before work begins.',
        ],
        kn: [
          'ನಿಮ್ಮ ಭೂಮಿ ಪಹಣಿ (RTC) ಮತ್ತು FRUITS ID ಯೊಂದಿಗೆ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.',
          'ಕೃಷಿ ಭಾಗ್ಯ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ; ಕೃಷಿ ಅಧಿಕಾರಿ ಸ್ಥಳ ಪರಿಶೀಲನೆ ನಡೆಸುತ್ತಾರೆ.',
        ],
        hi: [
          'अपनी भूमि RTC और FRUITS आईडी के साथ स्थानीय रैता संपर्क केंद्र जाएँ।',
          'कृषि भाग्य आवेदन जमा करें; अधिकारी स्थल निरीक्षण करेंगे।',
        ],
      },
    },
    documents: ['land_rtc', 'aadhaar_masked', 'bank_passbook'],
    deadlines: 'Open during agricultural season',
    status: 'open',
    lastCheckedAt: CHECKED_DATE,
    clauses: [
      {
        id: 'kb_farmer',
        logic: { '==': [{ var: 'occupation' }, 'farmer'] },
        fields: ['occupation'],
        explanation: {
          en: 'Applicant is a farmer in Karnataka',
          kn: 'ಅರ್ಜಿದಾರರು ಕರ್ನಾಟಕದ ರೈತರು',
          hi: 'आवेदक कर्नाटक के किसान हैं',
        },
        sourceUrl: 'https://raitamitra.karnataka.gov.in/',
        sourceTitle: 'Karnataka Dept of Agriculture — Raita Mitra',
        checkedAt: CHECKED_DATE,
      },
      {
        id: 'kb_land',
        logic: { '==': [{ var: 'owns_agricultural_land' }, true] },
        fields: ['owns_agricultural_land'],
        explanation: {
          en: 'Owns cultivable agricultural land (RTC/Pahani)',
          kn: 'ಕೃಷಿ ಯೋಗ್ಯ ಭೂಮಿ (ಪಹಣಿ) ಹೊಂದಿದ್ದಾರೆ',
          hi: 'खेती योग्य भूमि (RTC) के स्वामी हैं',
        },
        sourceUrl: 'https://raitamitra.karnataka.gov.in/',
        sourceTitle: 'Karnataka Dept of Agriculture — Raita Mitra',
        checkedAt: CHECKED_DATE,
      },
    ],
    exclusions: [],
    prerequisites: ['bank_account'],
    sources: [
      {
        url: 'https://raitamitra.karnataka.gov.in/',
        title: 'Department of Agriculture, Government of Karnataka',
        kind: 'scheme_page',
        checkedAt: CHECKED_DATE,
        excerpt:
          'Krishi Bhagya provides 80% subsidy for General farmers and 90% subsidy for SC/ST farmers in Karnataka for farm ponds, lining, and micro-irrigation.',
      },
    ],
    tests: [
      { label: 'Eligible landowning farmer', profile: { occupation: 'farmer', owns_agricultural_land: true }, expectedResult: 'likely_eligible' },
      { label: 'Ineligible urban vendor', profile: { occupation: 'street_vendor', owns_agricultural_land: false }, expectedResult: 'not_eligible' },
    ],
  },
];
