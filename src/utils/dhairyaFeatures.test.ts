import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFinanceSummary,
  filterFinanceEntries,
  groupExpensesByCategory,
} from './finance.ts';
import { buildFarmingCalendar } from './calendar.ts';
import { isValidFourDigitPin, isValidIndianPhone, normalizeIndianPhone } from './authValidation.ts';
import { findVillage, isValidLocation } from '../data/districts.ts';
import { CROPS } from '../data/crops.ts';
import { formatPersonalizedGreeting } from './greeting.ts';
import { getVerifiedPestImageUrl, matchVerifiedDiseaseVisual } from './diseaseVisuals.ts';
import type { FinanceEntry, SavedCropPlan, VillageWeatherRecord } from '../types.ts';

const sampleEntries: FinanceEntry[] = [
  {
    id: '1',
    type: 'expense',
    category: 'seeds',
    amount: 3000,
    date: '2026-06-15',
    cropId: 'soybean',
    season: 'kharif',
    note: '',
    updatedAt: '2026-06-15T10:00:00Z',
  },
  {
    id: '2',
    type: 'expense',
    category: 'fertilizers',
    amount: 2500,
    date: '2026-06-20',
    cropId: 'soybean',
    season: 'kharif',
    note: '',
    updatedAt: '2026-06-20T10:00:00Z',
  },
  {
    id: '3',
    type: 'income',
    category: 'crop_sale',
    amount: 18000,
    date: '2026-10-05',
    cropId: 'soybean',
    season: 'kharif',
    note: '',
    updatedAt: '2026-10-05T10:00:00Z',
  },
  {
    id: '4',
    type: 'expense',
    category: 'labour',
    amount: 4000,
    date: '2026-11-10',
    cropId: 'gram',
    season: 'rabi',
    note: '',
    updatedAt: '2026-11-10T10:00:00Z',
  },
];

test('calculateFinanceSummary computes totals and net profit/loss accurately', () => {
  const summary = calculateFinanceSummary(sampleEntries);
  assert.equal(summary.totalIncome, 18000);
  assert.equal(summary.totalExpense, 9500);
  assert.equal(summary.netProfit, 8500);
  assert.equal(summary.isProfit, true);

  const lossSummary = calculateFinanceSummary(sampleEntries.filter((e) => e.type === 'expense'));
  assert.equal(lossSummary.netProfit, -9500);
  assert.equal(lossSummary.isProfit, false);
});

test('filterFinanceEntries and groupExpensesByCategory filter by crop and season', () => {
  const soyOnly = filterFinanceEntries(sampleEntries, { cropId: 'soybean', season: 'kharif' });
  assert.equal(soyOnly.length, 3);
  const grouped = groupExpensesByCategory(soyOnly);
  assert.equal(grouped[0].category, 'seeds');
  assert.equal(grouped[0].amount, 3000);
});

test('buildFarmingCalendar separates scheduled tasks from weather-dependent adjustments', () => {
  const plan: SavedCropPlan = {
    id: 'p1',
    createdAt: '2026-06-15T08:00:00Z',
    sowingDateISO: '2026-06-15',
    cropId: 'soybean',
    acres: 2,
    districtId: 'pune',
    talukaId: 'junnar',
    villageId: 'junnar_narayangaon',
    season: 'kharif',
    suitability: 'best',
    totalCost: 24000,
    expectedIncomeRange: [52000, 76000],
    completedTaskIds: [],
    practicalAlternatives: [],
    weatherRiskNote: { mr: '', hi: '', en: '' },
  };

  const rainyWeather: VillageWeatherRecord = {
    villageId: 'junnar_narayangaon',
    districtId: 'pune',
    fetchedAt: '2026-06-15T09:00:00Z',
    alert: {
      level: 'severe',
      title: { mr: 'पाऊस', hi: 'बारिश', en: 'Heavy Rain' },
      message: { mr: 'पाऊस', hi: 'बारिश', en: 'Heavy rain expected' },
    },
    guidance: [],
    forecast: {
      latitude: 19.1,
      longitude: 73.9,
      current_weather: { temperature: 27, windspeed: 22, weathercode: 95, time: '2026-06-15T09:00' },
      current_humidity: 88,
      daily: {
        time: ['2026-06-15'],
        weathercode: [95],
        temperature_2m_max: [29],
        temperature_2m_min: [22],
        precipitation_sum: [42],
        precipitation_probability_max: [90],
        windspeed_10m_max: [35],
      },
    },
  };

  const { scheduledTasks, weatherSuggestions } = buildFarmingCalendar(
    [plan],
    CROPS,
    rainyWeather,
    '2026-06-15'
  );
  assert.ok(scheduledTasks.length >= 5);
  assert.ok(scheduledTasks.every((s) => s.kind === 'scheduled'));
  assert.ok(weatherSuggestions.length > 0);
  assert.ok(weatherSuggestions.every((w) => w.kind === 'weather_adjusted'));
});

test('auth validation and state/district/taluka/village hierarchy work strictly', () => {
  assert.equal(normalizeIndianPhone('+91 98765 43210'), '9876543210');
  assert.equal(isValidIndianPhone('9876543210'), true);
  assert.equal(isValidIndianPhone('12345'), false);
  assert.equal(isValidFourDigitPin('4589'), true);
  assert.equal(isValidFourDigitPin('123'), false);

  assert.equal(isValidLocation('maharashtra', 'pune', 'junnar', 'junnar_narayangaon'), true);
  assert.equal(isValidLocation('maharashtra', 'pune', 'baramati', 'junnar_narayangaon'), false);
  const loc = findVillage('pune', 'junnar_narayangaon', 'junnar');
  assert.equal(loc.taluka.id, 'junnar');
  assert.equal(loc.village.id, 'junnar_narayangaon');
});

test('formatPersonalizedGreeting uses exact male/female Marathi format without शेतकरी', () => {
  const maleGreeting = formatPersonalizedGreeting('आरव शिंदे', 'male');
  assert.equal(maleGreeting, 'नमस्कार दादा, आरव शिंदे!');
  assert.equal(maleGreeting.includes('शेतकरी'), false);

  const femaleGreeting = formatPersonalizedGreeting('सुनिता मोरे', 'female');
  assert.equal(femaleGreeting, 'नमस्कार ताई, सुनिता मोरे!');
  assert.equal(femaleGreeting.includes('शेतकरी'), false);

  const legacyFallback = formatPersonalizedGreeting('रामराव पाटील');
  assert.equal(legacyFallback, 'नमस्कार दादा, रामराव पाटील!');
  assert.equal(legacyFallback.includes('शेतकरी'), false);
});

test('matchVerifiedDiseaseVisual strictly matches crop+disease and returns null for unrelated entries', () => {
  const soy = matchVerifiedDiseaseVisual('Soybean', 'Yellow Mosaic Virus (YMV)', false);
  assert.equal(soy?.pestId, 'soybean_ymv');
  assert.equal(soy?.imageUrl, getVerifiedPestImageUrl('soybean_ymv'));

  const onion = matchVerifiedDiseaseVisual('कांदा', 'करपा रोग (पर्पल ब्लॉच)', false);
  assert.equal(onion?.pestId, 'onion_purple_blotch');

  const cane = matchVerifiedDiseaseVisual('ऊस', 'लाल कुजव्या रोग (रेड रॉट)', false);
  assert.equal(cane?.pestId, 'sugarcane_red_rot');

  const tomato = matchVerifiedDiseaseVisual('Tomato', 'Early Blight', false);
  assert.equal(tomato?.pestId, 'tomato_early_blight');

  // Unrelated disease on tomato (Late Blight) or healthy crop must NOT return Early Blight photo
  assert.equal(matchVerifiedDiseaseVisual('Tomato', 'Late Blight', false), null);
  assert.equal(matchVerifiedDiseaseVisual('Soybean', 'Healthy Soybean Leaf', true), null);
  assert.equal(matchVerifiedDiseaseVisual('Wheat', 'Leaf Rust', false), null);
});
