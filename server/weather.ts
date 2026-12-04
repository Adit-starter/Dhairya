import { findVillage } from '../src/data/districts.ts';
import type { LocalizedText, VillageWeatherRecord } from '../src/types.ts';

interface OpenMeteoApiResponse {
  latitude: number;
  longitude: number;
  current?: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
  };
}

function deriveAlertAndGuidance(api: OpenMeteoApiResponse): {
  alert: VillageWeatherRecord['alert'];
  guidance: LocalizedText[];
} {
  const daily = api.daily;
  const maxRain = Math.max(...(daily?.precipitation_sum ?? [0]));
  const maxTemp = Math.max(...(daily?.temperature_2m_max ?? [30]));
  const totalRain7d = (daily?.precipitation_sum ?? [0]).reduce((s, n) => s + (n || 0), 0);
  const maxWind = Math.max(...(daily?.wind_speed_10m_max ?? [0]));
  const firstCode = daily?.weather_code?.[0] ?? api.current?.weather_code ?? 0;

  if (maxRain >= 35 || firstCode >= 95) {
    return {
      alert: {
        level: 'severe',
        title: {
          mr: 'तीव्र इशारा: जोरदार पाऊस व वादळी वारे',
          hi: 'गंभीर चेतावनी: भारी बारिश और तेज हवा',
          en: 'Severe Alert: Heavy Rainfall & Storm Risk',
        },
        message: {
          mr: `पुढील काही दिवसांत ${Math.round(maxRain)} मिमी पर्यंत पावसाची शक्यता आहे. शेतात पाणी साचू नये म्हणून निचरा चर मोकळे ठेवा.`,
          hi: `आने वाले दिनों में ${Math.round(maxRain)} मिमी तक बारिश संभव है। खेत में जलनिकासी नालियां साफ रखें।`,
          en: `Up to ${Math.round(maxRain)} mm rain expected in the forecast window. Clear drainage channels immediately.`,
        },
      },
      guidance: [
        {
          mr: 'पुढील ४८ तास फवारणी व खत देणे पुढे ढकला.',
          hi: 'अगले 48 घंटे छिड़काव और खाद डालना टालें।',
          en: 'Postpone spraying and fertilizer application for 48 hours.',
        },
        {
          mr: 'उभ्या पिकातून पाणी निघण्यासाठी शेताच्या कडेने निचरा चर करा.',
          hi: 'फसल में पानी भरने से बचाने के लिए मेड़ के पास नाली खोलें।',
          en: 'Open field drainage outlets to avoid root waterlogging.',
        },
      ],
    };
  }

  if (maxTemp >= 41) {
    return {
      alert: {
        level: 'warning',
        title: {
          mr: 'उष्णतेचा इशारा: जास्त तापमान',
          hi: 'गर्मी की चेतावनी: उच्च तापमान',
          en: 'Heat Advisory: High Daytime Temperatures',
        },
        message: {
          mr: `कमाल तापमान ${Math.round(maxTemp)}°C पर्यंत जाऊ शकते. सकाळी किंवा संध्याकाळीच हलके पाणी द्या.`,
          hi: `अधिकतम तापमान ${Math.round(maxTemp)}°C तक जा सकता है। सिंचाई केवल सुबह या शाम को करें।`,
          en: `Maximum temperature may reach ${Math.round(maxTemp)}°C. Irrigate only during early morning or evening.`,
        },
      },
      guidance: [
        {
          mr: 'बाष्पीभवन कमी करण्यासाठी पिकाच्या ओळीत पालापाचोळ्याचे आच्छादन (Mulching) करा.',
          hi: 'नमी बचाने के लिए कतारों के बीच सूखी घास/पुआल की मल्चिंग करें।',
          en: 'Apply organic mulch between crop rows to reduce moisture loss.',
        },
        {
          mr: 'दुपारच्या वेळी फवारणी टाळा.',
          hi: 'दोपहर की तेज धूप में छिड़काव न करें।',
          en: 'Avoid foliar sprays during peak midday heat.',
        },
      ],
    };
  }

  if (totalRain7d < 2 && maxTemp >= 34) {
    return {
      alert: {
        level: 'warning',
        title: {
          mr: 'कोरडा आठवडा: ओलावा टिकवणे गरजेचे',
          hi: 'शुष्क सप्ताह: नमी संरक्षण जरूरी',
          en: 'Dry Spell Watch: Conserve Soil Moisture',
        },
        message: {
          mr: 'पुढील ७ दिवसांत पावसाची शक्यता खूप कमी आहे. उपलब्ध पाण्याचा काटकसरीने वापर करा.',
          hi: 'अगले 7 दिनों में बारिश बहुत कम है। उपलब्ध पानी का समझदारी से उपयोग करें।',
          en: 'Minimal rain expected over the next 7 days. Plan conservative irrigation.',
        },
      },
      guidance: [
        {
          mr: 'फुलोरा व दाणे भरण्याच्या अवस्थेला प्राधान्य देऊन एक सरी आड पाणी द्या.',
          hi: 'फूल व दाना भरने की अवस्था को प्राथमिकता देकर बारी-बारी से नाली में सिंचाई करें।',
          en: 'Prioritize flowering/pod-filling stages using alternate-furrow or drip irrigation.',
        },
      ],
    };
  }

  return {
    alert: {
      level: 'none',
      title: {
        mr: 'शेतीकामासाठी अनुकूल हवामान',
        hi: 'खेती कार्यों के लिए अनुकूल मौसम',
        en: 'Favourable Weather for Field Operations',
      },
      message: {
        mr: `हवामान स्थिर आहे (कमाल वारा ${Math.round(maxWind)} किमी/तास). नियोजित शेती कामे करता येतील.`,
        hi: `मौसम सामान्य है (अधिकतम हवा ${Math.round(maxWind)} किमी/घंटा)। तय खेती कार्य किए जा सकते हैं।`,
        en: `Conditions look stable (peak wind ${Math.round(maxWind)} km/h). Scheduled field tasks can proceed.`,
      },
    },
    guidance: [
      {
        mr: 'सकाळी वारा शांत असताना आवश्यक फवारणी व खत व्यवस्थापन करा.',
        hi: 'सुबह शांत हवा में आवश्यक छिड़काव व खाद प्रबंधन करें।',
        en: 'Carry out planned fertilizer and spray tasks during calm morning hours.',
      },
      {
        mr: 'तण नियंत्रणासाठी कोळपणी व बांधबंदिस्ती पूर्ण करा.',
        hi: 'खरपतवार नियंत्रण के लिए निराई-गुड़ाई समय पर पूरा करें।',
        en: 'Complete inter-cultivation and weeding while soil moisture is workable.',
      },
    ],
  };
}

export async function fetchLiveOpenMeteoWeather(
  districtId: string,
  talukaId: string,
  villageId: string
): Promise<VillageWeatherRecord> {
  const { district, village } = findVillage(districtId, villageId, talukaId);

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${village.lat}&longitude=${village.lon}` +
    `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max` +
    `&timezone=Asia%2FKolkata&forecast_days=7`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  let response: Response;
  try {
    response = await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    throw new Error(`Open-Meteo HTTP ${response.status}`);
  }

  const data = (await response.json()) as OpenMeteoApiResponse;
  if (!data.current || !data.daily || !Array.isArray(data.daily.time)) {
    throw new Error('Malformed Open-Meteo payload');
  }

  const { alert, guidance } = deriveAlertAndGuidance(data);

  return {
    villageId: village.id,
    districtId: district.id,
    fetchedAt: new Date().toISOString(),
    sourceName: 'Open-Meteo Live Forecast',
    alert,
    guidance,
    forecast: {
      latitude: data.latitude,
      longitude: data.longitude,
      current_weather: {
        temperature: Math.round(data.current.temperature_2m),
        windspeed: Math.round(data.current.wind_speed_10m),
        weathercode: data.current.weather_code,
        time: data.current.time,
      },
      current_humidity: Math.round(data.current.relative_humidity_2m),
      daily: {
        time: data.daily.time,
        weathercode: data.daily.weather_code,
        temperature_2m_max: data.daily.temperature_2m_max.map((n) => Math.round(n)),
        temperature_2m_min: data.daily.temperature_2m_min.map((n) => Math.round(n)),
        precipitation_sum: data.daily.precipitation_sum.map((n) => Number((n || 0).toFixed(1))),
        precipitation_probability_max: data.daily.precipitation_probability_max.map((n) => Math.round(n || 0)),
        windspeed_10m_max: data.daily.wind_speed_10m_max.map((n) => Math.round(n || 0)),
      },
    },
  };
}
