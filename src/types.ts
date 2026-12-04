export type Language = 'mr' | 'hi' | 'en';

export type LocalizedText = Record<Language, string>;

export type SoilType = 'black' | 'red' | 'sandy' | 'loamy';
export type Season = 'kharif' | 'rabi' | 'summer';
export type WaterSource = 'borewell' | 'well' | 'canal' | 'river' | 'rainfed';
export type WaterReliability = 'all_year' | 'till_winter' | 'monsoon_only';
export type IrrigationMethod = 'flood' | 'drip' | 'sprinkler' | 'none';
export type MachineryAccess = 'own_tractor' | 'rent' | 'none' | 'manual';
export type FarmerExperience = 'first_time' | '1_5_years' | '5_plus_years';
export type FarmerGoal = 'more_income' | 'save_water' | 'low_cost' | 'family_food';
export type LandCondition = 'flat' | 'sloping' | 'low_lying';
export type Limitation = 'low_water' | 'low_budget' | 'little_labour' | 'none';
export type SoilLevel = 'low' | 'medium' | 'high';
export type StateId = 'maharashtra';
export type FarmerGender = 'male' | 'female';

export interface Village {
  id: string;
  name: LocalizedText;
  lat: number;
  lon: number;
  alertType?: 'heavy_rain' | 'dry_spell' | 'heatwave' | 'none';
}

export interface Taluka {
  id: string;
  name: LocalizedText;
  villages: Village[];
}

export interface District {
  id: string;
  stateId: StateId;
  name: LocalizedText;
  talukas: Taluka[];
  villages: Village[];
}

export interface StateInfo {
  id: StateId;
  name: LocalizedText;
}

export interface CropStage {
  id: string;
  dayStart: number;
  dayEnd: number;
  stageName: LocalizedText;
  task: LocalizedText;
  quantityNote: LocalizedText;
  category?: 'sowing' | 'irrigation' | 'fertilizer' | 'maintenance' | 'harvest';
}

export interface CostBreakdown {
  seed: number;
  fertilizer: number;
  labour: number;
  irrigation: number;
  other: number;
}

export interface CropData {
  id: string;
  emoji: string;
  name: LocalizedText;
  seasons: Season[];
  suitableSoils: SoilType[];
  waterNeed: 'low' | 'medium' | 'high';
  durationDays: number;
  costPerAcre: CostBreakdown;
  incomeRangePerAcre: [number, number];
  riskLevel: 'low' | 'medium' | 'high';
  familyFoodCrop: boolean;
  labourNeed: 'low' | 'medium' | 'high';
  sowingWindow: LocalizedText;
  landPrep: LocalizedText;
  irrigationGuide: LocalizedText;
  fertilizerGuide: LocalizedText;
  stages: CropStage[];
  relatedSchemes: string[];
  source: LocalizedText;
  lastReviewed: string;
}

export interface WizardInput {
  experience: FarmerExperience;
  goal: FarmerGoal;
  budgetPerAcre: number;
  districtId: string;
  talukaId?: string;
  villageId: string;
  acres: number;
  soilType: SoilType;
  soilTestAvailable: boolean;
  soilPh: SoilLevel;
  soilNitrogen: SoilLevel;
  landCondition: LandCondition;
  previousCrop: string;
  waterSource: WaterSource;
  waterReliability: WaterReliability;
  irrigationMethod: IrrigationMethod;
  machineryAccess: MachineryAccess;
  seedFertilizerBudget: number;
  season: Season;
  selectionMode: 'suggest' | 'choose';
  chosenCropId?: string;
  limitation: Limitation;
}

export interface FarmerProfile {
  id?: string;
  phone?: string;
  name: string;
  gender?: FarmerGender;
  stateId: StateId;
  districtId: string;
  talukaId: string;
  villageId: string;
  villageLocked: boolean;
  acres: number;
  experience: FarmerExperience;
  goal: FarmerGoal;
  soilType: SoilType;
  soilTestAvailable?: boolean;
  soilPh?: SoilLevel;
  soilNitrogen?: SoilLevel;
  landCondition?: LandCondition;
  waterSource: WaterSource;
  waterReliability?: WaterReliability;
  irrigationMethod?: IrrigationMethod;
  machineryAccess?: MachineryAccess;
  preferredCrops?: string[];
  updatedAt: string;
}

export interface CropRecommendation {
  crop: CropData;
  score: number;
  suitability: 'best' | 'good' | 'risky';
  totalCostPerAcre: number;
  reasons: LocalizedText[];
  practicalAlternatives: LocalizedText[];
  aiSummary?: string;
  aiPowered?: boolean;
}

export interface SavedCropPlan {
  id: string;
  createdAt: string;
  sowingDateISO: string;
  cropId: string;
  acres: number;
  districtId: string;
  talukaId?: string;
  villageId: string;
  season: Season;
  suitability: 'best' | 'good' | 'risky';
  totalCost: number;
  expectedIncomeRange: [number, number];
  completedTaskIds: string[];
  practicalAlternatives: LocalizedText[];
  weatherRiskNote: LocalizedText;
  aiSummary?: string;
}

export interface OpenMeteoDailyLike {
  time: string[];
  weathercode: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_sum: number[];
  precipitation_probability_max: number[];
  windspeed_10m_max: number[];
}

export interface OpenMeteoResponseLike {
  latitude: number;
  longitude: number;
  current_weather: {
    temperature: number;
    windspeed: number;
    weathercode: number;
    time: string;
  };
  current_humidity: number;
  daily: OpenMeteoDailyLike;
}

export interface VillageWeatherRecord {
  villageId: string;
  districtId: string;
  fetchedAt: string;
  sourceName?: string;
  alert: {
    level: 'none' | 'warning' | 'severe';
    title: LocalizedText;
    message: LocalizedText;
  };
  guidance: LocalizedText[];
  forecast: OpenMeteoResponseLike;
}

export interface PestEntry {
  id: string;
  cropId: string;
  cropName: LocalizedText;
  emoji: string;
  name: LocalizedText;
  type: 'pest' | 'disease';
  symptoms: LocalizedText[];
  prevention: LocalizedText[];
  action: LocalizedText[];
  source: LocalizedText;
  lastReviewed: string;
}

export interface DiseaseDetectionResult {
  isCropImage: boolean;
  cropDetected: string;
  diseaseName: string;
  isHealthy: boolean;
  confidence: number;
  uncertain: boolean;
  symptoms: string[];
  prevention: string[];
  immediateAction: string[];
  expertAdvice: string;
  modelName: string;
  analyzedAt: string;
}

export interface SchemeEntry {
  id: string;
  name: LocalizedText;
  benefit: LocalizedText;
  eligibility: LocalizedText;
  documents: LocalizedText[];
  steps: LocalizedText[];
  officialNote: LocalizedText;
  source: LocalizedText;
  lastReviewed: string;
}

export interface ResourceEntry {
  id: string;
  category: 'equipment' | 'soil_lab' | 'alternative';
  name: LocalizedText;
  districtId: string;
  distanceKm: number;
  priceText: LocalizedText;
  phone: string;
  lat: number;
  lon: number;
  detail: LocalizedText;
}

export interface FaqEntry {
  id: string;
  keywords: string[];
  question: LocalizedText;
  answer: LocalizedText;
  source: LocalizedText;
  lastReviewed: string;
}

export type FinanceType = 'expense' | 'income';

export type FinanceCategory =
  | 'seeds'
  | 'fertilizers'
  | 'labour'
  | 'irrigation'
  | 'equipment'
  | 'crop_sale'
  | 'other';

export interface FinanceEntry {
  id: string;
  type: FinanceType;
  category: FinanceCategory;
  amount: number;
  date: string; // YYYY-MM-DD
  cropId: string;
  season: Season;
  note: string;
  updatedAt: string;
}

export type CalendarTaskCategory = 'sowing' | 'irrigation' | 'fertilizer' | 'maintenance' | 'harvest';

export interface CalendarActivity {
  id: string;
  planId: string;
  cropId: string;
  cropName: LocalizedText;
  cropEmoji: string;
  stageId: string;
  stageName: LocalizedText;
  detail: LocalizedText;
  quantityNote: LocalizedText;
  dateISO: string;
  endDateISO: string;
  dayStart: number;
  dayEnd: number;
  category: CalendarTaskCategory;
  kind: 'scheduled' | 'weather_adjusted';
  weatherNote?: LocalizedText;
  completed: boolean;
  isToday: boolean;
  isUpcoming: boolean;
}

export type ScreenId =
  | 'splash'
  | 'auth'
  | 'home'
  | 'my_farm'
  | 'wizard'
  | 'crop_care'
  | 'health'
  | 'weather'
  | 'calendar'
  | 'resources'
  | 'finance'
  | 'schemes'
  | 'ask';
