/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { z } from 'zod';

export type Language = 'en' | 'kn' | 'hi';

export type FieldSensitivity = 'normal' | 'sensitive';

export const KARNATAKA_DISTRICTS = [
  'Bagalkot', 'Ballari', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban',
  'Bidar', 'Chamarajanagar', 'Chikkaballapur', 'Chikkamagaluru', 'Chitradurga',
  'Dakshina Kannada', 'Davanagere', 'Dharwad', 'Gadag', 'Hassan',
  'Haveri', 'Kalaburagi', 'Kodagu', 'Kolar', 'Koppal',
  'Mandya', 'Mysuru', 'Raichur', 'Ramanagara', 'Shivamogga',
  'Tumakuru', 'Udupi', 'Uttara Kannada', 'Vijayanagara', 'Vijayapura', 'Yadgir',
] as const;

export const PROFILE_SCHEMA = z.object({
  state: z.enum(['Karnataka', 'Other']).optional(),
  district: z.string().optional(),
  area_type: z.enum(['rural', 'urban']).optional(),
  age: z.number().int().min(0).max(120).optional(),
  gender: z.enum(['female', 'male', 'other', 'prefer_not_to_say']).optional(),
  household_size: z.number().int().min(1).max(25).optional(),
  annual_income_inr: z.number().min(0).max(50000000).optional(),
  occupation: z.enum([
    'farmer',
    'agricultural_labourer',
    'tailor_artisan',
    'street_vendor',
    'micro_business',
    'salaried_private',
    'salaried_govt',
    'daily_wage',
    'student',
    'homemaker',
    'unemployed',
    'retired',
  ]).optional(),
  owns_agricultural_land: z.boolean().optional(),
  land_acres: z.number().min(0).max(500).optional(),
  ration_card_type: z.enum(['AAY', 'BPL_PHH', 'APL', 'none']).optional(),
  is_woman_head_of_household: z.boolean().optional(),
  student_level: z.enum(['none', 'school_1_10', 'puc_11_12', 'undergrad', 'postgrad', 'iti_diploma']).optional(),
  has_girl_child_under_10: z.boolean().optional(),
  is_income_tax_payer: z.boolean().optional(),
  has_bank_account: z.boolean().optional(),
  has_pucca_house: z.boolean().optional(),
  business_type: z.enum(['none', 'manufacturing', 'service', 'trading', 'artisan_traditional', 'street_vending']).optional(),
  has_pm_kisan_ineligible_post: z.boolean().optional(),
  is_widow: z.boolean().optional(),
  graduated_recently: z.boolean().optional(),
  has_electricity_connection: z.boolean().optional(),
  // Sensitive fields — encrypted at rest, only asked when a candidate scheme needs them
  social_category: z.enum(['General', 'OBC', 'SC', 'ST', 'prefer_not_to_say']).optional(),
  minority_status: z.enum(['yes', 'no', 'prefer_not_to_say']).optional(),
  has_disability: z.enum(['yes_40_plus', 'yes_under_40', 'no', 'prefer_not_to_say']).optional(),
});

export type ApplicantProfile = z.infer<typeof PROFILE_SCHEMA>;

export const SENSITIVE_FIELDS: ReadonlyArray<keyof ApplicantProfile> = [
  'social_category',
  'minority_status',
  'has_disability',
] as const;

export const ALLOWED_PROFILE_FIELDS = new Set<string>(Object.keys(PROFILE_SCHEMA.shape));

export interface QuestionOption {
  value: string | number | boolean;
  label: Record<Language, string>;
  icon?: string;
}

export interface QuestionDef {
  field: keyof ApplicantProfile;
  sensitivity: FieldSensitivity;
  coreOrder?: number;
  kind: 'select' | 'number' | 'boolean' | 'district';
  prompt: Record<Language, string>;
  whyWeAsk: Record<Language, string>;
  options?: QuestionOption[];
}

export const QUESTIONS: QuestionDef[] = [
  {
    field: 'district',
    sensitivity: 'normal',
    coreOrder: 1,
    kind: 'district',
    prompt: {
      en: 'Which district in Karnataka do you live in?',
      kn: 'ನೀವು ಕರ್ನಾಟಕದ ಯಾವ ಜಿಲ್ಲೆಯಲ್ಲಿ ವಾಸಿಸುತ್ತಿದ್ದೀರಿ?',
      hi: 'आप कर्नाटक के किस ज़िले में रहते हैं?',
    },
    whyWeAsk: {
      en: 'Many schemes are only for Karnataka residents or specific districts.',
      kn: 'ಹಲವು ಯೋಜನೆಗಳು ಕರ್ನಾಟಕದ ನಿವಾಸಿಗಳಿಗೆ ಅಥವಾ ನಿರ್ದಿಷ್ಟ ಜಿಲ್ಲೆಗಳಿಗೆ ಮಾತ್ರ ಅನ್ವಯಿಸುತ್ತವೆ.',
      hi: 'कई योजनाएँ केवल कर्नाटक के निवासियों या विशेष ज़िलों के लिए होती हैं।',
    },
  },
  {
    field: 'area_type',
    sensitivity: 'normal',
    coreOrder: 2,
    kind: 'select',
    prompt: {
      en: 'Do you live in a village (rural) or a town/city (urban)?',
      kn: 'ನೀವು ಹಳ್ಳಿಯಲ್ಲಿ (ಗ್ರಾಮೀಣ) ಅಥವಾ ಪಟ್ಟಣ/ನಗರದಲ್ಲಿ ವಾಸಿಸುತ್ತಿದ್ದೀರಾ?',
      hi: 'क्या आप गाँव (ग्रामीण) में रहते हैं या शहर/कस्बे (शहरी) में?',
    },
    whyWeAsk: {
      en: 'Housing, street-vendor, and livelihood schemes have different rules for rural and urban areas.',
      kn: 'ವಸತಿ, ಬೀದಿಬದಿ ವ್ಯಾಪಾರಿ ಮತ್ತು ಜೀವನೋಪಾಯ ಯೋಜನೆಗಳಿಗೆ ಗ್ರಾಮೀಣ ಮತ್ತು ನಗರ ನಿಯಮಗಳು ವಿಭಿನ್ನವಾಗಿವೆ.',
      hi: 'आवास, स्ट्रीट वेंडर और आजीविका योजनाओं के नियम ग्रामीण और शहरी क्षेत्रों के लिए अलग होते हैं।',
    },
    options: [
      { value: 'rural', label: { en: 'Village (Rural)', kn: 'ಹಳ್ಳಿ (ಗ್ರಾಮೀಣ)', hi: 'गाँव (ग्रामीण)' }, icon: 'Trees' },
      { value: 'urban', label: { en: 'Town or City (Urban)', kn: 'ಪಟ್ಟಣ ಅಥವಾ ನಗರ', hi: 'कस्बा या शहर (शहरी)' }, icon: 'Building2' },
    ],
  },
  {
    field: 'age',
    sensitivity: 'normal',
    coreOrder: 3,
    kind: 'select',
    prompt: {
      en: 'What is your age?',
      kn: 'ನಿಮ್ಮ ವಯಸ್ಸು ಎಷ್ಟು?',
      hi: 'आपकी उम्र कितनी है?',
    },
    whyWeAsk: {
      en: 'Pensions, youth support, scholarships, and insurance schemes depend on age limits.',
      kn: 'ಪಿಂಚಣಿ, ಯುವ ನಿಧಿ, ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ವಿಮಾ ಯೋಜನೆಗಳು ವಯಸ್ಸಿನ ಮಿತಿಯನ್ನು ಅವಲಂಬಿಸಿವೆ.',
      hi: 'पेंशन, युवा सहायता, छात्रवृत्ति और बीमा योजनाएँ उम्र की सीमा पर निर्भर करती हैं।',
    },
    options: [
      { value: 16, label: { en: 'Under 18 years', kn: '18 ವರ್ಷಕ್ಕಿಂತ ಕಡಿಮೆ', hi: '18 वर्ष से कम' }, icon: 'GraduationCap' },
      { value: 22, label: { en: '18 to 25 years', kn: '18 ರಿಂದ 25 ವರ್ಷ', hi: '18 से 25 वर्ष' }, icon: 'User' },
      { value: 34, label: { en: '26 to 40 years', kn: '26 ರಿಂದ 40 ವರ್ಷ', hi: '26 से 40 वर्ष' }, icon: 'Briefcase' },
      { value: 48, label: { en: '41 to 59 years', kn: '41 ರಿಂದ 59 ವರ್ಷ', hi: '41 से 59 वर्ष' }, icon: 'Users' },
      { value: 65, label: { en: '60 years or older', kn: '60 ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚು', hi: '60 वर्ष या अधिक' }, icon: 'HeartHandshake' },
    ],
  },
  {
    field: 'annual_income_inr',
    sensitivity: 'normal',
    coreOrder: 4,
    kind: 'select',
    prompt: {
      en: 'Roughly how much does your whole household earn in a year?',
      kn: 'ನಿಮ್ಮ ಇಡೀ ಕುಟುಂಬದ ವಾರ್ಷಿಕ ಆದಾಯ ಸುಮಾರು ಎಷ್ಟು?',
      hi: 'आपके पूरे परिवार की सालाना आमदनी लगभग कितनी है?',
    },
    whyWeAsk: {
      en: 'Most welfare, pension, and scholarship schemes have an annual family income ceiling.',
      kn: 'ಹೆಚ್ಚಿನ ಕಲ್ಯಾಣ, ಪಿಂಚಣಿ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ ಯೋಜನೆಗಳಿಗೆ ವಾರ್ಷಿಕ ಆದಾಯ ಮಿತಿ ಇರುತ್ತದೆ.',
      hi: 'अधिकांश कल्याण, पेंशन और छात्रवृत्ति योजनाओं में वार्षिक पारिवारिक आय सीमा होती है।',
    },
    options: [
      { value: 30000, label: { en: 'Below ₹32,000', kn: '₹32,000 ಕ್ಕಿಂತ ಕಡಿಮೆ', hi: '₹32,000 से कम' }, icon: 'Wallet' },
      { value: 100000, label: { en: '₹32,000 to ₹1,20,000', kn: '₹32,000 ರಿಂದ ₹1,20,000', hi: '₹32,000 से ₹1,20,000' }, icon: 'Wallet' },
      { value: 220000, label: { en: '₹1,20,000 to ₹2,50,000', kn: '₹1,20,000 ರಿಂದ ₹2,50,000', hi: '₹1,20,000 से ₹2,50,000' }, icon: 'IndianRupee' },
      { value: 450000, label: { en: '₹2,50,000 to ₹6,00,000', kn: '₹2,50,000 ರಿಂದ ₹6,00,000', hi: '₹2,50,000 से ₹6,00,000' }, icon: 'IndianRupee' },
      { value: 900000, label: { en: 'Above ₹6,00,000', kn: '₹6,00,000 ಕ್ಕಿಂತ ಹೆಚ್ಚು', hi: '₹6,00,000 से अधिक' }, icon: 'Landmark' },
    ],
  },
  {
    field: 'occupation',
    sensitivity: 'normal',
    coreOrder: 5,
    kind: 'select',
    prompt: {
      en: 'What is your main work or role?',
      kn: 'ನಿಮ್ಮ ಮುಖ್ಯ ಕೆಲಸ ಅಥವಾ ವೃತ್ತಿ ಏನು?',
      hi: 'आपका मुख्य काम या पेशा क्या है?',
    },
    whyWeAsk: {
      en: 'Farmers, artisans, street vendors, students, and small business owners each have dedicated schemes.',
      kn: 'ರೈತರು, ಕುಶಲಕರ್ಮಿಗಳು, ಬೀದಿಬದಿ ವ್ಯಾಪಾರಿಗಳು, ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ಸಣ್ಣ ಉದ್ಯಮಿಗಳಿಗೆ ಪ್ರತ್ಯೇಕ ಯೋಜನೆಗಳಿವೆ.',
      hi: 'किसानों, कारीगरों, स्ट्रीट वेंडरों, छात्रों और छोटे व्यवसायियों के लिए अलग-अलग योजनाएँ हैं।',
    },
    options: [
      { value: 'farmer', label: { en: 'Farmer / Cultivator', kn: 'ರೈತರು / ಕೃಷಿಕರು', hi: 'किसान / खेतीहर' }, icon: 'Sprout' },
      { value: 'tailor_artisan', label: { en: 'Tailor / Traditional Artisan', kn: 'ದರ್ಜಿ / ಸಾಂಪ್ರದಾಯಿಕ ಕುಶಲಕರ್ಮಿ', hi: 'दर्ज़ी / पारंपरिक कारीगर' }, icon: 'Scissors' },
      { value: 'street_vendor', label: { en: 'Street Vendor', kn: 'ಬೀದಿಬದಿ ವ್ಯಾಪಾರಿ', hi: 'स्ट्रीट वेंडर / रेहड़ी-पटरी' }, icon: 'Store' },
      { value: 'micro_business', label: { en: 'Small Shop / Micro Business', kn: 'ಸಣ್ಣ ಅಂಗಡಿ / ಸೂಕ್ಷ್ಮ ಉದ್ಯಮ', hi: 'छोटी दुकान / सूक्ष्म व्यवसाय' }, icon: 'Briefcase' },
      { value: 'student', label: { en: 'Student', kn: 'ವಿದ್ಯಾರ್ಥಿ', hi: 'छात्र / छात्रा' }, icon: 'GraduationCap' },
      { value: 'homemaker', label: { en: 'Homemaker', kn: 'ಗೃಹಿಣಿ', hi: 'गृहिणी' }, icon: 'Home' },
      { value: 'daily_wage', label: { en: 'Daily Wage / Labourer', kn: 'ದಿನಗೂಲಿ / ಕಾರ್ಮಿಕ', hi: 'दैनिक मज़दूर / श्रमिक' }, icon: 'Hammer' },
      { value: 'unemployed', label: { en: 'Unemployed / Looking for work', kn: 'ನಿರುದ್ಯೋಗಿ / ಕೆಲಸದ ಹುಡುಕಾಟ', hi: 'बेरोज़गार / काम की तलाश' }, icon: 'Search' },
      { value: 'retired', label: { en: 'Senior / Retired', kn: 'ಹಿರಿಯ ನಾಗರಿಕ / ನಿವೃತ್ತ', hi: 'वरिष्ठ नागरिक / सेवानिवृत्त' }, icon: 'HeartHandshake' },
    ],
  },
  {
    field: 'gender',
    sensitivity: 'normal',
    kind: 'select',
    prompt: {
      en: 'What is your gender?',
      kn: 'ನಿಮ್ಮ ಲಿಂಗ ಯಾವುದು?',
      hi: 'आपका लिंग क्या है?',
    },
    whyWeAsk: {
      en: 'Schemes like Gruha Lakshmi, Shakti, Udyogini, and Stand-Up India have women-specific benefits.',
      kn: 'ಗೃಹ ಲಕ್ಷ್ಮಿ, ಶಕ್ತಿ, ಉದ್ಯೋಗಿನಿ ಮತ್ತು ಸ್ಟ್ಯಾಂಡ್-ಅಪ್ ಇಂಡಿಯಾ ಯೋಜನೆಗಳು ಮಹಿಳೆಯರಿಗೆ ವಿಶೇಷ ಸೌಲಭ್ಯ ನೀಡುತ್ತವೆ.',
      hi: 'गृह लक्ष्मी, शक्ति, उद्योगिनी और स्टैंड-अप इंडिया जैसी योजनाएँ महिलाओं के लिए विशेष लाभ देती हैं।',
    },
    options: [
      { value: 'female', label: { en: 'Woman / Female', kn: 'ಮಹಿಳೆ', hi: 'महिला' }, icon: 'User' },
      { value: 'male', label: { en: 'Man / Male', kn: 'ಪುರುಷ', hi: 'पुरुष' }, icon: 'User' },
      { value: 'other', label: { en: 'Other / Transgender', kn: 'ಇತರೆ / ತೃತೀಯ ಲಿಂಗಿ', hi: 'अन्य / ट्रांसजेंडर' }, icon: 'User' },
      { value: 'prefer_not_to_say', label: { en: 'Prefer not to say', kn: 'ಹೇಳಲು ಇಚ್ಛಿಸುವುದಿಲ್ಲ', hi: 'नहीं बताना चाहते' }, icon: 'Shield' },
    ],
  },
  {
    field: 'ration_card_type',
    sensitivity: 'normal',
    kind: 'select',
    prompt: {
      en: 'What kind of ration card does your household have?',
      kn: 'ನಿಮ್ಮ ಕುಟುಂಬದಲ್ಲಿ ಯಾವ ರೀತಿಯ ಪಡಿತರ ಚೀಟಿ (ರೇಷನ್ ಕಾರ್ಡ್) ಇದೆ?',
      hi: 'आपके परिवार के पास किस प्रकार का राशन कार्ड है?',
    },
    whyWeAsk: {
      en: 'Anna Bhagya, Ayushman Bharat, and Gruha Lakshmi use your ration card category.',
      kn: 'ಅನ್ನ ಭಾಗ್ಯ, ಆಯುಷ್ಮಾನ್ ಭಾರತ್ ಮತ್ತು ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆಗಳಿಗೆ ಪಡಿತರ ಚೀಟಿ ವರ್ಗ ಅಗತ್ಯ.',
      hi: 'अन्न भाग्य, आयुष्मान भारत और गृह लक्ष्मी योजनाएँ राशन कार्ड श्रेणी पर आधारित हैं।',
    },
    options: [
      { value: 'AAY', label: { en: 'Antyodaya (AAY)', kn: 'ಅಂತ್ಯೋದಯ (AAY)', hi: 'अंत्योदय (AAY)' }, icon: 'FileCheck' },
      { value: 'BPL_PHH', label: { en: 'BPL / Priority Household (PHH)', kn: 'ಬಿಪಿಎಲ್ / ಆದ್ಯತಾ ಕುಟುಂಬ (BPL)', hi: 'बीपीएल / प्राथमिकता परिवार (BPL)' }, icon: 'FileCheck' },
      { value: 'APL', label: { en: 'APL (Above Poverty Line)', kn: 'ಎಪಿಎಲ್ (APL)', hi: 'एपीएल (APL)' }, icon: 'FileText' },
      { value: 'none', label: { en: 'No ration card', kn: 'ಪಡಿತರ ಚೀಟಿ ಇಲ್ಲ', hi: 'राशन कार्ड नहीं है' }, icon: 'FileX' },
    ],
  },
  {
    field: 'owns_agricultural_land',
    sensitivity: 'normal',
    kind: 'boolean',
    prompt: {
      en: 'Does your family own cultivable agricultural land in your name?',
      kn: 'ನಿಮ್ಮ ಕುಟುಂಬದ ಹೆಸರಿನಲ್ಲಿ ಕೃಷಿ ಯೋಗ್ಯ ಭೂಮಿ ಇದೆಯೇ?',
      hi: 'क्या आपके परिवार के नाम पर खेती योग्य ज़मीन है?',
    },
    whyWeAsk: {
      en: 'PM-KISAN and Kisan Credit Card require cultivable land ownership records (RTC/Pahani).',
      kn: 'ಪಿಎಂ-ಕಿಸಾನ್ ಮತ್ತು ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್‌ಗೆ ಕೃಷಿ ಭೂಮಿ ದಾಖಲೆ (ಪಹಣಿ/RTC) ಅಗತ್ಯ.',
      hi: 'पीएम-किसान और किसान क्रेडिट कार्ड के लिए खेती योग्य भूमि का रिकॉर्ड आवश्यक है।',
    },
    options: [
      { value: true, label: { en: 'Yes, we own farm land', kn: 'ಹೌದು, ಕೃಷಿ ಭೂಮಿ ಇದೆ', hi: 'हाँ, खेती की ज़मीन है' }, icon: 'Check' },
      { value: false, label: { en: 'No', kn: 'ಇಲ್ಲ', hi: 'नहीं' }, icon: 'X' },
    ],
  },
  {
    field: 'is_income_tax_payer',
    sensitivity: 'normal',
    kind: 'boolean',
    prompt: {
      en: 'Does anyone in the household pay Income Tax or GST?',
      kn: 'ನಿಮ್ಮ ಕುಟುಂಬದಲ್ಲಿ ಯಾರಾದರೂ ಆದಾಯ ತೆರಿಗೆ (Income Tax) ಅಥವಾ ಜಿಎಸ್‌ಟಿ ಪಾವತಿಸುತ್ತಾರೆಯೇ?',
      hi: 'क्या परिवार में कोई आयकर (Income Tax) या जीएसटी भरता है?',
    },
    whyWeAsk: {
      en: 'Schemes like PM-KISAN, Gruha Lakshmi, and Atal Pension Yojana exclude income-tax payers.',
      kn: 'ಪಿಎಂ-ಕಿಸಾನ್, ಗೃಹ ಲಕ್ಷ್ಮಿ ಮತ್ತು ಅಟಲ್ ಪಿಂಚಣಿ ಯೋಜನೆಗಳು ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿಸುವವರಿಗೆ ಅನ್ವಯಿಸುವುದಿಲ್ಲ.',
      hi: 'पीएम-किसान, गृह लक्ष्मी और अटल पेंशन योजना आयकर दाताओं के लिए नहीं हैं।',
    },
    options: [
      { value: false, label: { en: 'No, we do not pay Income Tax', kn: 'ಇಲ್ಲ, ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿಸುವುದಿಲ್ಲ', hi: 'नहीं, आयकर नहीं भरते' }, icon: 'Check' },
      { value: true, label: { en: 'Yes', kn: 'ಹೌದು', hi: 'हाँ' }, icon: 'Receipt' },
    ],
  },
  {
    field: 'has_pucca_house',
    sensitivity: 'normal',
    kind: 'boolean',
    prompt: {
      en: 'Does your family already own a pucca (permanent brick/concrete) house?',
      kn: 'ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ ಈಗಾಗಲೇ ಪಕ್ಕಾ ಮನೆ ಇದೆಯೇ?',
      hi: 'क्या आपके परिवार के पास पहले से पक्का मकान है?',
    },
    whyWeAsk: {
      en: 'PM Awas Yojana and Basava Vasati Yojana are for families without a pucca house.',
      kn: 'ಪಿಎಂ ಆವಾಸ್ ಯೋಜನೆ ಮತ್ತು ಬಸವ ವಸತಿ ಯೋಜನೆ ಪಕ್ಕಾ ಮನೆ ಇಲ್ಲದ ಕುಟುಂಬಗಳಿಗೆ ಮಾತ್ರ.',
      hi: 'पीएम आवास योजना और बसवा वसति योजना बिना पक्के मकान वाले परिवारों के लिए हैं।',
    },
    options: [
      { value: false, label: { en: 'No, we do not have a pucca house', kn: 'ಇಲ್ಲ, ಪಕ್ಕಾ ಮನೆ ಇಲ್ಲ', hi: 'नहीं, पक्का मकान नहीं है' }, icon: 'Home' },
      { value: true, label: { en: 'Yes, we have a pucca house', kn: 'ಹೌದು, ಪಕ್ಕಾ ಮನೆ ಇದೆ', hi: 'हाँ, पक्का मकान है' }, icon: 'Check' },
    ],
  },
  {
    field: 'has_bank_account',
    sensitivity: 'normal',
    kind: 'boolean',
    prompt: {
      en: 'Do you have a savings bank account in your own name?',
      kn: 'ನಿಮ್ಮ ಸ್ವಂತ ಹೆಸರಿನಲ್ಲಿ ಬ್ಯಾಂಕ್ ಖಾತೆ ಇದೆಯೇ?',
      hi: 'क्या आपके अपने नाम से बैंक खाता है?',
    },
    whyWeAsk: {
      en: 'Direct Benefit Transfer (DBT) and insurance schemes deposit money directly into your bank account.',
      kn: 'ನೇರ ನಗದು ವರ್ಗಾವಣೆ (DBT) ಮತ್ತು ವಿಮಾ ಯೋಜನೆಗಳಿಗೆ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಅಗತ್ಯ.',
      hi: 'सीधे लाभ अंतरण (DBT) और बीमा योजनाओं के लिए बैंक खाता ज़रूरी है।',
    },
    options: [
      { value: true, label: { en: 'Yes, I have a bank account', kn: 'ಹೌದು, ಬ್ಯಾಂಕ್ ಖಾತೆ ಇದೆ', hi: 'हाँ, बैंक खाता है' }, icon: 'Landmark' },
      { value: false, label: { en: 'No, not yet', kn: 'ಇಲ್ಲ, ಇನ್ನೂ ಇಲ್ಲ', hi: 'नहीं, अभी नहीं है' }, icon: 'X' },
    ],
  },
  {
    field: 'has_girl_child_under_10',
    sensitivity: 'normal',
    kind: 'boolean',
    prompt: {
      en: 'Do you have a daughter aged under 10 years?',
      kn: 'ನಿಮಗೆ 10 ವರ್ಷಕ್ಕಿಂತ ಕಡಿಮೆ ವಯಸ್ಸಿನ ಹೆಣ್ಣು ಮಗು ಇದ್ದಾರೆಯೇ?',
      hi: 'क्या आपकी 10 वर्ष से कम उम्र की बेटी है?',
    },
    whyWeAsk: {
      en: 'Sukanya Samriddhi Yojana and Bhagyalakshmi support savings for daughters under 10.',
      kn: 'ಸುಕನ್ಯಾ ಸಮೃದ್ಧಿ ಯೋಜನೆ ಮತ್ತು ಭಾಗ್ಯಲಕ್ಷ್ಮಿ 10 ವರ್ಷದೊಳಗಿನ ಹೆಣ್ಣು ಮಕ್ಕಳ ಉಳಿತಾಯಕ್ಕೆ ಸಹಾಯ ಮಾಡುತ್ತವೆ.',
      hi: 'सुकन्या समृद्धि योजना 10 वर्ष से कम उम्र की बेटियों की बचत के लिए है।',
    },
    options: [
      { value: true, label: { en: 'Yes', kn: 'ಹೌದು', hi: 'हाँ' }, icon: 'Check' },
      { value: false, label: { en: 'No', kn: 'ಇಲ್ಲ', hi: 'नहीं' }, icon: 'X' },
    ],
  },
  {
    field: 'social_category',
    sensitivity: 'sensitive',
    kind: 'select',
    prompt: {
      en: 'What is your social category? (Optional)',
      kn: 'ನಿಮ್ಮ ಸಾಮಾಜಿಕ ವರ್ಗ ಯಾವುದು? (ಐಚ್ಛಿಕ)',
      hi: 'आपकी सामाजिक श्रेणी क्या है? (वैकल्पिक)',
    },
    whyWeAsk: {
      en: 'Some scholarships, Stand-Up India, and state subsidies have dedicated provisions for SC/ST/OBC applicants. This is encrypted and never shared without your consent.',
      kn: 'ಕೆಲವು ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು ಮತ್ತು ಸಬ್ಸಿಡಿಗಳು SC/ST/OBC ಅರ್ಜಿದಾರರಿಗೆ ವಿಶೇಷ ಸೌಲಭ್ಯ ನೀಡುತ್ತವೆ. ನಿಮ್ಮ ಒಪ್ಪಿಗೆಯಿಲ್ಲದೆ ಇದನ್ನು ಹಂಚಿಕೊಳ್ಳಲಾಗುವುದಿಲ್ಲ.',
      hi: 'कुछ छात्रवृत्तियाँ और सब्सिडी SC/ST/OBC आवेदकों के लिए विशेष प्रावधान रखती हैं। यह एन्क्रिप्टेड रहता है और आपकी सहमति के बिना साझा नहीं होता।',
    },
    options: [
      { value: 'General', label: { en: 'General', kn: 'ಸಾಮಾನ್ಯ (General)', hi: 'सामान्य (General)' }, icon: 'User' },
      { value: 'OBC', label: { en: 'OBC', kn: 'ಹಿಂದುಳಿದ ವರ್ಗ (OBC)', hi: 'ओबीसी (OBC)' }, icon: 'User' },
      { value: 'SC', label: { en: 'Scheduled Caste (SC)', kn: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ (SC)', hi: 'अनुसूचित जाति (SC)' }, icon: 'User' },
      { value: 'ST', label: { en: 'Scheduled Tribe (ST)', kn: 'ಪರಿಶಿಷ್ಟ ಪಂಗಡ (ST)', hi: 'अनुसूचित जनजाति (ST)' }, icon: 'User' },
      { value: 'prefer_not_to_say', label: { en: 'Prefer not to say', kn: 'ಹೇಳಲು ಇಚ್ಛಿಸುವುದಿಲ್ಲ', hi: 'नहीं बताना चाहते' }, icon: 'Shield' },
    ],
  },
  {
    field: 'has_disability',
    sensitivity: 'sensitive',
    kind: 'select',
    prompt: {
      en: 'Do you have a certified disability (UDID)? (Optional)',
      kn: 'ನಿಮಗೆ ಪ್ರಮಾಣೀಕೃತ ಅಂಗವೈಕಲ್ಯ (UDID) ಇದೆಯೇ? (ಐಚ್ಛಿಕ)',
      hi: 'क्या आपके पास प्रमाणित दिव्यांगता (UDID) है? (वैकल्पिक)',
    },
    whyWeAsk: {
      en: 'Karnataka disability pension (Maithri / Physically Handicapped Pension) applies for 40%+ certified disability. Encrypted and private.',
      kn: '40% ಅಥವಾ ಹೆಚ್ಚಿನ ಅಂಗವೈಕಲ್ಯ ಹೊಂದಿರುವವರಿಗೆ ಕರ್ನಾಟಕ ಅಂಗವಿಕಲರ ಪಿಂಚಣಿ ಅನ್ವಯಿಸುತ್ತದೆ.',
      hi: '40% या अधिक दिव्यांगता पर कर्नाटक दिव्यांग पेंशन मिलती है। यह निजी और सुरक्षित रहता है।',
    },
    options: [
      { value: 'no', label: { en: 'No', kn: 'ಇಲ್ಲ', hi: 'नहीं' }, icon: 'X' },
      { value: 'yes_40_plus', label: { en: 'Yes, 40% or more', kn: 'ಹೌದು, 40% ಅಥವಾ ಹೆಚ್ಚು', hi: 'हाँ, 40% या अधिक' }, icon: 'HeartHandshake' },
      { value: 'yes_under_40', label: { en: 'Yes, under 40%', kn: 'ಹೌದು, 40% ಕ್ಕಿಂತ ಕಡಿಮೆ', hi: 'हाँ, 40% से कम' }, icon: 'HeartHandshake' },
      { value: 'prefer_not_to_say', label: { en: 'Prefer not to say', kn: 'ಹೇಳಲು ಇಚ್ಛಿಸುವುದಿಲ್ಲ', hi: 'नहीं बताना चाहते' }, icon: 'Shield' },
    ],
  },
];
