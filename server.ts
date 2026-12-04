import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import { db } from './server/db.ts';
import type { FarmerRow } from './server/db.ts';
import {
  LOCKOUT_MINUTES,
  MAX_PIN_ATTEMPTS,
  clearSessionCookie,
  hashSecret,
  isValidPhone,
  isValidPin,
  normalizePhone,
  normalizeRecoveryAnswer,
  requireAuth,
  resolveOptionalFarmer,
  serializeFarmerProfile,
  setSessionCookie,
  signSessionToken,
  verifySecret,
} from './server/auth.ts';
import type { AuthedRequest } from './server/auth.ts';
import { fetchLiveOpenMeteoWeather } from './server/weather.ts';
import {
  AiServiceUnavailableError,
  detectCropDiseaseWithAI,
  predictCropsWithAI,
} from './server/ai.ts';
import { isValidLocation } from './src/data/districts.ts';
import type { FarmerProfile, FinanceEntry, Language, SavedCropPlan, WizardInput } from './src/types.ts';

const PORT = Number(process.env.PORT) || 3000;

function getFarmerPlans(farmerId: string): SavedCropPlan[] {
  const rows = db
    .prepare('SELECT data_json FROM crop_plans WHERE farmer_id = ? AND deleted = 0 ORDER BY updated_at DESC')
    .all(farmerId) as Array<{ data_json: string }>;
  const plans: SavedCropPlan[] = [];
  for (const r of rows) {
    try {
      plans.push(JSON.parse(r.data_json) as SavedCropPlan);
    } catch {
      // skip corrupt row
    }
  }
  return plans;
}

function getFarmerFinance(farmerId: string): FinanceEntry[] {
  const rows = db
    .prepare(
      'SELECT id, type, category, amount, date, crop_id, season, note, updated_at FROM finance_entries WHERE farmer_id = ? AND deleted = 0 ORDER BY date DESC, updated_at DESC'
    )
    .all(farmerId) as Array<{
    id: string;
    type: 'expense' | 'income';
    category: FinanceEntry['category'];
    amount: number;
    date: string;
    crop_id: string;
    season: FinanceEntry['season'];
    note: string;
    updated_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    type: r.type,
    category: r.category,
    amount: r.amount,
    date: r.date,
    cropId: r.crop_id,
    season: r.season,
    note: r.note,
    updatedAt: r.updated_at,
  }));
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  // Healthcheck
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, time: new Date().toISOString() });
  });

  // ── Auth: Register ──────────────────────────────────────────────
  app.post('/api/auth/register', (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const phone = normalizePhone(String(body.phone || ''));
      const name = String(body.name || '').trim();
      const genderRaw = String(body.gender || '').trim().toLowerCase();
      const pin = String(body.pin || '').trim();
      const stateId = String(body.stateId || 'maharashtra');
      const districtId = String(body.districtId || '');
      const talukaId = String(body.talukaId || '');
      const villageId = String(body.villageId || '');
      const recoveryQuestion = String(body.recoveryQuestion || '').trim();
      const recoveryAnswer = normalizeRecoveryAnswer(String(body.recoveryAnswer || ''));
      const acres = Math.max(0.5, Math.min(100, Number(body.acres) || 2));
      const soilType = String(body.soilType || 'black');
      const waterSource = String(body.waterSource || 'well');
      const experience = String(body.experience || '1_5_years');
      const goal = String(body.goal || 'more_income');
      const preferredLang = String(body.lang || 'mr');

      if (!name || name.length < 2 || name.length > 80) {
        res.status(400).json({ error: 'Valid farmer name is required' });
        return;
      }
      if (genderRaw !== 'male' && genderRaw !== 'female') {
        res.status(400).json({ error: 'Please select Male or Female gender' });
        return;
      }
      if (!isValidPhone(phone)) {
        res.status(400).json({ error: 'Valid 10-digit Indian mobile number is required' });
        return;
      }
      if (!isValidPin(pin)) {
        res.status(400).json({ error: 'PIN must be exactly 4 digits' });
        return;
      }
      if (!isValidLocation(stateId, districtId, talukaId, villageId)) {
        res.status(400).json({ error: 'Valid state, district, taluka, and village selection is required' });
        return;
      }
      if (!recoveryQuestion || recoveryAnswer.length < 2) {
        res.status(400).json({ error: 'Recovery question and answer are required' });
        return;
      }

      const existing = db.prepare('SELECT id FROM farmers WHERE phone = ?').get(phone);
      if (existing) {
        res.status(409).json({ error: 'Mobile number already registered. Please log in.' });
        return;
      }

      const farmerId = `farmer_${crypto.randomUUID()}`;
      const now = new Date().toISOString();
      const { hash: pinHash, salt: pinSalt } = hashSecret(pin);
      const { hash: recHash, salt: recSalt } = hashSecret(recoveryAnswer);

      const farmProfileJson = JSON.stringify({
        gender: genderRaw,
        acres,
        experience,
        goal,
        soilType,
        waterSource,
        soilTestAvailable: false,
        soilPh: 'medium',
        soilNitrogen: 'medium',
        landCondition: 'flat',
        waterReliability: 'till_winter',
        irrigationMethod: 'flood',
        machineryAccess: 'rent',
        preferredCrops: [],
      });

      db.prepare(
        `INSERT INTO farmers (
          id, phone, name, state_id, district_id, taluka_id, village_id, village_locked,
          pin_hash, pin_salt, failed_attempts, locked_until,
          recovery_question, recovery_answer_hash, recovery_answer_salt,
          farm_profile_json, preferred_lang, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 0, NULL, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        farmerId,
        phone,
        name,
        stateId,
        districtId,
        talukaId,
        villageId,
        pinHash,
        pinSalt,
        recoveryQuestion,
        recHash,
        recSalt,
        farmProfileJson,
        preferredLang,
        now,
        now
      );

      const row = db.prepare('SELECT * FROM farmers WHERE id = ?').get(farmerId) as unknown as FarmerRow;
      const token = signSessionToken(farmerId);
      setSessionCookie(req, res, token);

      res.status(201).json({
        token,
        profile: serializeFarmerProfile(row),
        plans: [],
        finance: [],
      });
    } catch {
      res.status(500).json({ error: 'Registration failed' });
    }
  });

  // ── Auth: Login with 4-digit PIN + Attempt Lockout ──────────────
  app.post('/api/auth/login', (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const phone = normalizePhone(String(body.phone || ''));
      const pin = String(body.pin || '').trim();

      if (!isValidPhone(phone) || !isValidPin(pin)) {
        res.status(400).json({ error: 'Valid 10-digit mobile number and 4-digit PIN required' });
        return;
      }

      const row = db.prepare('SELECT * FROM farmers WHERE phone = ?').get(phone) as unknown as FarmerRow | undefined;
      if (!row) {
        res.status(401).json({ error: 'Invalid mobile number or PIN' });
        return;
      }

      // Check active lockout
      if (row.locked_until) {
        const unlockMs = Date.parse(row.locked_until);
        if (!Number.isNaN(unlockMs) && unlockMs > Date.now()) {
          const minutesLeft = Math.ceil((unlockMs - Date.now()) / 60000);
          res.status(423).json({
            error: `Account temporarily locked due to too many wrong PIN attempts. Try again in ${minutesLeft} minutes or reset PIN.`,
            locked: true,
            minutesLeft,
          });
          return;
        }
      }

      const pinOk = verifySecret(pin, row.pin_salt, row.pin_hash);
      if (!pinOk) {
        const nextAttempts = (row.failed_attempts || 0) + 1;
        if (nextAttempts >= MAX_PIN_ATTEMPTS) {
          const lockUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000).toISOString();
          db.prepare('UPDATE farmers SET failed_attempts = ?, locked_until = ? WHERE id = ?').run(
            nextAttempts,
            lockUntil,
            row.id
          );
          res.status(423).json({
            error: `Too many wrong PIN attempts. Locked for ${LOCKOUT_MINUTES} minutes. Use Forgot PIN to recover.`,
            locked: true,
            minutesLeft: LOCKOUT_MINUTES,
            attemptsRemaining: 0,
          });
          return;
        }
        db.prepare('UPDATE farmers SET failed_attempts = ?, locked_until = NULL WHERE id = ?').run(
          nextAttempts,
          row.id
        );
        const remaining = MAX_PIN_ATTEMPTS - nextAttempts;
        res.status(401).json({
          error: `Incorrect PIN. ${remaining} attempt(s) remaining.`,
          attemptsRemaining: remaining,
        });
        return;
      }

      // Successful login -> reset attempt counters
      db.prepare('UPDATE farmers SET failed_attempts = 0, locked_until = NULL WHERE id = ?').run(row.id);

      const token = signSessionToken(row.id);
      setSessionCookie(req, res, token);

      res.json({
        token,
        profile: serializeFarmerProfile(row),
        plans: getFarmerPlans(row.id),
        finance: getFarmerFinance(row.id),
      });
    } catch {
      res.status(500).json({ error: 'Login failed' });
    }
  });

  // ── Auth: Fetch recovery question by phone ──────────────────────
  app.get('/api/auth/recovery-question', (req: Request, res: Response) => {
    const phone = normalizePhone(String(req.query.phone || ''));
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Valid 10-digit mobile number required' });
      return;
    }
    const row = db
      .prepare('SELECT recovery_question FROM farmers WHERE phone = ?')
      .get(phone) as { recovery_question: string } | undefined;
    if (!row) {
      res.status(404).json({ error: 'Account not found for this mobile number' });
      return;
    }
    res.json({ recoveryQuestion: row.recovery_question });
  });

  // ── Auth: Recover & Reset 4-digit PIN ───────────────────────────
  app.post('/api/auth/recover', (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const phone = normalizePhone(String(body.phone || ''));
      const recoveryAnswer = normalizeRecoveryAnswer(String(body.recoveryAnswer || ''));
      const newPin = String(body.newPin || '').trim();

      if (!isValidPhone(phone) || !isValidPin(newPin) || recoveryAnswer.length < 2) {
        res.status(400).json({ error: 'Valid mobile number, recovery answer, and new 4-digit PIN required' });
        return;
      }

      const row = db.prepare('SELECT * FROM farmers WHERE phone = ?').get(phone) as unknown as FarmerRow | undefined;
      if (!row) {
        res.status(404).json({ error: 'Account not found' });
        return;
      }

      const ansOk = verifySecret(recoveryAnswer, row.recovery_answer_salt, row.recovery_answer_hash);
      if (!ansOk) {
        res.status(403).json({ error: 'Recovery answer does not match' });
        return;
      }

      const { hash, salt } = hashSecret(newPin);
      const now = new Date().toISOString();
      db.prepare(
        'UPDATE farmers SET pin_hash = ?, pin_salt = ?, failed_attempts = 0, locked_until = NULL, updated_at = ? WHERE id = ?'
      ).run(hash, salt, now, row.id);

      const updatedRow = db.prepare('SELECT * FROM farmers WHERE id = ?').get(row.id) as unknown as FarmerRow;
      const token = signSessionToken(row.id);
      setSessionCookie(req, res, token);

      res.json({
        token,
        profile: serializeFarmerProfile(updatedRow),
        plans: getFarmerPlans(row.id),
        finance: getFarmerFinance(row.id),
      });
    } catch {
      res.status(500).json({ error: 'PIN recovery failed' });
    }
  });

  // ── Auth: Current Session ───────────────────────────────────────
  app.get('/api/auth/session', (req: Request, res: Response) => {
    const farmer = resolveOptionalFarmer(req);
    if (!farmer) {
      res.json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      profile: serializeFarmerProfile(farmer),
      plans: getFarmerPlans(farmer.id),
      finance: getFarmerFinance(farmer.id),
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    const farmer = req.farmer!;
    res.json({
      profile: serializeFarmerProfile(farmer),
      plans: getFarmerPlans(farmer.id),
      finance: getFarmerFinance(farmer.id),
    });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // ── Farm Profile (Village Locked During Normal Editing!) ────────
  app.put('/api/farm/profile', requireAuth, (req: AuthedRequest, res: Response) => {
    const farmer = req.farmer!;
    const body = req.body as Partial<FarmerProfile>;

    // Enforce village lock: ordinary profile edits CANNOT alter state/district/taluka/village
    if (
      (body.districtId && body.districtId !== farmer.district_id) ||
      (body.talukaId && body.talukaId !== farmer.taluka_id) ||
      (body.villageId && body.villageId !== farmer.village_id)
    ) {
      res.status(403).json({
        error: 'Registered village is locked. Use the controlled Village Correction process.',
        villageLocked: true,
      });
      return;
    }

    const existing = serializeFarmerProfile(farmer);
    const nextName = typeof body.name === 'string' && body.name.trim().length >= 2 ? body.name.trim() : farmer.name;
    const farmProfileJson = JSON.stringify({
      gender: existing.gender,
      acres: typeof body.acres === 'number' ? Math.max(0.5, Math.min(100, body.acres)) : existing.acres,
      experience: body.experience ?? existing.experience,
      goal: body.goal ?? existing.goal,
      soilType: body.soilType ?? existing.soilType,
      soilTestAvailable: body.soilTestAvailable ?? existing.soilTestAvailable,
      soilPh: body.soilPh ?? existing.soilPh,
      soilNitrogen: body.soilNitrogen ?? existing.soilNitrogen,
      landCondition: body.landCondition ?? existing.landCondition,
      waterSource: body.waterSource ?? existing.waterSource,
      waterReliability: body.waterReliability ?? existing.waterReliability,
      irrigationMethod: body.irrigationMethod ?? existing.irrigationMethod,
      machineryAccess: body.machineryAccess ?? existing.machineryAccess,
      preferredCrops: Array.isArray(body.preferredCrops) ? body.preferredCrops.slice(0, 12) : existing.preferredCrops,
    });

    const now = new Date().toISOString();
    db.prepare('UPDATE farmers SET name = ?, farm_profile_json = ?, updated_at = ? WHERE id = ?').run(
      nextName,
      farmProfileJson,
      now,
      farmer.id
    );

    const updated = db.prepare('SELECT * FROM farmers WHERE id = ?').get(farmer.id) as unknown as FarmerRow;
    res.json({ profile: serializeFarmerProfile(updated) });
  });

  // ── Controlled Village Correction Flow (PIN + Reason Required) ──
  app.post('/api/farm/correct-village', requireAuth, (req: AuthedRequest, res: Response) => {
    const farmer = req.farmer!;
    const body = req.body as Record<string, unknown>;
    const pin = String(body.pin || '').trim();
    const stateId = String(body.stateId || 'maharashtra');
    const districtId = String(body.districtId || '');
    const talukaId = String(body.talukaId || '');
    const villageId = String(body.villageId || '');
    const reason = String(body.reason || '').trim();

    if (!isValidPin(pin) || !verifySecret(pin, farmer.pin_salt, farmer.pin_hash)) {
      res.status(403).json({ error: 'PIN verification failed' });
      return;
    }
    if (!isValidLocation(stateId, districtId, talukaId, villageId)) {
      res.status(400).json({ error: 'Invalid location selection' });
      return;
    }
    if (reason.length < 5) {
      res.status(400).json({ error: 'Please state a genuine reason for correcting your village' });
      return;
    }

    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO village_corrections (
        id, farmer_id, old_district_id, old_taluka_id, old_village_id,
        new_district_id, new_taluka_id, new_village_id, reason, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      `vc_${crypto.randomUUID()}`,
      farmer.id,
      farmer.district_id,
      farmer.taluka_id,
      farmer.village_id,
      districtId,
      talukaId,
      villageId,
      reason.slice(0, 300),
      now
    );

    db.prepare(
      'UPDATE farmers SET state_id = ?, district_id = ?, taluka_id = ?, village_id = ?, updated_at = ? WHERE id = ?'
    ).run(stateId, districtId, talukaId, villageId, now, farmer.id);

    const updated = db.prepare('SELECT * FROM farmers WHERE id = ?').get(farmer.id) as unknown as FarmerRow;
    res.json({ profile: serializeFarmerProfile(updated) });
  });

  // ── Crop Plans ──────────────────────────────────────────────────
  app.get('/api/plans', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ plans: getFarmerPlans(req.farmer!.id) });
  });

  app.post('/api/plans', requireAuth, (req: AuthedRequest, res: Response) => {
    const farmer = req.farmer!;
    const plan = req.body as SavedCropPlan;
    if (!plan || !plan.id || !plan.cropId) {
      res.status(400).json({ error: 'Invalid crop plan payload' });
      return;
    }
    // Always bind saved plan location to farmer's locked registered village
    const lockedPlan: SavedCropPlan = {
      ...plan,
      districtId: farmer.district_id,
      talukaId: farmer.taluka_id,
      villageId: farmer.village_id,
    };
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO crop_plans (id, farmer_id, data_json, updated_at, deleted)
       VALUES (?, ?, ?, ?, 0)
       ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at, deleted = 0
       WHERE crop_plans.farmer_id = excluded.farmer_id`
    ).run(lockedPlan.id, farmer.id, JSON.stringify(lockedPlan), now);
    res.json({ plan: lockedPlan });
  });

  app.delete('/api/plans/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const farmer = req.farmer!;
    const planId = String(req.params.id || '');
    const now = new Date().toISOString();
    db.prepare('UPDATE crop_plans SET deleted = 1, updated_at = ? WHERE id = ? AND farmer_id = ?').run(
      now,
      planId,
      farmer.id
    );
    res.json({ ok: true });
  });

  // ── Finance Entries ─────────────────────────────────────────────
  app.get('/api/finance', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ entries: getFarmerFinance(req.farmer!.id) });
  });

  app.post('/api/finance', requireAuth, (req: AuthedRequest, res: Response) => {
    const farmer = req.farmer!;
    const entry = req.body as Partial<FinanceEntry>;
    const amount = Number(entry.amount);
    if (
      !entry.id ||
      (entry.type !== 'expense' && entry.type !== 'income') ||
      !entry.category ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !entry.date
    ) {
      res.status(400).json({ error: 'Valid type, category, positive amount, and date required' });
      return;
    }

    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO finance_entries (id, farmer_id, type, category, amount, date, crop_id, season, note, updated_at, deleted)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
       ON CONFLICT(id) DO UPDATE SET
         type = excluded.type, category = excluded.category, amount = excluded.amount,
         date = excluded.date, crop_id = excluded.crop_id, season = excluded.season,
         note = excluded.note, updated_at = excluded.updated_at, deleted = 0
       WHERE finance_entries.farmer_id = excluded.farmer_id`
    ).run(
      entry.id,
      farmer.id,
      entry.type,
      entry.category,
      amount,
      String(entry.date).slice(0, 10),
      String(entry.cropId || 'general'),
      String(entry.season || 'kharif'),
      String(entry.note || '').slice(0, 200),
      entry.updatedAt || now
    );
    res.json({ ok: true });
  });

  app.delete('/api/finance/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const farmer = req.farmer!;
    const entryId = String(req.params.id || '');
    const now = new Date().toISOString();
    db.prepare('UPDATE finance_entries SET deleted = 1, updated_at = ? WHERE id = ? AND farmer_id = ?').run(
      now,
      entryId,
      farmer.id
    );
    res.json({ ok: true });
  });

  // ── Batch Offline Sync Endpoint (/api/sync) ─────────────────────
  app.post('/api/sync', requireAuth, (req: AuthedRequest, res: Response) => {
    const farmer = req.farmer!;
    const body = req.body as {
      mutations?: Array<{ entityType: string; payload: Record<string, unknown> }>;
    };
    const mutations = Array.isArray(body?.mutations) ? body.mutations : [];
    const now = new Date().toISOString();
    let applied = 0;

    for (const m of mutations) {
      if (!m || !m.entityType || !m.payload) continue;
      if (m.entityType === 'profile') {
        const p = m.payload as Partial<FarmerProfile>;
        const existing = serializeFarmerProfile(farmer);
        // Never allow village override via sync!
        const nextFarmJson = JSON.stringify({
          gender: existing.gender,
          acres: typeof p.acres === 'number' ? p.acres : existing.acres,
          experience: p.experience ?? existing.experience,
          goal: p.goal ?? existing.goal,
          soilType: p.soilType ?? existing.soilType,
          soilTestAvailable: p.soilTestAvailable ?? existing.soilTestAvailable,
          soilPh: p.soilPh ?? existing.soilPh,
          soilNitrogen: p.soilNitrogen ?? existing.soilNitrogen,
          landCondition: p.landCondition ?? existing.landCondition,
          waterSource: p.waterSource ?? existing.waterSource,
          waterReliability: p.waterReliability ?? existing.waterReliability,
          irrigationMethod: p.irrigationMethod ?? existing.irrigationMethod,
          machineryAccess: p.machineryAccess ?? existing.machineryAccess,
          preferredCrops: Array.isArray(p.preferredCrops) ? p.preferredCrops : existing.preferredCrops,
        });
        const nextName = typeof p.name === 'string' && p.name.trim().length >= 2 ? p.name.trim() : farmer.name;
        db.prepare('UPDATE farmers SET name = ?, farm_profile_json = ?, updated_at = ? WHERE id = ?').run(
          nextName,
          nextFarmJson,
          now,
          farmer.id
        );
        applied++;
      } else if (m.entityType === 'plan') {
        const plan = m.payload as unknown as SavedCropPlan;
        if (plan?.id && plan?.cropId) {
          const lockedPlan: SavedCropPlan = {
            ...plan,
            districtId: farmer.district_id,
            talukaId: farmer.taluka_id,
            villageId: farmer.village_id,
          };
          db.prepare(
            `INSERT INTO crop_plans (id, farmer_id, data_json, updated_at, deleted)
             VALUES (?, ?, ?, ?, 0)
             ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at, deleted = 0
             WHERE crop_plans.farmer_id = excluded.farmer_id`
          ).run(lockedPlan.id, farmer.id, JSON.stringify(lockedPlan), now);
          applied++;
        }
      } else if (m.entityType === 'delete_plan') {
        const id = String(m.payload.id || '');
        if (id) {
          db.prepare('UPDATE crop_plans SET deleted = 1, updated_at = ? WHERE id = ? AND farmer_id = ?').run(
            now,
            id,
            farmer.id
          );
          applied++;
        }
      } else if (m.entityType === 'finance') {
        const f = m.payload as unknown as FinanceEntry;
        if (f?.id && (f.type === 'expense' || f.type === 'income') && Number(f.amount) > 0) {
          db.prepare(
            `INSERT INTO finance_entries (id, farmer_id, type, category, amount, date, crop_id, season, note, updated_at, deleted)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
             ON CONFLICT(id) DO UPDATE SET
               type = excluded.type, category = excluded.category, amount = excluded.amount,
               date = excluded.date, crop_id = excluded.crop_id, season = excluded.season,
               note = excluded.note, updated_at = excluded.updated_at, deleted = 0
             WHERE finance_entries.farmer_id = excluded.farmer_id`
          ).run(
            f.id,
            farmer.id,
            f.type,
            f.category,
            Number(f.amount),
            String(f.date).slice(0, 10),
            String(f.cropId || 'general'),
            String(f.season || 'kharif'),
            String(f.note || '').slice(0, 200),
            f.updatedAt || now
          );
          applied++;
        }
      } else if (m.entityType === 'delete_finance') {
        const id = String(m.payload.id || '');
        if (id) {
          db.prepare('UPDATE finance_entries SET deleted = 1, updated_at = ? WHERE id = ? AND farmer_id = ?').run(
            now,
            id,
            farmer.id
          );
          applied++;
        }
      }
    }

    const updatedRow = db.prepare('SELECT * FROM farmers WHERE id = ?').get(farmer.id) as unknown as FarmerRow;
    res.json({
      ok: true,
      applied,
      syncedAt: now,
      profile: serializeFarmerProfile(updatedRow),
      plans: getFarmerPlans(farmer.id),
      finance: getFarmerFinance(farmer.id),
    });
  });

  // ── Live Open-Meteo Weather for Authenticated Farmer's Locked Village ──
  app.get('/api/weather', requireAuth, async (req: AuthedRequest, res: Response) => {
    const farmer = req.farmer!;
    try {
      const record = await fetchLiveOpenMeteoWeather(
        farmer.district_id,
        farmer.taluka_id,
        farmer.village_id
      );
      res.json({ record });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Weather service unavailable';
      res.status(503).json({
        error: msg,
        weatherUnavailable: true,
      });
    }
  });

  // ── AI Crop Suitability Prediction (Gemini) ─────────────────────
  app.post('/api/ai/crop-recommend', requireAuth, async (req: AuthedRequest, res: Response) => {
    const farmer = req.farmer!;
    try {
      const body = req.body as {
        input: WizardInput;
        weatherSummary?: string;
        lang?: Language;
      };
      if (!body?.input) {
        res.status(400).json({ error: 'Crop planning input is required' });
        return;
      }
      const lockedInput: WizardInput = {
        ...body.input,
        districtId: farmer.district_id,
        talukaId: farmer.taluka_id,
        villageId: farmer.village_id,
      };
      const result = await predictCropsWithAI({
        input: lockedInput,
        weatherSummary: body.weatherSummary,
        lang: body.lang === 'hi' || body.lang === 'en' ? body.lang : 'mr',
      });
      res.json(result);
    } catch (err) {
      console.error('[AI crop-recommend error]', err);
      if (err instanceof AiServiceUnavailableError) {
        res.status(503).json({ error: err.message, code: err.code, aiUnavailable: true });
        return;
      }
      res.status(503).json({
        error: 'AI crop suitability model is currently unavailable.',
        code: 'AI_ERROR',
        aiUnavailable: true,
      });
    }
  });

  // ── AI Crop Disease Detection from Camera/Gallery Image (Gemini) ─
  app.post('/api/ai/disease-detect', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const body = req.body as {
        imageBase64?: string;
        mimeType?: string;
        lang?: Language;
        cropHint?: string;
      };
      if (!body?.imageBase64 || !body?.mimeType) {
        res.status(400).json({ error: 'Image data and mimeType are required' });
        return;
      }
      const result = await detectCropDiseaseWithAI({
        imageBase64: body.imageBase64,
        mimeType: body.mimeType,
        lang: body.lang === 'hi' || body.lang === 'en' ? body.lang : 'mr',
        cropHint: body.cropHint,
      });
      res.json({ result });
    } catch (err) {
      console.error('[AI disease-detect error]', err);
      if (err instanceof AiServiceUnavailableError) {
        const status = err.code === 'INVALID_IMAGE_TYPE' || err.code === 'IMAGE_TOO_LARGE' ? 400 : 503;
        res.status(status).json({ error: err.message, code: err.code, aiUnavailable: status === 503 });
        return;
      }
      res.status(503).json({
        error: 'AI disease detection model is currently unavailable.',
        code: 'AI_ERROR',
        aiUnavailable: true,
      });
    }
  });

  // ── Delete Entire Farmer Account & Data ─────────────────────────
  app.delete('/api/account', requireAuth, (req: AuthedRequest, res: Response) => {
    const farmer = req.farmer!;
    db.prepare('DELETE FROM farmers WHERE id = ?').run(farmer.id);
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // ── Vite Dev Middleware or Production Static Dist ───────────────
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dhairya server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start Dhairya server:', err);
  process.exit(1);
});
