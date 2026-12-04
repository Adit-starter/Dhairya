import { FaqEntry } from '../types';

// Demo data: Predefined multilingual agricultural FAQ pairs for rule-based Ask matcher
// Future integration: Replace matcher in src/utils/faqMatcher.ts with an LLM API endpoint
export const FAQS: FaqEntry[] = [
  {
    id: 'faq_soybean_sow',
    keywords: ['soybean', 'sow', 'when', 'सोयाबीन', 'पेरणी', 'कधी', 'केव्हा', 'सोयाबीन', 'बुवाई', 'कब'],
    question: {
      mr: 'सोयाबीनची पेरणी कधी करावी?',
      hi: 'सोयाबीन की बुवाई कब करनी चाहिए?',
      en: 'When should I sow soybean?',
    },
    answer: {
      mr: 'चांगला पाऊस (७५ ते १०० मिमी, म्हणजे जमीन एक वीत ओली झाल्यावर) १५ जून ते १० जुलै दरम्यान सोयाबीन पेरावे. कोरड्या जमिनीत पेरणी टाळा. एकरी २५–३० किलो बियाणे पुरेसे आहे.',
      hi: 'अच्छी बारिश (75 से 100 मिमी, यानी मिट्टी लगभग 4-6 इंच गीली होने पर) 15 जून से 10 जुलाई के बीच सोयाबीन बोएं। सूखी मिट्टी में बुवाई न करें। प्रति एकड़ 25–30 किलो बीज काफी है।',
      en: 'Sow soybean between 15 June and 10 July only after good monsoon rain (75–100 mm, when soil is moist 4–6 inches deep). Avoid dry sowing. Use 25–30 kg seed/acre.',
    },
    source: { mr: 'MPKV राहुरी / महाराष्ट्र कृषी विभाग', hi: 'MPKV राहुरी / कृषि विभाग', en: 'MPKV Rahuri / Agri Dept' },
    lastReviewed: '2026-05-15',
  },
  {
    id: 'faq_cotton_water',
    keywords: ['cotton', 'water', 'irrigation', 'कापूस', 'पाणी', 'सिंचन', 'कपास', 'पानी', 'सिंचाई'],
    question: {
      mr: 'कापसाला किती पाणी लागते?',
      hi: 'कपास को कितना पानी चाहिए?',
      en: 'How much water does cotton need?',
    },
    answer: {
      mr: 'खरीप कापूस पावसावर येतो, पण पावसाने खंड दिल्यास पाते लागताना (४५ दिवस), फुलोऱ्यात आणि बोंडे भरताना (७५–१०० दिवस) पाणी देणे गरजेचे असते. ठिबक सिंचनाने ४०% पाणी वाचते.',
      hi: 'खरीफ कपास बारिश से हो जाता है, लेकिन बारिश रुकने पर कलियां बनते समय (45 दिन), फूल आते समय और टिंडे भरते समय (75–100 दिन) सिंचाई जरूरी है। ड्रिप से 40% पानी बचता है।',
      en: 'Kharif cotton mostly runs on monsoon rain, but needs watering if rain pauses during squaring (45 days), flowering, and boll filling (75–100 days). Drip irrigation cuts water use by ~40%.',
    },
    source: { mr: 'CICR नागपूर', hi: 'CICR नागपुर', en: 'CICR Nagpur' },
    lastReviewed: '2026-05-10',
  },
  {
    id: 'faq_onion_pest',
    keywords: ['onion', 'pest', 'thrips', 'blight', 'disease', 'कांदा', 'कीड', 'रोग', 'फुलकिडे', 'करपा', 'प्याज', 'कीट', 'झुलसा'],
    question: {
      mr: 'कांद्यावर कीड किंवा करपा आला तर काय करावे?',
      hi: 'प्याज में कीट या झुलसा लगे तो क्या करें?',
      en: 'What to do for pest on onion?',
    },
    answer: {
      mr: 'पातीवर चांदीसारख्या रेषा म्हणजे फुलकिडे (थ्रिप्स) आणि जांभळे ठिपके म्हणजे करपा. एकरी १० निळे चिकट सापळे लावा, तुषारने हलके पाणी द्या, आणि निंबोळी अर्कासोबत स्टीकर वापरून फवारणी करा. जास्त प्रादुर्भाव असल्यास कृषी कार्यालयाशी संपर्क साधा.',
      hi: 'पत्तों पर सफेद धारियां थ्रिप्स की हैं और बैंगनी धब्बे करपा (झुलसा) के। प्रति एकड़ 10 नीले चिपचिपे ट्रैप लगाएं, स्प्रिंकलर से हल्की सिंचाई दें, और स्टीकर मिलाकर नीम अर्क छिड़कें। प्रकोप अधिक हो तो कृषि कार्यालय से पूछें।',
      en: 'Silvery streaks mean thrips and purple ovals mean purple blotch. Put 10 blue sticky traps/acre, give a light sprinkler wash, and spray neem extract with a sticker. Call your Krishi office if severe.',
    },
    source: { mr: 'DOGR राजगुरुनगर', hi: 'DOGR राजगुरुनगर', en: 'DOGR Rajgurunagar' },
    lastReviewed: '2026-05-14',
  },
  {
    id: 'faq_pm_kisan',
    keywords: ['pm-kisan', 'pm kisan', 'kisan', 'scheme', 'money', 'योजना', 'पीएम-किसान', 'पीएम किसान', 'पैसे', 'हप्ता', 'किश्त', 'कैसे'],
    question: {
      mr: 'पीएम-किसान (PM-KISAN) चा लाभ कसा मिळवायचा?',
      hi: 'पीएम-किसान (PM-KISAN) का लाभ कैसे मिलेगा?',
      en: 'How to get PM-KISAN?',
    },
    answer: {
      mr: 'पीएम-किसानमधून वर्षाला ₹६,००० (आणि महाराष्ट्रात नमो शेतकरीचे ₹६,०००) मिळतात. यासाठी आधार कार्ड, ७/१२ उतारा आणि आधार-लिंक बँक पासबुक घेऊन जवळच्या CSC केंद्रात जाऊन नोंदणी व e-KYC पूर्ण करा.',
      hi: 'पीएम-किसान से सालाना ₹6,000 (और महाराष्ट्र में नमो शेतकरी से ₹6,000 अतिरिक्त) मिलते हैं। आधार कार्ड, 7/12 कागज और आधार-लिंक बैंक पासबुक लेकर नजदीकी CSC केंद्र पर पंजीकरण व e-KYC कराएं।',
      en: 'PM-KISAN gives ₹6,000/year (plus ₹6,000 under Namo Shetkari in Maharashtra). Take your Aadhaar, 7/12 land record, and Aadhaar-linked bank passbook to your nearest CSC centre to register and complete e-KYC.',
    },
    source: { mr: 'महाराष्ट्र कृषी विभाग / PM-KISAN', hi: 'कृषि विभाग / PM-KISAN', en: 'Maharashtra Agri Dept / PM-KISAN' },
    lastReviewed: '2026-05-01',
  },
  {
    id: 'faq_soil_test',
    keywords: ['soil', 'soil test', 'soil testing', 'ph', 'माती', 'तपासणी', 'परीक्षण', 'मिट्टी', 'जांच'],
    question: {
      mr: 'माती तपासणी कुठे आणि कशी करावी?',
      hi: 'मिट्टी की जांच कहां और कैसे कराएं?',
      en: 'How and where to test my soil?',
    },
    answer: {
      mr: 'शेतातील ५–६ ठिकाणांहून ६ इंच खोल माती एकत्र करून ५०० ग्रॅम नमुना जवळच्या शासकीय माती प्रयोगशाळेत किंवा KVK मध्ये द्या. खर्चाचा दर फक्त ₹५०–१०० आहे आणि खतांचा खर्च २०% पर्यंत वाचतो.',
      hi: 'खेत में 5–6 जगह से 6 इंच गहरी मिट्टी मिलाकर 500 ग्राम नमूना नजदीकी सरकारी मिट्टी प्रयोगशाला या KVK में दें। खर्च केवल ₹50–100 है और खाद का खर्च 20% तक बचता है।',
      en: 'Collect 500g soil mixed from 5–6 spots (6 inches deep) and submit to your District Soil Lab or KVK. It costs only ₹50–100 and cuts fertilizer waste by up to 20%.',
    },
    source: { mr: 'मृदा आरोग्य कार्ड योजना', hi: 'मृदा स्वास्थ्य कार्ड योजना', en: 'Soil Health Card Scheme' },
    lastReviewed: '2026-05-03',
  },
  {
    id: 'faq_drip_subsidy',
    keywords: ['drip', 'sprinkler', 'subsidy', 'ठिबक', 'तुषार', 'अनुदान', 'ड्रिप', 'सब्सिडी'],
    question: {
      mr: 'ठिबक सिंचनावर अनुदान कसे मिळते?',
      hi: 'ड्रिप सिंचाई पर सब्सिडी कैसे मिलती है?',
      en: 'How do I get drip irrigation subsidy?',
    },
    answer: {
      mr: 'MahaDBT पोर्टलवर (किंवा CSC केंद्रातून) PMKSY योजनेअंतर्गत अर्ज करा. अल्पभूधारक शेतकऱ्यांना ५५% ते ८०% अनुदान मिळते. पूर्वसंमती मिळाल्यावरच संच बसवा.',
      hi: 'MahaDBT पोर्टल (या CSC केंद्र) से PMKSY योजना में आवेदन करें। छोटे किसानों को 55% से 80% सब्सिडी मिलती है। पूर्व-स्वीकृति मिलने के बाद ही सेट लगवाएं।',
      en: 'Apply under PMKSY on the MahaDBT portal or via a CSC centre. Small farmers receive 55%–80% subsidy. Install only after getting pre-sanction.',
    },
    source: { mr: 'MahaDBT महाराष्ट्र', hi: 'MahaDBT महाराष्ट्र', en: 'MahaDBT Maharashtra' },
    lastReviewed: '2026-05-08',
  },
];
