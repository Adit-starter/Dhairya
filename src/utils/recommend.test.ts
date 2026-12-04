import test from 'node:test';
import assert from 'node:assert/strict';
import { recommendCrops } from './recommend';
import { WizardInput } from '../types';

const baseInput: WizardInput = {
  experience: '1_5_years',
  goal: 'low_cost',
  budgetPerAcre: 14000,
  districtId: 'pune',
  villageId: 'baramati_malegaon',
  acres: 2,
  soilType: 'black',
  soilTestAvailable: false,
  soilPh: 'medium',
  soilNitrogen: 'medium',
  landCondition: 'flat',
  previousCrop: 'none',
  waterSource: 'rainfed',
  waterReliability: 'monsoon_only',
  irrigationMethod: 'none',
  machineryAccess: 'rent',
  seedFertilizerBudget: 6000,
  season: 'kharif',
  selectionMode: 'suggest',
  limitation: 'low_water',
};

test('recommendCrops returns 3 distinct crops', () => {
  const recs = recommendCrops(baseInput);
  assert.equal(recs.length, 3);
  const ids = new Set(recs.map((r) => r.crop.id));
  assert.equal(ids.size, 3);
});

test('changing inputs changes top crop recommendations', () => {
  const rainfedKharif = recommendCrops(baseInput);
  const rabiHighIncome = recommendCrops({
    ...baseInput,
    season: 'rabi',
    waterSource: 'borewell',
    waterReliability: 'all_year',
    irrigationMethod: 'drip',
    budgetPerAcre: 50000,
    seedFertilizerBudget: 20000,
    goal: 'more_income',
    limitation: 'none',
  });
  assert.notEqual(rainfedKharif[0].crop.id, rabiHighIncome[0].crop.id);
});

test('choosing a specific crop puts it first and flags off-season/high-water risk honestly', () => {
  const risky = recommendCrops({
    ...baseInput,
    season: 'summer',
    waterSource: 'rainfed',
    waterReliability: 'monsoon_only',
    budgetPerAcre: 10000,
    selectionMode: 'choose',
    chosenCropId: 'sugarcane',
  });
  assert.equal(risky[0].crop.id, 'sugarcane');
  assert.equal(risky[0].suitability, 'risky');
});

test('practical alternatives include alternate-furrow tip when no drip', () => {
  const recs = recommendCrops(baseInput);
  assert.ok(recs[0].practicalAlternatives.some((a) => a.en.toLowerCase().includes('alternate-furrow')));
});
