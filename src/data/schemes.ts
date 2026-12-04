import { SchemeEntry } from '../types';

// Demo data: Key Central & Maharashtra government agricultural schemes
// Clearly noted in UI as demo summary requiring verification at local Krishi office / MahaDBT
export const SCHEMES: SchemeEntry[] = [
  {
    id: 'pm_kisan',
    name: { mr: 'पीएम-किसान सन्मान निधी (PM-KISAN)', hi: 'पीएम-किसान सम्मान निधि', en: 'PM-KISAN Samman Nidhi' },
    benefit: { mr: 'दरवर्षी ₹६,००० थेट बँक खात्यात (तीन हप्त्यांत प्रत्येकी ₹२,०००).', hi: 'हर साल ₹6,000 सीधे बैंक खाते में (3 किश्तों में ₹2,000)।', en: '₹6,000/year directly into bank account (3 installments of ₹2,000).' },
    eligibility: { mr: 'स्वतःच्या नावावर शेतीची जमीन असलेली शेतकरी कुटुंबे.', hi: 'खुद के नाम कृषि भूमि वाले किसान परिवार।', en: 'Landholding farmer families with cultivable land in their name.' },
    documents: [
      { mr: 'आधार कार्ड', hi: 'आधार कार्ड', en: 'Aadhaar Card' },
      { mr: '७/१२ उतारा (जमिनीचा दाखला)', hi: '7/12 जमीन का कागज', en: '7/12 Land Record Extract' },
      { mr: 'बँक पासबुक (आधार लिंक असलेले)', hi: 'आधार लिंक बैंक पासबुक', en: 'Aadhaar-linked Bank Passbook' },
    ],
    steps: [
      { mr: '१. जवळच्या CSC किंवा आपले सरकार सेवा केंद्रावर जा.', hi: '1. नजदीकी CSC या सेवा केंद्र पर जाएं।', en: '1. Visit your nearest CSC / Aaple Sarkar Kendra.' },
      { mr: '२. आधार e-KYC आणि ७/१२ नोंदणी पूर्ण करा.', hi: '2. आधार e-KYC और जमीन विवरण दर्ज कराएं।', en: '2. Complete Aadhaar e-KYC and land verification.' },
      { mr: '३. हप्त्याची स्थिती pmkisan.gov.in वर किंवा तलाठ्याकडे तपासा.', hi: '3. किश्त की स्थिति पोर्टल या पटवारी से जांचें।', en: '3. Check installment status on pmkisan.gov.in or via Talathi.' },
    ],
    officialNote: { mr: 'अंतिम अटी आणि पात्रता कृषी सहाय्यक किंवा अधिकृत पोर्टलवर तपासा.', hi: 'अंतिम नियम और पात्रता कृषि कार्यालय या पोर्टल पर जांचें।', en: 'Please verify final rules and eligibility at your local Krishi office or official portal.' },
    source: { mr: 'भारत सरकार कृषी मंत्रालय', hi: 'कृषि मंत्रालय, भारत सरकार', en: 'Ministry of Agriculture, Govt. of India' },
    lastReviewed: '2026-05-01',
  },
  {
    id: 'namo_shetkari',
    name: { mr: 'नमो शेतकरी महासन्मान निधी (महाराष्ट्र)', hi: 'नमो शेतकरी महासम्मान निधि (महाराष्ट्र)', en: 'Namo Shetkari Mahasanman Nidhi' },
    benefit: { mr: 'महाराष्ट्रातील शेतकऱ्यांना पीएम-किसान व्यतिरिक्त दरवर्षी अतिरिक्त ₹६,००० मदत.', hi: 'महाराष्ट्र के किसानों को पीएम-किसान के अलावा सालाना ₹6,000 अतिरिक्त सहायता।', en: 'Extra ₹6,000/year for Maharashtra farmers on top of PM-KISAN.' },
    eligibility: { mr: 'पीएम-किसान योजनेत पात्र असलेले महाराष्ट्रातील सर्व शेतकरी.', hi: 'पीएम-किसान योजना में पात्र महाराष्ट्र के सभी किसान।', en: 'All Maharashtra farmers already eligible under PM-KISAN.' },
    documents: [
      { mr: 'PM-KISAN नोंदणी क्रमांक', hi: 'PM-KISAN पंजीकरण संख्या', en: 'PM-KISAN Registration ID' },
      { mr: 'आधार व बँक खाते (DBT सुरु असलेले)', hi: 'आधार व DBT सक्रिय बैंक खाता', en: 'Aadhaar & DBT-enabled Bank Account' },
      { mr: '७/१२ आणि ८-अ उतारा', hi: '7/12 और 8-A खतौनी', en: '7/12 & 8-A Land Extract' },
    ],
    steps: [
      { mr: '१. PM-KISAN मधील तुमचे e-KYC व बँक आधार सीडिंग पूर्ण असल्याची खात्री करा.', hi: '1. सुनिश्चित करें कि PM-KISAN में e-KYC और आधार सीडिंग पूरी है।', en: '1. Ensure your PM-KISAN e-KYC and Aadhaar bank seeding are active.' },
      { mr: '२. स्वतंत्र नवीन अर्जाची सहसा गरज नसते.', hi: '2. अलग से नया आवेदन करने की आवश्यकता नहीं होती।', en: '2. Separate fresh registration is normally not required.' },
      { mr: '३. हप्ता न आल्यास तालुका कृषी कार्यालयात तपासणी करा.', hi: '3. किश्त न आने पर तालुका कृषि कार्यालय में जांच कराएं।', en: '3. Contact Taluka Krishi office if an installment is missed.' },
    ],
    officialNote: { mr: 'शासन निर्णयानुसार नियम बदलू शकतात; कृषी कार्यालयात खात्री करा.', hi: 'सरकारी नियमों के अनुसार बदलाव संभव है; कृषि कार्यालय में जांचें।', en: 'Verify latest Maharashtra Govt GR at your local Krishi office.' },
    source: { mr: 'महाराष्ट्र कृषी विभाग', hi: 'महाराष्ट्र कृषि विभाग', en: 'Maharashtra Agri Dept' },
    lastReviewed: '2026-05-01',
  },
  {
    id: 'pmfby',
    name: { mr: 'प्रधानमंत्री पीक विमा योजना (PMFBY)', hi: 'प्रधानमंत्री फसल बीमा योजना', en: 'PM Fasal Bima Yojana (Crop Insurance)' },
    benefit: { mr: 'अवकाळी पाऊस, दुष्काळ किंवा गारपिटीमुळे पीक नुकसान झाल्यास विमा भरपाई.', hi: 'बेमौसम बारिश, सूखा या ओलावृष्टि से फसल नुकसान पर बीमा मुआवजा।', en: 'Insurance payout if crops fail due to drought, heavy rain, or hail.' },
    eligibility: { mr: 'कर्जदार व बिगर-कर्जदार दोन्ही शेतकरी (भाडेपट्टी शेतकऱ्यांसह).', hi: 'ऋणी और गैर-ऋणी सभी किसान (बटाईदार सहित)।', en: 'Both loanee and non-loanee farmers (including tenant farmers).' },
    documents: [
      { mr: 'आधार कार्ड व बँक पासबुक', hi: 'आधार कार्ड व बैंक पासबुक', en: 'Aadhaar & Bank Passbook' },
      { mr: '७/१२ उतारा आणि पीक पेरा नोंद', hi: '7/12 व फसल बुवाई प्रमाण', en: '7/12 Extract & Crop Sowing Certificate' },
    ],
    steps: [
      { mr: '१. हंगामाच्या अंतिम तारखेपूर्वी CSC केंद्र, बँक किंवा pmfby.gov.in वर अर्ज करा.', hi: '1. अंतिम तिथि से पहले CSC, बैंक या पोर्टल पर आवेदन करें।', en: '1. Apply via CSC, bank, or pmfby.gov.in before season deadline.' },
      { mr: '२. शासनाच्या नियमानुसार नाममात्र विमा हप्ता भरा आणि पावती जपून ठेवा.', hi: '2. तय बीमा प्रीमियम भरें और रसीद संभाल कर रखें।', en: '2. Pay the nominal seasonal premium and keep your receipt.' },
      { mr: '३. नैसर्गिक आपत्तीने नुकसान झाल्यास ७२ तासांत विमा कंपनी/अ‍ॅपवर कळवा.', hi: '3. नुकसान होने पर 72 घंटे में ऐप या कंपनी को सूचना दें।', en: '3. Report localized crop damage within 72 hours on the app/helpline.' },
    ],
    officialNote: { mr: 'दर हंगामात विमा हप्ता व अंतिम तारीख बदलते. CSC केंद्रावर खात्री करा.', hi: 'हर मौसम में प्रीमियम और अंतिम तिथि बदलती है। CSC पर जांचें।', en: 'Seasonal deadlines and premiums vary; verify at CSC or Krishi office.' },
    source: { mr: 'PMFBY पोर्टल / कृषी विभाग', hi: 'PMFBY पोर्टल / कृषि विभाग', en: 'PMFBY Portal / Agri Dept' },
    lastReviewed: '2026-05-05',
  },
  {
    id: 'pmksy',
    name: { mr: 'प्रधानमंत्री कृषी सिंचन योजना (ठिबक / तुषार अनुदान)', hi: 'पीएम कृषि सिंचाई योजना (ड्रिप / स्प्रिंकलर सब्सिडी)', en: 'PMKSY – Per Drop More Crop' },
    benefit: { mr: 'ठिबक आणि तुषार सिंचन संच बसवण्यासाठी खर्चावर ५५% ते ८०% पर्यंत अनुदान.', hi: 'ड्रिप और स्प्रिंकलर लगाने पर लागत का 55% से 80% तक अनुदान।', en: '55%–80% subsidy on installing drip or sprinkler irrigation sets.' },
    eligibility: { mr: 'अल्प व अत्यल्प भूधारक शेतकरी आणि ज्यांच्या शेतात पाण्याचा स्रोत आहे.', hi: 'छोटे व सीमांत किसान जिनके खेत में पानी का स्रोत उपलब्ध है।', en: 'Small & marginal farmers with an available water source on farm.' },
    documents: [
      { mr: '७/१२ व ८-अ (पाणी स्रोताची नोंद)', hi: '7/12 व 8-A (पानी स्रोत सहित)', en: '7/12 & 8-A (showing water source)' },
      { mr: 'आधार व बँक पासबुक', hi: 'आधार व बैंक पासबुक', en: 'Aadhaar & Bank Passbook' },
      { mr: 'मान्यताप्राप्त कंपनीचे कोटेशन', hi: 'मान्यताप्राप्त कंपनी का कोटेशन', en: 'Registered dealer quotation' },
    ],
    steps: [
      { mr: '१. MahaDBT (mahadbt.maharashtra.gov.in) पोर्टलवर ऑनलाइन अर्ज करा.', hi: '1. MahaDBT पोर्टल पर ऑनलाइन आवेदन करें।', en: '1. Apply online on MahaDBT Farmer Portal.' },
      { mr: '२. लॉटरीमध्ये निवड व पूर्वसंमती मिळाल्यावरच संच बसवा.', hi: '2. लॉटरी चयन और पूर्व-स्वीकृति मिलने के बाद ही सेट लगवाएं।', en: '2. Install equipment only after receiving pre-approval letter.' },
      { mr: '३. कृषी अधिकाऱ्यांच्या मोका तपासणीनंतर अनुदान थेट बँकेत जमा होते.', hi: '3. कृषि अधिकारी की जांच के बाद सब्सिडी सीधे खाते में आती है।', en: '3. Subsidy is credited to your bank after field inspection.' },
    ],
    officialNote: { mr: 'पूर्वसंमतीशिवाय खरेदी केल्यास अनुदान मिळत नाही. कृषी सहाय्यकाशी बोला.', hi: 'पूर्व-स्वीकृति के बिना खरीद पर सब्सिडी नहीं मिलती। कृषि सहायक से पूछें।', en: 'Do not purchase before MahaDBT pre-sanction. Verify locally.' },
    source: { mr: 'MahaDBT महाराष्ट्र', hi: 'MahaDBT महाराष्ट्र', en: 'MahaDBT Maharashtra' },
    lastReviewed: '2026-05-08',
  },
  {
    id: 'magel_shettale',
    name: { mr: 'मागेल त्याला शेततळे योजना (महाराष्ट्र)', hi: 'मागेल त्याला शेततले योजना (खेत तालाब)', en: 'Magel Tyala Shettale (Farm Pond Subsidy)' },
    benefit: { mr: 'शेतात पावसाचे पाणी साठवण्यासाठी शेततळे व प्लास्टिक अस्तरीकरणासाठी अनुदान.', hi: 'खेत में बारिश का पानी बचाने हेतु तालाब व प्लास्टिक लाइनिंग पर सब्सिडी।', en: 'Subsidy to dig a farm pond and line it to store monsoon rainwater.' },
    eligibility: { mr: 'किमान ०.६० हेक्टर (दीड एकर) जमीन असलेले महाराष्ट्रातील शेतकरी.', hi: 'कम से कम 0.60 हेक्टेयर जमीन वाले महाराष्ट्र के किसान।', en: 'Maharashtra farmers owning at least 0.60 hectare (~1.5 acres).' },
    documents: [
      { mr: '७/१२ व ८-अ उतारा', hi: '7/12 और 8-A कागज', en: '7/12 & 8-A Land Extracts' },
      { mr: 'आधार व बँक तपशील', hi: 'आधार और बैंक विवरण', en: 'Aadhaar & Bank Account' },
    ],
    steps: [
      { mr: '१. MahaDBT वर "शेततळे" घटकाखाली अर्ज भरा.', hi: '1. MahaDBT पर "फार्म पॉन्ड" विकल्प में आवेदन करें।', en: '1. Apply under Farm Pond on MahaDBT portal.' },
      { mr: '२. तांत्रिक तपासणी व कामाचा आदेश (Work Order) मिळाल्यावर खोदकाम सुरू करा.', hi: '2. तकनीकी जांच व कार्य आदेश मिलने पर खुदाई शुरू करें।', en: '2. Start digging after site survey and Work Order.' },
      { mr: '३. मोजमाप व फोटो अपलोड झाल्यावर अनुदान खात्यात मिळते.', hi: '3. माप और फोटो अपलोड होने के बाद अनुदान खाते में आता है।', en: '3. Subsidy is released after measurement and geo-tag verification.' },
    ],
    officialNote: { mr: 'अनुदान मर्यादा शेततळ्याच्या आकारानुसार बदलते.', hi: 'सब्सिडी राशि तालाब के आकार पर निर्भर करती है।', en: 'Subsidy limit depends on pond dimensions.' },
    source: { mr: 'महाराष्ट्र कृषी विभाग / MahaDBT', hi: 'महाराष्ट्र कृषि विभाग', en: 'Maharashtra Agri Dept' },
    lastReviewed: '2026-05-03',
  },
  {
    id: 'kcc',
    name: { mr: 'किसान क्रेडिट कार्ड (KCC)', hi: 'किसान क्रेडिट कार्ड (KCC)', en: 'Kisan Credit Card (KCC)' },
    benefit: { mr: 'बियाणे व खतांसाठी कमी व्याजदरात (वेळेवर फेडल्यास ४% व्याज) पीक कर्ज.', hi: 'बीज व खाद के लिए कम ब्याज दर (समय पर चुकाने पर 4% ब्याज) पर फसल ऋण।', en: 'Low-interest crop loan (~4% effective on timely repayment) for seeds & inputs.' },
    eligibility: { mr: 'सर्व शेतकरी, वाटेकरी किंवा भाडेपट्टीने शेती करणारे.', hi: 'सभी किसान, पट्टेदार और बटाईदार किसान।', en: 'All farmers, joint-borrowers, and tenant cultivators.' },
    documents: [
      { mr: 'आधार कार्ड व पॅन/मतदार कार्ड', hi: 'आधार व पहचान पत्र', en: 'Aadhaar & ID Proof' },
      { mr: '७/१२ उतारा (किंवा भाडेकरार)', hi: '7/12 जमीन कागज', en: '7/12 Land Extract' },
      { mr: 'पासपोर्ट साईज २ फोटो', hi: '2 पासपोर्ट फोटो', en: '2 Passport Photos' },
    ],
    steps: [
      { mr: '१. जवळच्या सहकारी सोसायटी (PACS) किंवा राष्ट्रीयकृत बँकेत जा.', hi: '1. नजदीकी सहकारी बैंक या राष्ट्रीयकृत बैंक शाखा में जाएं।', en: '1. Visit your nearest cooperative society (PACS) or bank branch.' },
      { mr: '२. KCC अर्ज भरा आणि जमिनीची कागदपत्रे जोडा.', hi: '2. KCC फॉर्म भरकर जमीन के कागज जमा करें।', en: '2. Fill KCC form and attach land & ID proofs.' },
      { mr: '३. १५ दिवसांत कार्ड मंजूर होते; १ वर्षात कर्ज फेडल्यास व्याज सवलत मिळते.', hi: '3. 15 दिनों में कार्ड बनता है; समय पर चुकाने पर ब्याज छूट मिलती है।', en: '3. Card is issued in ~15 days; repay within 1 year for interest rebate.' },
    ],
    officialNote: { mr: 'सावकारी कर्जाऐवजी बँक KCC वापरणे सुरक्षित व स्वस्त असते.', hi: 'साहूकार के बजाय बैंक KCC सुरक्षित और सस्ता है।', en: 'Safer and far cheaper than informal loans.' },
    source: { mr: 'RBI / नाबार्ड / बँक ऑफ महाराष्ट्र', hi: 'RBI / नाबार्ड', en: 'RBI / NABARD' },
    lastReviewed: '2026-05-01',
  },
];
