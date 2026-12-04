import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db.ts';
import type { FarmerRow } from './db.ts';
import type { FarmerProfile } from '../src/types.ts';

const SESSION_COOKIE_NAME = 'dhairya_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days
export const MAX_PIN_ATTEMPTS = 5;
export const LOCKOUT_MINUTES = 15;

// Ephemeral fallback avoids hardcoding any secret if SESSION_SECRET is unset
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

export function normalizePhone(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone);
}

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(String(pin || '').trim());
}

export function hashSecret(secret: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifySecret(secret: string, salt: string, expectedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(secret, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function normalizeRecoveryAnswer(ans: string): string {
  return String(ans || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function signSessionToken(farmerId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: farmerId,
      exp: Date.now() + SESSION_TTL_MS,
      jti: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): { farmerId: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payloadB64, sigB64] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(payloadB64)
      .digest();
    const actualSig = Buffer.from(sigB64, 'base64url');
    if (expectedSig.length !== actualSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, actualSig)) return null;

    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!decoded.sub || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return { farmerId: decoded.sub };
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

export function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    (process.env.APP_URL || '').startsWith('https://');
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isHttps) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    (process.env.APP_URL || '').startsWith('https://');
  const parts = [`${SESSION_COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttps) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export interface AuthedRequest extends Request {
  farmer?: FarmerRow;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  let token: string | null = null;
  let viaCookie = false;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies[SESSION_COOKIE_NAME]) {
      token = cookies[SESSION_COOKIE_NAME];
      viaCookie = true;
    }
  }

  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  // CSRF Origin verification when authenticating state-changing requests via cookie only
  if (viaCookie && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          res.status(403).json({ error: 'Invalid request origin' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'Invalid origin header' });
        return;
      }
    }
  }

  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }

  const farmer = db
    .prepare('SELECT * FROM farmers WHERE id = ?')
    .get(verified.farmerId) as unknown as FarmerRow | undefined;
  if (!farmer) {
    res.status(401).json({ error: 'Farmer account not found' });
    return;
  }

  req.farmer = farmer;
  next();
}

export function resolveOptionalFarmer(req: Request): FarmerRow | null {
  const authHeader = req.headers.authorization;
  let token: string | null = null;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies[SESSION_COOKIE_NAME]) {
      token = cookies[SESSION_COOKIE_NAME];
    }
  }
  if (!token) return null;
  const verified = verifySessionToken(token);
  if (!verified) return null;
  const farmer = db
    .prepare('SELECT * FROM farmers WHERE id = ?')
    .get(verified.farmerId) as unknown as FarmerRow | undefined;
  return farmer ?? null;
}

export function serializeFarmerProfile(row: FarmerRow): FarmerProfile {
  let farmData: Partial<FarmerProfile> = {};
  try {
    farmData = JSON.parse(row.farm_profile_json) as Partial<FarmerProfile>;
  } catch {
    farmData = {};
  }

  const gender =
    farmData.gender === 'female' || farmData.gender === 'male' ? farmData.gender : undefined;

  return {
    id: row.id,
    phone: row.phone,
    name: row.name,
    gender,
    stateId: 'maharashtra',
    districtId: row.district_id,
    talukaId: row.taluka_id,
    villageId: row.village_id,
    villageLocked: row.village_locked === 1,
    acres: typeof farmData.acres === 'number' ? farmData.acres : 2,
    experience: farmData.experience ?? '1_5_years',
    goal: farmData.goal ?? 'more_income',
    soilType: farmData.soilType ?? 'black',
    soilTestAvailable: Boolean(farmData.soilTestAvailable),
    soilPh: farmData.soilPh ?? 'medium',
    soilNitrogen: farmData.soilNitrogen ?? 'medium',
    landCondition: farmData.landCondition ?? 'flat',
    waterSource: farmData.waterSource ?? 'well',
    waterReliability: farmData.waterReliability ?? 'till_winter',
    irrigationMethod: farmData.irrigationMethod ?? 'flood',
    machineryAccess: farmData.machineryAccess ?? 'rent',
    preferredCrops: Array.isArray(farmData.preferredCrops) ? farmData.preferredCrops : [],
    updatedAt: row.updated_at,
  };
}
