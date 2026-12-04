import { PestEntry } from '../types';

// Demo data: Common Maharashtra crop pests and diseases with symptoms, prevention, action
export const PESTS: PestEntry[] = [
  {
    id: 'soybean_ymv',
    cropId: 'soybean',
    cropName: { mr: 'सोयाबीन', hi: 'सोयाबीन', en: 'Soybean' },
    emoji: '🟨',
    name: { mr: 'पिवळा मोझॅक विषाणू (YMV)', hi: 'पीला मोज़ेक वायरस (YMV)', en: 'Yellow Mosaic Virus' },
    type: 'disease',
    symptoms: [
      { mr: 'पानांवर पिवळे व हिरवे चट्टे दिसतात.', hi: 'पत्तों पर पीले और हरे धब्बे दिखते हैं।', en: 'Bright yellow and green patches appear on leaves.' },
      { mr: 'झाडाची वाढ खुंटते व शेंगा कमी लागतात.', hi: 'पौधे की बढ़वार रुकती है और फलियां कम लगती हैं।', en: 'Plant stays stunted with very few pods.' },
    ],
    prevention: [
      { mr: 'रोगप्रतिकारक वाण (उदा. फुले संगम, JS-9305) वापरा.', hi: 'रोगरोधी किस्म (जैसे फुले संगम, JS-9305) बोएं।', en: 'Use tolerant varieties such as Phule Sangam or JS-9305.' },
      { mr: 'पांढऱ्या माशीसाठी एकरी १० पिवळे चिकट सापळे लावा.', hi: 'सफेद मक्खी के लिए प्रति एकड़ 10 पीले चिपचिपे ट्रैप लगाएं।', en: 'Place 10 yellow sticky traps/acre to catch whiteflies.' },
    ],
    action: [
      { mr: 'रोगट झाडे दिसताच मुळासकट उपटून शेताबाहेर नष्ट करा.', hi: 'रोगी पौधे दिखते ही जड़ से उखाड़कर खेत से बाहर नष्ट करें।', en: 'Uproot and destroy infected plants immediately so it does not spread.' },
      { mr: 'पांढरी माशी वाढल्यास कृषी केंद्राच्या सल्ल्याने फवारणी करा.', hi: 'सफेद मक्खी बढ़ने पर कृषि केंद्र की सलाह से छिड़काव करें।', en: 'Consult local Krishi office for safe whitefly control spray.' },
    ],
    source: { mr: 'MPKV राहुरी / कृषी विभाग', hi: 'MPKV राहुरी / कृषि विभाग', en: 'MPKV Rahuri / Agri Dept' },
    lastReviewed: '2026-05-15',
  },
  {
    id: 'soybean_girdle',
    cropId: 'soybean',
    cropName: { mr: 'सोयाबीन', hi: 'सोयाबीन', en: 'Soybean' },
    emoji: '🪲',
    name: { mr: 'चक्रीभुंगा (गर्डल बीटल)', hi: 'गर्डल बीटल (चक्र भृंग)', en: 'Girdle Beetle' },
    type: 'pest',
    symptoms: [
      { mr: 'फांदीवर किंवा खोडावर दोन वर्तुळाकार काप (रिंग) दिसतात.', hi: 'डंठल या तने पर दो गोल कटे हुए छल्ले दिखते हैं।', en: 'Two neat circular cut rings appear around the stem or petiole.' },
      { mr: 'वरचा भाग कोमेजून वाळतो.', hi: 'ऊपरी हिस्सा मुरझाकर सूख जाता है।', en: 'The top shoot above the ring wilts and dries up.' },
    ],
    prevention: [
      { mr: 'उन्हाळ्यात खोल नांगरट करा व पिकांची फेरपालट करा.', hi: 'गर्मी में गहरी जुताई करें और फसल चक्र अपनाएं।', en: 'Deep summer ploughing and rotating away from soybean.' },
      { mr: 'अति दाट पेरणी टाळा.', hi: 'बहुत घनी बुवाई से बचें।', en: 'Avoid overly dense sowing.' },
    ],
    action: [
      { mr: 'सुकलेली पाने-फांद्या तोडून नष्ट करा (त्यात अळी असते).', hi: 'सूखे डंठल तोड़कर नष्ट करें (इनके अंदर इल्ली होती है)।', en: 'Snap off and destroy wilted shoots containing the larva.' },
      { mr: '१०% पेक्षा जास्त झाडे बाधित असल्यास कृषी अधिकाऱ्याचा सल्ला घ्या.', hi: '10% से ज्यादा पौधे प्रभावित हों तो कृषि अधिकारी से सलाह लें।', en: 'If >10% plants are affected, ask Krishi office for recommended spray.' },
    ],
    source: { mr: 'ICAR IISR इंदूर / कृषी विभाग', hi: 'ICAR IISR इंदौर / कृषि विभाग', en: 'ICAR IISR / Agri Dept' },
    lastReviewed: '2026-05-12',
  },
  {
    id: 'cotton_pink_bollworm',
    cropId: 'cotton',
    cropName: { mr: 'कापूस', hi: 'कपास', en: 'Cotton' },
    emoji: '🐛',
    name: { mr: 'गुलाबी बोंड अळी', hi: 'गुलाबी सुंडी', en: 'Pink Bollworm' },
    type: 'pest',
    symptoms: [
      { mr: 'फुले अर्धवट बंद राहून "गुलाब कळी" सारखी दिसतात.', hi: 'फूल आधे बंद रहकर "रोसेट" जैसे दिखते हैं।', en: 'Flowers stay twisted shut in a rosette shape.' },
      { mr: 'बोंड फोडून पाहिल्यास आत गुलाबी अळी व खराब रुई दिसते.', hi: 'टिंडा तोड़ने पर अंदर गुलाबी सुंडी और सड़ी रुई दिखती है।', en: 'Inside green bolls, small pink larvae damage seeds and lint.' },
    ],
    prevention: [
      { mr: '१५०–१६५ दिवसांत कापूस वेचून झाडे उपटून घ्या (फरदड घेऊ नका).', hi: '150–165 दिन में फसल खत्म करें; फरदड़ न लें।', en: 'Terminate crop by 160 days; do not keep ratoon cotton.' },
      { mr: 'फुलोऱ्यापासून एकरी २–५ कामगंध सापळे लावा.', hi: 'फूल आते ही प्रति एकड़ 2–5 फेरोमोन ट्रैप लगाएं।', en: 'Place 2–5 pheromone traps/acre from flowering onward.' },
    ],
    action: [
      { mr: 'रोसेट फुले वेचून नष्ट करा व निंबोळी अर्क ५% फवारा.', hi: 'रोसेट फूल तोड़कर नष्ट करें और 5% नीम अर्क छिड़कें।', en: 'Pluck and destroy rosette flowers; spray 5% neem seed extract.' },
      { mr: 'सापळ्यात सलग ३ दिवस ८ पतंग अडकल्यास कृषी सल्ल्याने फवारणी करा.', hi: 'ट्रैप में लगातार 3 दिन 8 पतंगे आएं तो कृषि सलाह से छिड़काव करें।', en: 'If 8 moths/trap appear for 3 days, consult Krishi officer for spray.' },
    ],
    source: { mr: 'CICR नागपूर / कृषी विभाग', hi: 'CICR नागपुर / कृषि विभाग', en: 'CICR Nagpur / Agri Dept' },
    lastReviewed: '2026-05-10',
  },
  {
    id: 'cotton_whitefly',
    cropId: 'cotton',
    cropName: { mr: 'कापूस', hi: 'कपास', en: 'Cotton' },
    emoji: '🦟',
    name: { mr: 'पांढरी माशी', hi: 'सफेद मक्खी', en: 'Whitefly' },
    type: 'pest',
    symptoms: [
      { mr: 'पानांच्या खालच्या बाजूला बारीक पांढऱ्या माश्या दिसतात.', hi: 'पत्तों के नीचे छोटी सफेद मक्खियां चिपकी दिखती हैं।', en: 'Tiny white insects cluster under leaves.' },
      { mr: 'पानांवर चिकट गोड द्राव व काळी बुरशी जमा होते.', hi: 'पत्तों पर चिपचिपा पदार्थ और काली फफूंद जम जाती है।', en: 'Sticky honeydew and black sooty mould cover leaves.' },
    ],
    prevention: [
      { mr: 'युरिया खत गरजेपेक्षा जास्त देऊ नका.', hi: 'यूरिया खाद जरूरत से ज्यादा न डालें।', en: 'Avoid excessive urea fertilizer which attracts sucking pests.' },
      { mr: 'एकरी १० पिवळे चिकट सापळे लावा.', hi: 'प्रति एकड़ 10 पीले चिपचिपे ट्रैप लगाएं।', en: 'Install 10 yellow sticky traps per acre.' },
    ],
    action: [
      { mr: 'सुरुवातीला निंबोळी तेल किंवा ५% निंबोळी अर्काची फवारणी करा.', hi: 'शुरुआत में नीम तेल या 5% नीम अर्क का छिड़काव करें।', en: 'Spray neem oil or 5% neem extract early in the morning.' },
      { mr: 'ज्वारी किंवा मका बांधावर लावल्यास मित्रकीटक वाढतात.', hi: 'मेड़ पर ज्वार या मक्का लगाने से मित्र कीट बढ़ते हैं।', en: 'Border rows of maize/jowar help beneficial predators thrive.' },
    ],
    source: { mr: 'CICR नागपूर', hi: 'CICR नागपुर', en: 'CICR Nagpur' },
    lastReviewed: '2026-05-10',
  },
  {
    id: 'onion_purple_blotch',
    cropId: 'onion',
    cropName: { mr: 'कांदा', hi: 'प्याज', en: 'Onion' },
    emoji: '🟣',
    name: { mr: 'करपा रोग (पर्पल ब्लॉच)', hi: 'बैंगनी धब्बा रोग (करपा)', en: 'Purple Blotch' },
    type: 'disease',
    symptoms: [
      { mr: 'कांद्याच्या पातीवर खोलगट पांढरे-जांभळे ठिपके पडतात.', hi: 'प्याज की पत्तियों पर सफेद-बैंगनी धब्बे पड़ते हैं।', en: 'Sunken white-to-purple oval spots appear on onion leaves.' },
      { mr: 'पात शेंड्याकडून वाळते व कांदा लहान राहतो.', hi: 'पत्ते ऊपर से सूखते हैं और कंद छोटा रह जाता है।', en: 'Leaf tips dry out and bulbs remain undersized.' },
    ],
    prevention: [
      { mr: 'पाण्याचा निचरा होणारे गादीवाफे वापरा.', hi: 'अच्छे जल निकास वाले बेड पर रोपाई करें।', en: 'Grow on well-drained raised beds.' },
      { mr: 'थ्रिप्सचे नियंत्रण ठेवा कारण जखमांतून बुरशी शिरते.', hi: 'थ्रिप्स को रोकें क्योंकि घावों से फफूंद अंदर जाती है।', en: 'Control thrips early as fungal spores enter through thrips wounds.' },
    ],
    action: [
      { mr: 'धुकं किंवा रिमझिम पावसानंतर कृषी अधिकाऱ्याच्या सल्ल्याने बुरशीनाशक फवारा.', hi: 'कोहरे या हल्की बारिश के बाद कृषि सलाह से फफूंदनाशी छिड़कें।', en: 'After mist or drizzle, consult Krishi office for safe fungicide spray.' },
      { mr: 'प्रत्येक फवारणीत स्टीकर (चिपकू) मिसळा.', hi: 'हर छिड़काव में स्टीकर (चिपकू) मिलाएं।', en: 'Always add a non-ionic sticker so spray stays on waxy onion leaves.' },
    ],
    source: { mr: 'DOGR राजगुरुनगर', hi: 'DOGR राजगुरुनगर', en: 'DOGR Rajgurunagar' },
    lastReviewed: '2026-05-14',
  },
  {
    id: 'onion_thrips',
    cropId: 'onion',
    cropName: { mr: 'कांदा', hi: 'प्याज', en: 'Onion' },
    emoji: '🪰',
    name: { mr: 'फुलकिडे (थ्रिप्स)', hi: 'थ्रिप्स (रस चूसने वाला कीट)', en: 'Thrips' },
    type: 'pest',
    symptoms: [
      { mr: 'पातीवर चांदीसारख्या पांढऱ्या रेषा व डाग दिसतात.', hi: 'पत्तियों पर चांदी जैसी सफेद धारियां दिखती हैं।', en: 'Silvery white streaks and curled tips appear on leaves.' },
      { mr: 'पाती वाकड्या होऊन पीक पिवळसर पडते.', hi: 'पत्तियां मुड़ जाती हैं और फसल पीली पड़ती है।', en: 'Leaves curl and twist in dry warm weather.' },
    ],
    prevention: [
      { mr: 'रोपांची लागवड करण्यापूर्वी मुळे/शेंडे प्रक्रिया करा.', hi: 'रोपाई से पहले पौध उपचार करें।', en: 'Treat seedling tops before transplanting.' },
      { mr: 'एकरी १० निळे चिकट सापळे लावा.', hi: 'प्रति एकड़ 10 नीले चिपचिपे ट्रैप लगाएं।', en: 'Install 10 blue sticky traps per acre.' },
    ],
    action: [
      { mr: 'तुषार सिंचनाने हलके पाणी दिल्यास थ्रिप्स धुऊन जातात.', hi: 'स्प्रिंकलर से हल्की सिंचाई करने पर थ्रिप्स धुल जाते हैं।', en: 'A light sprinkler irrigation washes down thrips population.' },
      { mr: 'तीव्र प्रादुर्भाव असल्यास कृषी तज्ज्ञांच्या सल्ल्याने औषध फवारा.', hi: 'अधिक प्रकोप में कृषि विशेषज्ञ की सलाह से दवा छिड़कें।', en: 'Contact local Krishi officer if counts exceed 15 thrips/plant.' },
    ],
    source: { mr: 'DOGR राजगुरुनगर', hi: 'DOGR राजगुरुनगर', en: 'DOGR Rajgurunagar' },
    lastReviewed: '2026-05-14',
  },
  {
    id: 'tur_pod_borer',
    cropId: 'tur',
    cropName: { mr: 'तूर', hi: 'अरहर (तूर)', en: 'Tur (Pigeon Pea)' },
    emoji: '🐛',
    name: { mr: 'शेंगा पोखरणारी अळी (हेलिकोवर्पा)', hi: 'फली छेदक इल्ली', en: 'Pod Borer' },
    type: 'pest',
    symptoms: [
      { mr: 'शेंगांवर गोल छिद्र दिसतात आणि अळी आत बसून दाणे खाते.', hi: 'फलियों पर गोल छेद दिखते हैं और इल्ली अंदर दाना खाती है।', en: 'Clean round holes in pods with larvae feeding inside.' },
    ],
    prevention: [
      { mr: 'शेतात एकरी १०–१२ पक्षी थांबे (Bird perches) लावा.', hi: 'खेत में प्रति एकड़ 10–12 पक्षी खूंटियां लगाएं।', en: 'Put 10–12 wooden bird perches/acre so birds eat caterpillars.' },
    ],
    action: [
      { mr: 'कळ्या लागताना ५% निंबोळी अर्काची फवारणी करा.', hi: 'कलियां बनते समय 5% नीम अर्क का छिड़काव करें।', en: 'Spray 5% neem extract at early bud/pod stage.' },
      { mr: 'झाडे हलवून अळ्या खाली गोळा करा किंवा कृषी सल्ला घ्या.', hi: 'पौधों को हिलाकर इल्लियां इकट्ठा करें या कृषि सलाह लें।', en: 'Shake plants gently onto cloth in small plots or seek Krishi advice.' },
    ],
    source: { mr: 'PDKV अकोला', hi: 'PDKV अकोला', en: 'PDKV Akola' },
    lastReviewed: '2026-05-12',
  },
  {
    id: 'sugarcane_red_rot',
    cropId: 'sugarcane',
    cropName: { mr: 'ऊस', hi: 'गन्ना', en: 'Sugarcane' },
    emoji: '🔴',
    name: { mr: 'लाल कुजव्या रोग (रेड रॉट)', hi: 'लाल सड़न रोग (रेड रॉट)', en: 'Red Rot' },
    type: 'disease',
    symptoms: [
      { mr: 'शेंड्याकडची पाने पिवळी पडून सुकतात.', hi: 'ऊपरी पत्तियां पीली पड़कर सूखने लगती हैं।', en: 'Upper leaves turn yellow and dry from margins.' },
      { mr: 'ऊस उभा चिरल्यास आत लाल रंगाचे ठिपके व आंबूस वास येतो.', hi: 'गन्ना चीरने पर अंदर लाल धब्बे और खट्टी गंध आती है।', en: 'Splitting the cane shows red tissue with white bands and sour smell.' },
    ],
    prevention: [
      { mr: 'निरोगी बेणे वापरा व लागवडीपूर्वी बेणे प्रक्रिया करा.', hi: 'स्वस्थ बीज चुनें और रोपाई से पहले बीज उपचार करें।', en: 'Use disease-free setts and treat before planting.' },
      { mr: 'शेतात पाणी साचू देऊ नका.', hi: 'खेत में पानी न भरने दें।', en: 'Avoid waterlogging in cane furrows.' },
    ],
    action: [
      { mr: 'रोगट बेटे मुळासकट उपटून शेताबाहेर जाळून टाका.', hi: 'रोगी थान जड़ से उखाड़कर खेत से बाहर नष्ट करें।', en: 'Uproot and destroy affected clumps immediately; do not keep ratoon.' },
      { mr: 'पुढील हंगामात त्या शेतात पिकांची फेरपालट करा.', hi: 'अगले मौसम में उस खेत में फसल चक्र बदलें।', en: 'Rotate with non-cane crop next season.' },
    ],
    source: { mr: 'VSI मांजरी पुणे', hi: 'VSI मांजरी पुणे', en: 'VSI Manjari Pune' },
    lastReviewed: '2026-05-14',
  },
  {
    id: 'tomato_early_blight',
    cropId: 'tomato',
    cropName: { mr: 'टोमॅटो', hi: 'टमाटर', en: 'Tomato' },
    emoji: '🍂',
    name: { mr: 'लवकर येणारा करपा (अर्ली ब्लाइट)', hi: 'अगेती झुलसा रोग', en: 'Early Blight' },
    type: 'disease',
    symptoms: [
      { mr: 'तळाच्या जुन्या पानांवर वर्तुळाकार तपकिरी ठिपके दिसतात.', hi: 'नीचे की पुरानी पत्तियों पर गोल भूरे धब्बे बनते हैं।', en: 'Dark brown concentric target rings appear on older lower leaves.' },
      { mr: 'पाने गळून फळे उन्हाने खराब होतात.', hi: 'पत्ते झड़ जाते हैं और फल धूप से खराब होते हैं।', en: 'Leaves drop off, leaving fruits exposed to sunscald.' },
    ],
    prevention: [
      { mr: 'बांबूचा आधार द्या व मल्चिंग पेपर वापरा.', hi: 'बांस का सहारा दें और मल्चिंग पेपर लगाएं।', en: 'Stake plants high and use plastic/straw mulch to block soil splash.' },
      { mr: 'संध्याकाळी उशिरा पाणी देऊ नका.', hi: 'देर शाम को सिंचाई न करें।', en: 'Avoid overhead watering late in the evening.' },
    ],
    action: [
      { mr: 'खालची रोगट पाने तोडून शेताबाहेर टाका.', hi: 'नीचे की रोगी पत्तियां तोड़कर खेत से बाहर फेंकें।', en: 'Prune and remove infected lower leaves carefully.' },
      { mr: 'कृषी अधिकाऱ्याच्या सल्ल्याने प्रतिबंधात्मक फवारणी करा.', hi: 'कृषि अधिकारी की सलाह से उचित फफूंदनाशी छिड़कें।', en: 'Consult Krishi officer for recommended protective fungicide.' },
    ],
    source: { mr: 'MPKV राहुरी / IIHR', hi: 'MPKV राहुरी / IIHR', en: 'MPKV Rahuri / IIHR' },
    lastReviewed: '2026-05-11',
  },
];
