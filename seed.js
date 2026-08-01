const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.join(__dirname, 'astrasky.db');

// Initialize DB connection
const db = new DatabaseSync(dbPath);

console.log('✈️ Initializing AstraSky Database schema with native node:sqlite...');

// Create tables
db.exec(`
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
`);

console.log('🌱 Seeding 12 realistic international flight routes...');

const flights = [
  {
    id: 'fl-101',
    flight_number: 'AS-102',
    airline: 'Astra Airways',
    origin_code: 'JFK',
    origin_city: 'New York',
    origin_airport: 'John F. Kennedy Intl',
    destination_code: 'LHR',
    destination_city: 'London',
    destination_airport: 'London Heathrow',
    departure_time: '2026-08-10T19:30:00Z',
    arrival_time: '2026-08-11T07:45:00Z',
    duration: '7h 15m',
    distance_km: 5567,
    co2_emissions_kg: 640.2,
    price: 680,
    available_seats: 14,
    total_seats: 180,
    aircraft: 'Boeing 787-9 Dreamliner',
    cabin_class: 'Economy'
  },
  {
    id: 'fl-102',
    flight_number: 'SK-882',
    airline: 'SkyLine Express',
    origin_code: 'LHR',
    origin_city: 'London',
    origin_airport: 'London Heathrow',
    destination_code: 'HND',
    destination_city: 'Tokyo',
    destination_airport: 'Tokyo Haneda',
    departure_time: '2026-08-12T11:40:00Z',
    arrival_time: '2026-08-13T07:25:00Z',
    duration: '11h 45m',
    distance_km: 9580,
    co2_emissions_kg: 1101.7,
    price: 1150,
    available_seats: 8,
    total_seats: 250,
    aircraft: 'Airbus A350-1000',
    cabin_class: 'Economy'
  },
  {
    id: 'fl-103',
    flight_number: 'AG-404',
    airline: 'AeroGlobal',
    origin_code: 'HND',
    origin_city: 'Tokyo',
    origin_airport: 'Tokyo Haneda',
    destination_code: 'SIN',
    destination_city: 'Singapore',
    destination_airport: 'Singapore Changi',
    departure_time: '2026-08-14T09:15:00Z',
    arrival_time: '2026-08-14T15:35:00Z',
    duration: '7h 20m',
    distance_km: 5312,
    co2_emissions_kg: 610.8,
    price: 490,
    available_seats: 22,
    total_seats: 220,
    aircraft: 'Boeing 777-300ER',
    cabin_class: 'Economy'
  },
  {
    id: 'fl-104',
    flight_number: 'PS-219',
    airline: 'Pacific Star',
    origin_code: 'SIN',
    origin_city: 'Singapore',
    origin_airport: 'Singapore Changi',
    destination_code: 'SYD',
    destination_city: 'Sydney',
    destination_airport: 'Sydney Kingsford Smith',
    departure_time: '2026-08-15T21:00:00Z',
    arrival_time: '2026-08-16T06:50:00Z',
    duration: '7h 50m',
    distance_km: 6305,
    co2_emissions_kg: 725.0,
    price: 570,
    available_seats: 5,
    total_seats: 190,
    aircraft: 'Airbus A350-900',
    cabin_class: 'Economy'
  },
  {
    id: 'fl-105',
    flight_number: 'NA-501',
    airline: 'Nordik Air',
    origin_code: 'CDG',
    origin_city: 'Paris',
    origin_airport: 'Charles de Gaulle',
    destination_code: 'JFK',
    destination_city: 'New York',
    destination_airport: 'John F. Kennedy Intl',
    departure_time: '2026-08-11T13:20:00Z',
    arrival_time: '2026-08-11T15:45:00Z',
    duration: '8h 25m',
    distance_km: 5837,
    co2_emissions_kg: 671.2,
    price: 720,
    available_seats: 11,
    total_seats: 200,
    aircraft: 'Boeing 787-9',
    cabin_class: 'Economy'
  },
  {
    id: 'fl-106',
    flight_number: 'ZJ-310',
    airline: 'Zenith Jet',
    origin_code: 'LAX',
    origin_city: 'Los Angeles',
    origin_airport: 'Los Angeles Intl',
    destination_code: 'HND',
    destination_city: 'Tokyo',
    destination_airport: 'Tokyo Haneda',
    departure_time: '2026-08-13T12:00:00Z',
    arrival_time: '2026-08-14T15:45:00Z',
    duration: '11h 45m',
    distance_km: 8810,
    co2_emissions_kg: 1013.1,
    price: 980,
    available_seats: 3,
    total_seats: 260,
    aircraft: 'Airbus A350-900',
    cabin_class: 'Economy'
  },
  {
    id: 'fl-107',
    flight_number: 'AS-708',
    airline: 'Astra Airways',
    origin_code: 'DXB',
    origin_city: 'Dubai',
    origin_airport: 'Dubai Intl',
    destination_code: 'LHR',
    destination_city: 'London',
    destination_airport: 'London Heathrow',
    departure_time: '2026-08-12T08:00:00Z',
    arrival_time: '2026-08-12T12:30:00Z',
    duration: '7h 30m',
    distance_km: 5470,
    co2_emissions_kg: 629.0,
    price: 630,
    available_seats: 19,
    total_seats: 300,
    aircraft: 'Boeing 777-300ER',
    cabin_class: 'Economy'
  },
  {
    id: 'fl-108',
    flight_number: 'AG-991',
    airline: 'AeroGlobal',
    origin_code: 'SFO',
    origin_city: 'San Francisco',
    origin_airport: 'San Francisco Intl',
    destination_code: 'SIN',
    destination_city: 'Singapore',
    destination_airport: 'Singapore Changi',
    departure_time: '2026-08-16T22:30:00Z',
    arrival_time: '2026-08-18T06:40:00Z',
    duration: '16h 10m',
    distance_km: 13580,
    co2_emissions_kg: 1561.7,
    price: 1340,
    available_seats: 7,
    total_seats: 161,
    aircraft: 'Airbus A350-900ULR',
    cabin_class: 'Economy'
  },
  {
    id: 'fl-109',
    flight_number: 'SK-330',
    airline: 'SkyLine Express',
    origin_code: 'FRA',
    origin_city: 'Frankfurt',
    origin_airport: 'Frankfurt Airport',
    destination_code: 'JFK',
    destination_city: 'New York',
    destination_airport: 'John F. Kennedy Intl',
    departure_time: '2026-08-13T10:45:00Z',
    arrival_time: '2026-08-13T13:20:00Z',
    duration: '8h 35m',
    distance_km: 6200,
    co2_emissions_kg: 713.0,
    price: 710,
    available_seats: 16,
    total_seats: 210,
    aircraft: 'Boeing 787-10',
    cabin_class: 'Economy'
  },
  {
    id: 'fl-110',
    flight_number: 'PS-115',
    airline: 'Pacific Star',
    origin_code: 'SYD',
    origin_city: 'Sydney',
    origin_airport: 'Sydney Kingsford Smith',
    destination_code: 'LAX',
    destination_city: 'Los Angeles',
    destination_airport: 'Los Angeles Intl',
    departure_time: '2026-08-15T10:30:00Z',
    arrival_time: '2026-08-15T06:15:00Z',
    duration: '13h 45m',
    distance_km: 12050,
    co2_emissions_kg: 1385.7,
    price: 1280,
    available_seats: 9,
    total_seats: 240,
    aircraft: 'Boeing 787-9',
    cabin_class: 'Economy'
  },
  {
    id: 'fl-111',
    flight_number: 'NA-602',
    airline: 'Nordik Air',
    origin_code: 'LHR',
    origin_city: 'London',
    origin_airport: 'London Heathrow',
    destination_code: 'CDG',
    destination_city: 'Paris',
    destination_airport: 'Charles de Gaulle',
    departure_time: '2026-08-10T14:15:00Z',
    arrival_time: '2026-08-10T16:30:00Z',
    duration: '1h 15m',
    distance_km: 344,
    co2_emissions_kg: 39.5,
    price: 145,
    available_seats: 28,
    total_seats: 180,
    aircraft: 'Airbus A320neo',
    cabin_class: 'Economy'
  },
  {
    id: 'fl-112',
    flight_number: 'ZJ-808',
    airline: 'Zenith Jet',
    origin_code: 'JFK',
    origin_city: 'New York',
    origin_airport: 'John F. Kennedy Intl',
    destination_code: 'DXB',
    destination_city: 'Dubai',
    destination_airport: 'Dubai Intl',
    departure_time: '2026-08-14T23:00:00Z',
    arrival_time: '2026-08-15T19:30:00Z',
    duration: '12h 30m',
    distance_km: 11000,
    co2_emissions_kg: 1265.0,
    price: 1190,
    available_seats: 6,
    total_seats: 480,
    aircraft: 'Airbus A380-800',
    cabin_class: 'Economy'
  }
];

// Clear existing bookings first (FK constraint), then flights
db.exec('DELETE FROM bookings;');
db.exec('DELETE FROM flights;');

const insertStmt = db.prepare(`
  INSERT INTO flights (
    id, flight_number, airline, origin_code, origin_city, origin_airport,
    destination_code, destination_city, destination_airport,
    departure_time, arrival_time, duration, distance_km, co2_emissions_kg,
    price, available_seats, total_seats, aircraft, cabin_class
  ) VALUES (
    ?, ?, ?, ?, ?, ?,
    ?, ?, ?,
    ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?
  )
`);

for (const f of flights) {
  insertStmt.run(
    f.id, f.flight_number, f.airline, f.origin_code, f.origin_city, f.origin_airport,
    f.destination_code, f.destination_city, f.destination_airport,
    f.departure_time, f.arrival_time, f.duration, f.distance_km, f.co2_emissions_kg,
    f.price, f.available_seats, f.total_seats, f.aircraft, f.cabin_class
  );
}

console.log(`✅ Successfully seeded ${flights.length} flights into SQLite (astrasky.db)!`);
