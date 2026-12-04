import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

const dbPath = path.resolve(process.cwd(), 'dhairya.db');

export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS farmers (
    id TEXT PRIMARY KEY,
    phone TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    state_id TEXT NOT NULL,
    district_id TEXT NOT NULL,
    taluka_id TEXT NOT NULL,
    village_id TEXT NOT NULL,
    village_locked INTEGER NOT NULL DEFAULT 1,
    pin_hash TEXT NOT NULL,
    pin_salt TEXT NOT NULL,
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until TEXT,
    recovery_question TEXT NOT NULL,
    recovery_answer_hash TEXT NOT NULL,
    recovery_answer_salt TEXT NOT NULL,
    farm_profile_json TEXT NOT NULL,
    preferred_lang TEXT NOT NULL DEFAULT 'mr',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS crop_plans (
    id TEXT PRIMARY KEY,
    farmer_id TEXT NOT NULL,
    data_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS finance_entries (
    id TEXT PRIMARY KEY,
    farmer_id TEXT NOT NULL,
    type TEXT NOT NULL,
    category TEXT NOT NULL,
    amount REAL NOT NULL,
    date TEXT NOT NULL,
    crop_id TEXT NOT NULL,
    season TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL,
    deleted INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS village_corrections (
    id TEXT PRIMARY KEY,
    farmer_id TEXT NOT NULL,
    old_district_id TEXT NOT NULL,
    old_taluka_id TEXT NOT NULL,
    old_village_id TEXT NOT NULL,
    new_district_id TEXT NOT NULL,
    new_taluka_id TEXT NOT NULL,
    new_village_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_crop_plans_farmer ON crop_plans(farmer_id, deleted);
  CREATE INDEX IF NOT EXISTS idx_finance_farmer ON finance_entries(farmer_id, deleted, date);
`);

export interface FarmerRow {
  id: string;
  phone: string;
  name: string;
  state_id: string;
  district_id: string;
  taluka_id: string;
  village_id: string;
  village_locked: number;
  pin_hash: string;
  pin_salt: string;
  failed_attempts: number;
  locked_until: string | null;
  recovery_question: string;
  recovery_answer_hash: string;
  recovery_answer_salt: string;
  farm_profile_json: string;
  preferred_lang: string;
  created_at: string;
  updated_at: string;
}
