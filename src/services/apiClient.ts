import type {
  CropRecommendation,
  DiseaseDetectionResult,
  FarmerGender,
  FarmerProfile,
  FinanceEntry,
  Language,
  SavedCropPlan,
  WizardInput,
} from '../types';

// Auth token kept strictly in JS memory (never in localStorage or sessionStorage).
// HttpOnly SameSite cookie carries session across page reloads and SW sync.
let memoryBearerToken: string | null = null;

export function setMemoryBearerToken(token: string | null): void {
  memoryBearerToken = token;
}

export function getMemoryBearerToken(): string | null {
  return memoryBearerToken;
}

export async function apiFetch(
  path: string,
  init: RequestInit = {},
  timeoutMs = 15000
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryBearerToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${memoryBearerToken}`);
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(path, {
      ...init,
      headers,
      credentials: 'include',
      signal: init.signal ?? controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

export interface AuthResponsePayload {
  token?: string;
  profile: FarmerProfile;
  plans: SavedCropPlan[];
  finance: FinanceEntry[];
}

export async function registerFarmerApi(payload: {
  name: string;
  gender: FarmerGender;
  phone: string;
  pin: string;
  stateId: string;
  districtId: string;
  talukaId: string;
  villageId: string;
  recoveryQuestion: string;
  recoveryAnswer: string;
  acres: number;
  soilType: string;
  waterSource: string;
  lang: Language;
}): Promise<AuthResponsePayload> {
  const res = await apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as AuthResponsePayload & { error?: string };
  if (!res.ok) throw new Error(data.error || 'Registration failed');
  if (data.token) setMemoryBearerToken(data.token);
  return data;
}

export async function loginFarmerApi(phone: string, pin: string): Promise<AuthResponsePayload> {
  const res = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone, pin }),
  });
  const data = (await res.json()) as AuthResponsePayload & {
    error?: string;
    locked?: boolean;
    attemptsRemaining?: number;
  };
  if (!res.ok) throw new Error(data.error || 'Login failed');
  if (data.token) setMemoryBearerToken(data.token);
  return data;
}

export async function fetchRecoveryQuestionApi(phone: string): Promise<string> {
  const res = await apiFetch(`/api/auth/recovery-question?phone=${encodeURIComponent(phone)}`);
  const data = (await res.json()) as { recoveryQuestion?: string; error?: string };
  if (!res.ok || !data.recoveryQuestion) {
    throw new Error(data.error || 'Could not find account');
  }
  return data.recoveryQuestion;
}

export async function recoverPinApi(payload: {
  phone: string;
  recoveryAnswer: string;
  newPin: string;
}): Promise<AuthResponsePayload> {
  const res = await apiFetch('/api/auth/recover', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as AuthResponsePayload & { error?: string };
  if (!res.ok) throw new Error(data.error || 'PIN reset failed');
  if (data.token) setMemoryBearerToken(data.token);
  return data;
}

export async function fetchSessionApi(): Promise<AuthResponsePayload | null> {
  const res = await apiFetch('/api/auth/session');
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { authenticated?: boolean } & Partial<AuthResponsePayload>;
  if (!data.authenticated || !data.profile) return null;
  return {
    profile: data.profile,
    plans: data.plans ?? [],
    finance: data.finance ?? [],
  };
}

export async function logoutFarmerApi(): Promise<void> {
  setMemoryBearerToken(null);
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // ignore offline logout failure
  }
}

export async function updateFarmProfileApi(profile: FarmerProfile): Promise<FarmerProfile> {
  const res = await apiFetch('/api/farm/profile', {
    method: 'PUT',
    body: JSON.stringify(profile),
  });
  const data = (await res.json()) as { profile?: FarmerProfile; error?: string };
  if (!res.ok || !data.profile) throw new Error(data.error || 'Profile update failed');
  return data.profile;
}

export async function correctVillageApi(payload: {
  pin: string;
  stateId: string;
  districtId: string;
  talukaId: string;
  villageId: string;
  reason: string;
}): Promise<FarmerProfile> {
  const res = await apiFetch('/api/farm/correct-village', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as { profile?: FarmerProfile; error?: string };
  if (!res.ok || !data.profile) throw new Error(data.error || 'Village correction failed');
  return data.profile;
}

export async function fetchAiCropRecommendationsApi(payload: {
  input: WizardInput;
  weatherSummary?: string;
  lang: Language;
}): Promise<{ recommendations: CropRecommendation[]; summary: string; modelName: string }> {
  const res = await apiFetch(
    '/api/ai/crop-recommend',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    32000
  );
  const data = (await res.json()) as {
    recommendations?: CropRecommendation[];
    summary?: string;
    modelName?: string;
    error?: string;
    aiUnavailable?: boolean;
  };
  if (!res.ok || !data.recommendations) {
    throw new Error(data.error || 'AI crop suitability service unavailable');
  }
  return {
    recommendations: data.recommendations,
    summary: data.summary || '',
    modelName: data.modelName || 'gemini',
  };
}

export async function detectCropDiseaseApi(payload: {
  imageBase64: string;
  mimeType: string;
  lang: Language;
  cropHint?: string;
}): Promise<DiseaseDetectionResult> {
  const res = await apiFetch(
    '/api/ai/disease-detect',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    32000
  );
  const data = (await res.json()) as {
    result?: DiseaseDetectionResult;
    error?: string;
  };
  if (!res.ok || !data.result) {
    throw new Error(data.error || 'AI disease detection service unavailable');
  }
  return data.result;
}

export async function deleteAccountApi(): Promise<void> {
  const res = await apiFetch('/api/account', { method: 'DELETE' });
  if (!res.ok) throw new Error('Account deletion failed');
  setMemoryBearerToken(null);
}
