/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

export interface DocumentTypeSeed {
  code: string;
  names: { en: string; kn: string; hi: string };
  whereToGet: { en: string; kn: string; hi: string };
  typicalValidity: string;
  ocrHints: string[];
}

export const DOCUMENT_TYPES_SEED: DocumentTypeSeed[] = [
  {
    code: 'aadhaar_masked',
    names: {
      en: 'Identity Proof (Masked Aadhaar / Voter ID)',
      kn: 'ಗುರುತಿನ ಚೀಟಿ (ಮರೆಮಾಡಿದ ಆಧಾರ್ / ಮತದಾರರ ಚೀಟಿ)',
      hi: 'पहचान पत्र (मास्क्ड आधार / वोटर आईडी)',
    },
    whereToGet: {
      en: 'Download Masked Aadhaar from myaadhaar.uidai.gov.in or DigiLocker. Hakku automatically masks any 12-digit Aadhaar number before storing.',
      kn: 'myaadhaar.uidai.gov.in ಅಥವಾ DigiLocker ನಿಂದ ಮರೆಮಾಡಿದ ಆಧಾರ್ ಪಡೆಯಿರಿ. ಹಕ್ಕು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮೊದಲ 8 ಅಂಕೆಗಳನ್ನು ಮರೆಮಾಡುತ್ತದೆ.',
      hi: 'myaadhaar.uidai.gov.in या DigiLocker से मास्क्ड आधार डाउनलोड करें। हक़ सहेजने से पहले आधार के पहले 8 अंक अपने आप छिपा देता है।',
    },
    typicalValidity: 'Lifetime (update address if moved)',
    ocrHints: ['government of india', 'unique identification', 'election commission', 'dob', 'address'],
  },
  {
    code: 'ration_card',
    names: {
      en: 'Ration Card (AAY / BPL / PHH)',
      kn: 'ಪಡಿತರ ಚೀಟಿ (AAY / BPL / PHH)',
      hi: 'राशन कार्ड (AAY / BPL / PHH)',
    },
    whereToGet: {
      en: 'Karnataka Food & Civil Supplies portal (ahara.kar.nic.in) or nearest Grama One / Karnataka One centre.',
      kn: 'ಆಹಾರ ಮತ್ತು ನಾಗರಿಕ ಸರಬರಾಜು ಪೋರ್ಟಲ್ (ahara.kar.nic.in) ಅಥವಾ ಗ್ರಾಮ ಒನ್ / ಕರ್ನಾಟಕ ಒನ್ ಕೇಂದ್ರ.',
      hi: 'कर्नाटक खाद्य एवं नागरिक आपूर्ति पोर्टल (ahara.kar.nic.in) या नजदीकी ग्राम वन केंद्र।',
    },
    typicalValidity: 'Ongoing (keep e-KYC updated)',
    ocrHints: ['ration card', 'ahara', 'bpl', 'aay', 'phh', 'priority household'],
  },
  {
    code: 'income_certificate',
    names: {
      en: 'Income Certificate (Tahsildar / Nadakacheri)',
      kn: 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ (ತಹಶೀಲ್ದಾರ್ / ನಾಡಕಚೇರಿ)',
      hi: 'आय प्रमाण पत्र (तहसीलदार / नादकचेरी)',
    },
    whereToGet: {
      en: 'Apply online at nadakacheri.karnataka.gov.in or visit your local Nadakacheri / Atalji Janasnehi Kendra.',
      kn: 'nadakacheri.karnataka.gov.in ನಲ್ಲಿ ಆನ್‌ಲೈನ್ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಅಥವಾ ನಿಮ್ಮ ನಾಡಕಚೇರಿಗೆ ಭೇಟಿ ನೀಡಿ.',
      hi: 'nadakacheri.karnataka.gov.in पर ऑनलाइन आवेदन करें या स्थानीय नादकचेरी केंद्र जाएँ।',
    },
    typicalValidity: '5 years in Karnataka',
    ocrHints: ['income certificate', 'tahsildar', 'nadakacheri', 'annual income', 'rd number'],
  },
  {
    code: 'caste_certificate',
    names: {
      en: 'Caste Certificate (SC / ST / OBC)',
      kn: 'ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ (SC / ST / OBC)',
      hi: 'जाति प्रमाण पत्र (SC / ST / OBC)',
    },
    whereToGet: {
      en: 'Apply at nadakacheri.karnataka.gov.in or Grama One centre with school TC and family declaration.',
      kn: 'nadakacheri.karnataka.gov.in ಅಥವಾ ಗ್ರಾಮ ಒನ್ ಕೇಂದ್ರದಲ್ಲಿ ಶಾಲಾ ವರ್ಗಾವಣೆ ಪತ್ರದೊಂದಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
      hi: 'nadakacheri.karnataka.gov.in या ग्राम वन केंद्र पर आवेदन करें।',
    },
    typicalValidity: 'Lifetime for SC/ST; 5 years for OBC/Category-1',
    ocrHints: ['caste certificate', 'tahsildar', 'scheduled caste', 'scheduled tribe', 'backward class'],
  },
  {
    code: 'bank_passbook',
    names: {
      en: 'Bank Passbook (Aadhaar-seeded Savings Account)',
      kn: 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ (ಆಧಾರ್ ಲಿಂಕ್ ಆದ ಖಾತೆ)',
      hi: 'बैंक पासबुक (आधार से जुड़ा बचत खाता)',
    },
    whereToGet: {
      en: 'Your bank branch. If you do not have one, open a zero-balance PM Jan Dhan account at any nationalised or grameena bank.',
      kn: 'ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಶಾಖೆ. ಖಾತೆ ಇಲ್ಲದಿದ್ದರೆ ಯಾವುದೇ ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ಶೂನ್ಯ ಬ್ಯಾಲೆನ್ಸ್ ಜನ್ ಧನ್ ಖಾತೆ ತೆರೆಯಿರಿ.',
      hi: 'अपनी बैंक शाखा से। खाता न होने पर किसी भी बैंक में ज़ीरो-बैलेंस जन धन खाता खुलवाएँ।',
    },
    typicalValidity: 'Active account',
    ocrHints: ['ifsc', 'account no', 'passbook', 'branch', 'bank'],
  },
  {
    code: 'land_rtc',
    names: {
      en: 'Land Ownership Record (RTC / Pahani)',
      kn: 'ಭೂ ದಾಖಲೆ (ಪಹಣಿ / RTC)',
      hi: 'भूमि स्वामित्व रिकॉर्ड (RTC / पहनी)',
    },
    whereToGet: {
      en: 'Download certified RTC from landrecords.karnataka.gov.in (Bhoomi) or nearest Grama One centre.',
      kn: 'landrecords.karnataka.gov.in (ಭೂಮಿ) ಪೋರ್ಟಲ್ ಅಥವಾ ಗ್ರಾಮ ಒನ್ ಕೇಂದ್ರದಿಂದ ಪಡೆಯಿರಿ.',
      hi: 'landrecords.karnataka.gov.in (भूमि पोर्टल) या नजदीकी ग्राम वन केंद्र से प्राप्त करें।',
    },
    typicalValidity: 'Current agricultural year',
    ocrHints: ['rtc', 'pahani', 'survey', 'bhoomi', 'cultivator', 'khata'],
  },
  {
    code: 'age_proof',
    names: {
      en: 'Age Proof (Birth Certificate / SSLC Marks Card / Voter ID)',
      kn: 'ವಯಸ್ಸಿನ ದಾಖಲೆ (ಜನನ ಪ್ರಮಾಣಪತ್ರ / ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಅಂಕಪಟ್ಟಿ)',
      hi: 'आयु प्रमाण (जन्म प्रमाण पत्र / 10वीं अंकपत्र / वोटर आईडी)',
    },
    whereToGet: {
      en: 'Municipal / Gram Panchayat office, school records, or DigiLocker.',
      kn: 'ನಗರಸಭೆ / ಗ್ರಾಮ ಪಂಚಾಯಿತಿ, ಶಾಲಾ ದಾಖಲೆ ಅಥವಾ DigiLocker.',
      hi: 'नगर पालिका / ग्राम पंचायत, स्कूल रिकॉर्ड या DigiLocker।',
    },
    typicalValidity: 'Permanent',
    ocrHints: ['date of birth', 'birth certificate', 'sslc', 'dob', 'year of birth'],
  },
  {
    code: 'residence_proof',
    names: {
      en: 'Karnataka Residence / Domicile Proof',
      kn: 'ಕರ್ನಾಟಕ ನಿವಾಸಿ ಪ್ರಮಾಣಪತ್ರ',
      hi: 'कर्नाटक निवास प्रमाण पत्र',
    },
    whereToGet: {
      en: 'Nadakacheri portal (nadakacheri.karnataka.gov.in), ration card, or electricity bill.',
      kn: 'ನಾಡಕಚೇರಿ ಪೋರ್ಟಲ್, ಪಡಿತರ ಚೀಟಿ ಅಥವಾ ವಿದ್ಯುತ್ ಬಿಲ್.',
      hi: 'नादकचेरी पोर्टल, राशन कार्ड या बिजली बिल।',
    },
    typicalValidity: 'Ongoing',
    ocrHints: ['residence', 'domicile', 'karnataka', 'address', 'bescom', 'cesc', 'mescom', 'hescom'],
  },
  {
    code: 'udid_disability',
    names: {
      en: 'Disability Certificate / UDID Card',
      kn: 'ಅಂಗವಿಕಲರ ಪ್ರಮಾಣಪತ್ರ / UDID ಕಾರ್ಡ್',
      hi: 'दिव्यांगता प्रमाण पत्र / UDID कार्ड',
    },
    whereToGet: {
      en: 'Apply online at swavlambancard.gov.in and complete medical assessment at the district hospital.',
      kn: 'swavlambancard.gov.in ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಜಿಲ್ಲಾ ಆಸ್ಪತ್ರೆಯಲ್ಲಿ ವೈದ್ಯಕೀಯ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳಿಸಿ.',
      hi: 'swavlambancard.gov.in पर आवेदन करें और जिला अस्पताल में मेडिकल जाँच कराएँ।',
    },
    typicalValidity: 'As stated on certificate',
    ocrHints: ['udid', 'disability', 'percentage', 'medical board', 'swavlamban'],
  },
  {
    code: 'business_project_report',
    names: {
      en: 'Simple Business / Activity Plan or Vendor Certificate',
      kn: 'ಸರಳ ವ್ಯಾಪಾರ ಯೋಜನೆ / ವ್ಯಾಪಾರಿ ಪ್ರಮಾಣಪತ್ರ',
      hi: 'सरल व्यवसाय योजना / वेंडर प्रमाण पत्र',
    },
    whereToGet: {
      en: 'Prepared with your local District Industries Centre (DIC), Urban Local Body (for vendors), or bank branch.',
      kn: 'ಜಿಲ್ಲಾ ಕೈಗಾರಿಕಾ ಕೇಂದ್ರ (DIC), ನಗರ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆ ಅಥವಾ ಬ್ಯಾಂಕ್ ಶಾಖೆಯ ನೆರವಿನಿಂದ ತಯಾರಿಸಿ.',
      hi: 'जिला उद्योग केंद्र (DIC), नगर निकाय या बैंक शाखा की मदद से तैयार करें।',
    },
    typicalValidity: 'Current application',
    ocrHints: ['project report', 'vending certificate', 'udyam', 'enterprise', 'quotation'],
  },
  {
    code: 'student_bonafide',
    names: {
      en: 'Student Bonafide / Admission & Previous Marks Card',
      kn: 'ವಿದ್ಯಾರ್ಥಿ ಬೋನಾಫೈಡ್ ಮತ್ತು ಹಿಂದಿನ ಅಂಕಪಟ್ಟಿ',
      hi: 'छात्र बोनाफाइड प्रमाण पत्र और पिछली अंकतालिका',
    },
    whereToGet: {
      en: 'Your school, PU college, ITI, or university office (or DigiLocker for marks cards).',
      kn: 'ನಿಮ್ಮ ಶಾಲೆ, ಕಾಲೇಜು ಅಥವಾ ವಿಶ್ವವಿದ್ಯಾಲಯದ ಕಚೇರಿ.',
      hi: 'अपने स्कूल, कॉलेज या विश्वविद्यालय कार्यालय से।',
    },
    typicalValidity: 'Current academic year',
    ocrHints: ['bonafide', 'marks', 'college', 'school', 'student', 'admission'],
  },
  {
    code: 'electricity_bill',
    names: {
      en: 'Domestic Electricity Bill (ESCOM Account ID)',
      kn: 'ಗೃಹ ವಿದ್ಯುತ್ ಬಿಲ್ (ESCOM ಖಾತೆ ಸಂಖ್ಯೆ)',
      hi: 'घरेलू बिजली बिल (ESCOM खाता संख्या)',
    },
    whereToGet: {
      en: 'Your monthly BESCOM / MESCOM / CESC / HESCOM / GESCOM bill.',
      kn: 'ನಿಮ್ಮ ಮಾಸಿಕ BESCOM / MESCOM / CESC / HESCOM / GESCOM ಬಿಲ್.',
      hi: 'आपका मासिक बिजली बिल (BESCOM / CESC / HESCOM / MESCOM / GESCOM)।',
    },
    typicalValidity: 'Recent 3 months',
    ocrHints: ['account id', 'bescom', 'cesc', 'hescom', 'mescom', 'gescom', 'kwh', 'electricity'],
  },
];
