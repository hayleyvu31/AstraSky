import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

const COLS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const ROWS = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];

function seatType(row: number, col: string): 'window' | 'aisle' | 'middle' | 'exit' {
  if (row === 12 || row === 13) return 'exit';
  if (col === 'A' || col === 'F') return 'window';
  if (col === 'C' || col === 'D') return 'aisle';
  return 'middle';
}

function seatFee(type: string): number {
  if (type === 'exit') return 45;
  if (type === 'window' || type === 'aisle') return 15;
  return 0;
}

export async function GET(
  _request: Request,
  context: { params: { id: string } }
) {
  try {
    const flightId = context.params.id;
    const db = getDb();
    const flight = db.prepare('SELECT * FROM flights WHERE id = ?').get(flightId);
    if (!flight) {
      return NextResponse.json({ success: false, error: 'Flight not found' }, { status: 404 });
    }

    const occupiedRows = db
      .prepare(`SELECT assigned_seat FROM bookings WHERE flight_id = ?`)
      .all(flightId) as { assigned_seat: string }[];
    const occupied = new Set(occupiedRows.map((r) => r.assigned_seat.toUpperCase()));

    // Deterministic "ghost" occupied seats so the map looks realistic even with few bookings
    const ghostCount = Math.max(0, Math.min(18, flight.total_seats - flight.available_seats - occupied.size));
    let hash = 0;
    for (let i = 0; i < flightId.length; i++) hash = (hash * 31 + flightId.charCodeAt(i)) >>> 0;
    const allSeatIds = ROWS.flatMap((row) => COLS.map((col) => `${row}${col}`));
    for (let i = 0; i < ghostCount; i++) {
      const idx = (hash + i * 7) % allSeatIds.length;
      occupied.add(allSeatIds[idx]);
    }

    const seats = ROWS.flatMap((row) =>
      COLS.map((col) => {
        const id = `${row}${col}`;
        const type = seatType(row, col);
        return {
          id,
          row,
          col,
          type,
          status: occupied.has(id.toUpperCase()) ? 'occupied' : 'available',
          fee: seatFee(type),
        };
      })
    );

    return NextResponse.json({
      success: true,
      data: {
        flightId,
        flight_number: flight.flight_number,
        seats,
        legend: {
          window: 15,
          aisle: 15,
          middle: 0,
          exit: 45,
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load seat map' },
      { status: 500 }
    );
  }
}
