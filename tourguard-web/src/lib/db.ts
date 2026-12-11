import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';

let db: Database | null = null;

export async function openDb() {
  if (!db) {
    const dbPath = path.resolve(process.cwd(), '..', 'tourguard.sqlite');
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });
    
    await db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE,
        password TEXT,
        role TEXT DEFAULT 'TOURIST',
        supabase_id TEXT,
        provider TEXT DEFAULT 'local',
        dob TEXT,
        address TEXT,
        sex TEXT,
        aadhar_number TEXT,
        emergency_contact_name TEXT,
        emergency_contact_phone TEXT,
        emergency_contact_email TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        user_name TEXT,
        user_email TEXT,
        document_type TEXT,
        file_name TEXT,
        storage_path TEXT,
        mime_type TEXT,
        file_size INTEGER,
        document_hash TEXT,
        status TEXT DEFAULT 'Pending',
        verification_score REAL DEFAULT 0,
        verification_pipeline_stage TEXT DEFAULT 'Submitted',
        hash_verified INTEGER DEFAULT 1,
        storage_access_key TEXT,
        uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        verified_at DATETIME,
        verified_by TEXT,
        admin_notes TEXT
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        user_role TEXT,
        action TEXT NOT NULL,
        resource TEXT NOT NULL,
        resource_id TEXT,
        details TEXT,
        ip_address TEXT,
        status TEXT DEFAULT 'SUCCESS',
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS travel_locations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_email TEXT NOT NULL,
        place_name TEXT NOT NULL,
        address TEXT,
        latitude REAL,
        longitude REAL,
        arrival_date TEXT,
        notes TEXT,
        is_current INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS shared_locations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_email TEXT NOT NULL,
        user_name TEXT,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        accuracy REAL,
        share_token TEXT UNIQUE,
        is_active INTEGER DEFAULT 1,
        shared_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS safety_checkins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_email TEXT NOT NULL,
        travel_location_id INTEGER,
        latitude REAL,
        longitude REAL,
        status TEXT DEFAULT 'SAFE',
        note TEXT,
        checked_in_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS incidents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        incident_code TEXT UNIQUE NOT NULL,
        user_email TEXT NOT NULL,
        user_name TEXT,
        type TEXT NOT NULL,
        severity TEXT DEFAULT 'Medium',
        description TEXT,
        latitude REAL,
        longitude REAL,
        status TEXT DEFAULT 'Open',
        assigned_to TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        resolved_at DATETIME
      );
    `);

    const columns = await db.all(`PRAGMA table_info(users)`);
    const columnNames = columns.map((col: { name: string }) => col.name);
    if (!columnNames.includes('role')) {
      await db.exec(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'TOURIST'`);
    }
    if (!columnNames.includes('supabase_id')) {
      await db.exec(`ALTER TABLE users ADD COLUMN supabase_id TEXT`);
    }
    if (!columnNames.includes('dob')) {
      await db.exec(`ALTER TABLE users ADD COLUMN dob TEXT`);
    }
    if (!columnNames.includes('address')) {
      await db.exec(`ALTER TABLE users ADD COLUMN address TEXT`);
    }
    if (!columnNames.includes('sex')) {
      await db.exec(`ALTER TABLE users ADD COLUMN sex TEXT`);
    }
    if (!columnNames.includes('aadhar_number')) {
      await db.exec(`ALTER TABLE users ADD COLUMN aadhar_number TEXT`);
    }
    if (!columnNames.includes('emergency_contact_name')) {
      await db.exec(`ALTER TABLE users ADD COLUMN emergency_contact_name TEXT`);
    }
    if (!columnNames.includes('emergency_contact_phone')) {
      await db.exec(`ALTER TABLE users ADD COLUMN emergency_contact_phone TEXT`);
    }
    if (!columnNames.includes('emergency_contact_email')) {
      await db.exec(`ALTER TABLE users ADD COLUMN emergency_contact_email TEXT`);
    }
    if (!columnNames.includes('last_login_at')) {
      await db.exec(`ALTER TABLE users ADD COLUMN last_login_at DATETIME DEFAULT CURRENT_TIMESTAMP`);
    }
    if (!columnNames.includes('is_online')) {
      await db.exec(`ALTER TABLE users ADD COLUMN is_online INTEGER DEFAULT 1`);
    }

    const docCols = await db.all(`PRAGMA table_info(documents)`);
    const docColNames = docCols.map((col: { name: string }) => col.name);
    if (!docColNames.includes('verification_pipeline_stage')) {
      await db.exec(`ALTER TABLE documents ADD COLUMN verification_pipeline_stage TEXT DEFAULT 'Submitted'`);
    }
    if (!docColNames.includes('hash_verified')) {
      await db.exec(`ALTER TABLE documents ADD COLUMN hash_verified INTEGER DEFAULT 1`);
    }
    if (!docColNames.includes('storage_access_key')) {
      await db.exec(`ALTER TABLE documents ADD COLUMN storage_access_key TEXT`);
    }
  }
  return db;
}
