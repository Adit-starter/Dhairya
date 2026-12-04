import type { District, StateInfo, Taluka, Village } from '../types.ts';

export const STATES: StateInfo[] = [
  {
    id: 'maharashtra',
    name: { mr: 'महाराष्ट्र', hi: 'महाराष्ट्र', en: 'Maharashtra' },
  },
];

function makeDistrict(
  id: string,
  name: District['name'],
  talukas: Taluka[]
): District {
  return {
    id,
    stateId: 'maharashtra',
    name,
    talukas,
    villages: talukas.flatMap((t) => t.villages),
  };
}

export const DISTRICTS: District[] = [
  makeDistrict(
    'pune',
    { mr: 'पुणे', hi: 'पुणे', en: 'Pune' },
    [
      {
        id: 'baramati',
        name: { mr: 'बारामती', hi: 'बारामती', en: 'Baramati' },
        villages: [
          { id: 'baramati_malegaon', name: { mr: 'माळेगाव बु.', hi: 'मालेगांव बु.', en: 'Malegaon Bk' }, lat: 18.151, lon: 74.577 },
          { id: 'baramati_supe', name: { mr: 'सुपे', hi: 'सुपे', en: 'Supe' }, lat: 18.334, lon: 74.387 },
        ],
      },
      {
        id: 'junnar',
        name: { mr: 'जुन्नर', hi: 'जुन्नर', en: 'Junnar' },
        villages: [
          { id: 'junnar_narayangaon', name: { mr: 'नारायणगाव', hi: 'नारायणगांव', en: 'Narayangaon' }, lat: 19.119, lon: 73.972 },
          { id: 'junnar_otur', name: { mr: 'ओतूर', hi: 'ओतूर', en: 'Otur' }, lat: 19.257, lon: 74.022 },
        ],
      },
      {
        id: 'shirur',
        name: { mr: 'शिरूर', hi: 'शिरूर', en: 'Shirur' },
        villages: [
          { id: 'shirur_nhavara', name: { mr: 'न्हावरा', hi: 'न्हावरा', en: 'Nhavara' }, lat: 18.678, lon: 74.382 },
          { id: 'shirur_pabal', name: { mr: 'पाबळ', hi: 'पाबळ', en: 'Pabal' }, lat: 18.833, lon: 74.051 },
        ],
      },
    ]
  ),
  makeDistrict(
    'nashik',
    { mr: 'नाशिक', hi: 'नासिक', en: 'Nashik' },
    [
      {
        id: 'niphad',
        name: { mr: 'निफाड', hi: 'निफाड', en: 'Niphad' },
        villages: [
          { id: 'lasalgaon', name: { mr: 'लासलगाव', hi: 'लासलगांव', en: 'Lasalgaon' }, lat: 20.148, lon: 74.228 },
          { id: 'niphad_pimpalgaon', name: { mr: 'पिंपळगाव बसवंत', hi: 'पिंपलगांव बसवंत', en: 'Pimpalgaon Baswant' }, lat: 20.168, lon: 73.991 },
        ],
      },
      {
        id: 'malegaon',
        name: { mr: 'मालेगाव', hi: 'मालेगांव', en: 'Malegaon' },
        villages: [
          { id: 'malegaon_camp', name: { mr: 'दाभाडी', hi: 'दाभाडी', en: 'Dabhadi' }, lat: 20.557, lon: 74.525 },
          { id: 'malegaon_zodga', name: { mr: 'झोडगा', hi: 'झोडगा', en: 'Zodga' }, lat: 20.692, lon: 74.611 },
        ],
      },
      {
        id: 'sinnar',
        name: { mr: 'सिन्नर', hi: 'सिन्नर', en: 'Sinnar' },
        villages: [
          { id: 'sinnar', name: { mr: 'सिन्नर', hi: 'सिन्नर', en: 'Sinnar' }, lat: 19.845, lon: 73.998 },
          { id: 'sinnar_musalgaon', name: { mr: 'मुसळगाव', hi: 'मुसलगांव', en: 'Musalgaon' }, lat: 19.841, lon: 74.037 },
        ],
      },
    ]
  ),
  makeDistrict(
    'satara',
    { mr: 'सातारा', hi: 'सतारा', en: 'Satara' },
    [
      {
        id: 'karad',
        name: { mr: 'कराड', hi: 'कराड', en: 'Karad' },
        villages: [
          { id: 'karad_umraj', name: { mr: 'उंब्रज', hi: 'उंब्रज', en: 'Umbraj' }, lat: 17.409, lon: 74.111 },
          { id: 'karad_masur', name: { mr: 'मसूर', hi: 'मसूर', en: 'Masur' }, lat: 17.392, lon: 74.229 },
        ],
      },
      {
        id: 'phaltan',
        name: { mr: 'फलटण', hi: 'फलटण', en: 'Phaltan' },
        villages: [
          { id: 'phaltan', name: { mr: 'फलटण', hi: 'फलटण', en: 'Phaltan' }, lat: 17.991, lon: 74.431 },
          { id: 'phaltan_lonand', name: { mr: 'लोणंद', hi: 'लोणंद', en: 'Lonand' }, lat: 18.027, lon: 74.185 },
        ],
      },
    ]
  ),
  makeDistrict(
    'solapur',
    { mr: 'सोलापूर', hi: 'सोलापुर', en: 'Solapur' },
    [
      {
        id: 'pandharpur',
        name: { mr: 'पंढरपूर', hi: 'पंढरपुर', en: 'Pandharpur' },
        villages: [
          { id: 'pandharpur', name: { mr: 'पंढरपूर', hi: 'पंढरपुर', en: 'Pandharpur' }, lat: 17.674, lon: 75.324 },
          { id: 'pandharpur_karkamb', name: { mr: 'करकंब', hi: 'करकंब', en: 'Karkamb' }, lat: 17.855, lon: 75.291 },
        ],
      },
      {
        id: 'barshi',
        name: { mr: 'बार्शी', hi: 'बार्शी', en: 'Barshi' },
        villages: [
          { id: 'barshi', name: { mr: 'बार्शी', hi: 'बार्शी', en: 'Barshi' }, lat: 18.234, lon: 75.691 },
          { id: 'barshi_pangri', name: { mr: 'पांगरी', hi: 'पांगरी', en: 'Pangri' }, lat: 18.144, lon: 75.774 },
        ],
      },
    ]
  ),
  makeDistrict(
    'ahmednagar',
    { mr: 'अहिल्यानगर', hi: 'अहिल्यानगर', en: 'Ahilyanagar' },
    [
      {
        id: 'rahuri',
        name: { mr: 'राहुरी', hi: 'राहुरी', en: 'Rahuri' },
        villages: [
          { id: 'rahuri', name: { mr: 'राहुरी', hi: 'राहुरी', en: 'Rahuri' }, lat: 19.392, lon: 74.648 },
          { id: 'rahuri_vambori', name: { mr: 'वांबोरी', hi: 'वांबोरी', en: 'Vambori' }, lat: 19.291, lon: 74.738 },
        ],
      },
      {
        id: 'sangamner',
        name: { mr: 'संगमनेर', hi: 'संगमनेर', en: 'Sangamner' },
        villages: [
          { id: 'sangamner', name: { mr: 'संगमनेर', hi: 'संगमनेर', en: 'Sangamner' }, lat: 19.567, lon: 74.212 },
          { id: 'sangamner_loni', name: { mr: 'लोणी बु.', hi: 'लोणी बु.', en: 'Loni Bk' }, lat: 19.579, lon: 74.462 },
        ],
      },
    ]
  ),
  makeDistrict(
    'aurangabad',
    { mr: 'छत्रपती संभाजीनगर', hi: 'छत्रपति संभाजीनगर', en: 'Chhatrapati Sambhajinagar' },
    [
      {
        id: 'paithan',
        name: { mr: 'पैठण', hi: 'पैठण', en: 'Paithan' },
        villages: [
          { id: 'paithan', name: { mr: 'पैठण', hi: 'पैठण', en: 'Paithan' }, lat: 19.476, lon: 75.382 },
          { id: 'paithan_bidkin', name: { mr: 'बिडकीन', hi: 'बिडकीन', en: 'Bidkin' }, lat: 19.654, lon: 75.323 },
        ],
      },
      {
        id: 'gangapur',
        name: { mr: 'गंगापूर', hi: 'गंगापुर', en: 'Gangapur' },
        villages: [
          { id: 'gangapur', name: { mr: 'गंगापूर', hi: 'गंगापुर', en: 'Gangapur' }, lat: 19.701, lon: 75.008 },
          { id: 'gangapur_lasur', name: { mr: 'लासूर स्टेशन', hi: 'लासूर स्टेशन', en: 'Lasur Station' }, lat: 19.845, lon: 74.991 },
        ],
      },
    ]
  ),
  makeDistrict(
    'nagpur',
    { mr: 'नागपूर', hi: 'नागपुर', en: 'Nagpur' },
    [
      {
        id: 'katol',
        name: { mr: 'काटोल', hi: 'काटोल', en: 'Katol' },
        villages: [
          { id: 'katol', name: { mr: 'काटोल', hi: 'काटोल', en: 'Katol' }, lat: 21.272, lon: 78.586 },
          { id: 'katol_kondhali', name: { mr: 'कोंढाळी', hi: 'कोंढाळी', en: 'Kondhali' }, lat: 21.132, lon: 78.567 },
        ],
      },
      {
        id: 'kalmeshwar',
        name: { mr: 'कळमेश्वर', hi: 'कलमेश्वर', en: 'Kalmeshwar' },
        villages: [
          { id: 'kalmeshwar', name: { mr: 'कळमेश्वर', hi: 'कलमेश्वर', en: 'Kalmeshwar' }, lat: 21.231, lon: 78.918 },
          { id: 'kalmeshwar_dhapewada', name: { mr: 'धापेवाडा', hi: 'धापेवाडा', en: 'Dhapewada' }, lat: 21.309, lon: 78.891 },
        ],
      },
    ]
  ),
  makeDistrict(
    'latur',
    { mr: 'लातूर', hi: 'लातूर', en: 'Latur' },
    [
      {
        id: 'ausa',
        name: { mr: 'औसा', hi: 'औसा', en: 'Ausa' },
        villages: [
          { id: 'ausa', name: { mr: 'औसा', hi: 'औसा', en: 'Ausa' }, lat: 18.248, lon: 76.501 },
          { id: 'ausa_killari', name: { mr: 'किल्लारी', hi: 'किल्लारी', en: 'Killari' }, lat: 18.061, lon: 76.578 },
        ],
      },
      {
        id: 'udgir',
        name: { mr: 'उदगीर', hi: 'उदगीर', en: 'Udgir' },
        villages: [
          { id: 'udgir', name: { mr: 'उदगीर', hi: 'उदगीर', en: 'Udgir' }, lat: 18.396, lon: 77.117 },
          { id: 'udgir_deoni', name: { mr: 'देवणी', hi: 'देवणी', en: 'Deoni' }, lat: 18.431, lon: 77.269 },
        ],
      },
    ]
  ),
];

export function findVillage(
  districtId: string,
  villageId: string,
  talukaId?: string
): { state: StateInfo; district: District; taluka: Taluka; village: Village } {
  const state = STATES[0];
  const district = DISTRICTS.find((d) => d.id === districtId) ?? DISTRICTS[0];
  let taluka = talukaId
    ? district.talukas.find((t) => t.id === talukaId)
    : undefined;
  let village: Village | undefined;

  if (taluka) {
    village = taluka.villages.find((v) => v.id === villageId);
  }
  if (!village) {
    for (const t of district.talukas) {
      const found = t.villages.find((v) => v.id === villageId);
      if (found) {
        taluka = t;
        village = found;
        break;
      }
    }
  }
  if (!taluka) taluka = district.talukas[0];
  if (!village) village = taluka.villages[0];

  return { state, district, taluka, village };
}

export function findVillageById(villageId: string): {
  state: StateInfo;
  district: District;
  taluka: Taluka;
  village: Village;
} {
  for (const district of DISTRICTS) {
    for (const taluka of district.talukas) {
      const village = taluka.villages.find((v) => v.id === villageId);
      if (village) {
        return { state: STATES[0], district, taluka, village };
      }
    }
  }
  const d = DISTRICTS[0];
  const t = d.talukas[0];
  return { state: STATES[0], district: d, taluka: t, village: t.villages[0] };
}

export function isValidLocation(
  stateId: string,
  districtId: string,
  talukaId: string,
  villageId: string
): boolean {
  if (stateId !== 'maharashtra') return false;
  const district = DISTRICTS.find((d) => d.id === districtId);
  if (!district) return false;
  const taluka = district.talukas.find((t) => t.id === talukaId);
  if (!taluka) return false;
  return taluka.villages.some((v) => v.id === villageId);
}
