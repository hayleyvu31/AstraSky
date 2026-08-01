import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'astrasky.db');

let dbInstance: any = null;

function ensureColumn(db: any, table: string, column: string, definition: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export function getDb() {
  if (!dbInstance) {
    dbInstance = new Database(dbPath);
    dbInstance.pragma('journal_mode = WAL');
    dbInstance.pragma('foreign_keys = ON');

    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS flights (
        id TEXT PRIMARY KEY,
        flight_number TEXT UNIQUE NOT NULL,
        airline TEXT NOT NULL,
        airline_logo TEXT,
        origin_code TEXT NOT NULL,
        origin_city TEXT NOT NULL,
        origin_airport TEXT NOT NULL,
        destination_code TEXT NOT NULL,
        destination_city TEXT NOT NULL,
        destination_airport TEXT NOT NULL,
        departure_time TEXT NOT NULL,
        arrival_time TEXT NOT NULL,
        duration TEXT NOT NULL,
        distance_km INTEGER NOT NULL,
        co2_emissions_kg REAL NOT NULL,
        price REAL NOT NULL,
        available_seats INTEGER NOT NULL,
        total_seats INTEGER NOT NULL,
        aircraft TEXT NOT NULL,
        cabin_class TEXT DEFAULT 'Economy'
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        booking_reference TEXT UNIQUE NOT NULL,
        flight_id TEXT NOT NULL,
        passenger_name TEXT NOT NULL,
        passenger_email TEXT NOT NULL,
        seat_preference TEXT NOT NULL,
        assigned_seat TEXT NOT NULL,
        carbon_offset_added INTEGER DEFAULT 0,
        total_paid REAL NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (flight_id) REFERENCES flights(id)
      );

      CREATE TABLE IF NOT EXISTS fare_alerts (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        origin_code TEXT NOT NULL,
        destination_code TEXT NOT NULL,
        target_price REAL NOT NULL,
        created_at TEXT NOT NULL
      );
    `);

    ensureColumn(dbInstance, 'bookings', 'baggage_kg', 'INTEGER DEFAULT 0');
    ensureColumn(dbInstance, 'bookings', 'wifi_added', 'INTEGER DEFAULT 0');
    ensureColumn(dbInstance, 'bookings', 'taxes_fees', 'REAL DEFAULT 0');
    ensureColumn(dbInstance, 'bookings', 'base_fare', 'REAL DEFAULT 0');
    ensureColumn(dbInstance, 'bookings', 'itinerary_id', 'TEXT');
    ensureColumn(dbInstance, 'bookings', 'guest_checkout', 'INTEGER DEFAULT 1');
    ensureColumn(dbInstance, 'bookings', 'seat_fee', 'REAL DEFAULT 0');
    ensureColumn(dbInstance, 'bookings', 'status', "TEXT DEFAULT 'confirmed'");
    ensureColumn(dbInstance, 'bookings', 'cancelled_at', 'TEXT');
    ensureColumn(dbInstance, 'bookings', 'refund_amount', 'REAL DEFAULT 0');

    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS attendant_requests (
        id TEXT PRIMARY KEY,
        booking_id TEXT NOT NULL,
        booking_reference TEXT NOT NULL,
        passenger_email TEXT NOT NULL,
        message TEXT NOT NULL,
        status TEXT DEFAULT 'open',
        created_at TEXT NOT NULL,
        FOREIGN KEY (booking_id) REFERENCES bookings(id)
      );
    `);
  }
  return dbInstance;
}

export type { Flight, Booking } from './types';
