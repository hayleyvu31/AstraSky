import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { Flight } from '@/lib/types';
import { buildPriceCalendar, computeFareSignal } from '@/lib/pricing';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const origin = searchParams.get('origin') || '';
    const destination = searchParams.get('destination') || '';
    const flightId = searchParams.get('flightId') || '';

    const db = getDb();
    let flight: Flight | undefined;

    if (flightId) {
      flight = db.prepare('SELECT * FROM flights WHERE id = ?').get(flightId);
    } else if (origin && destination && origin !== 'ALL' && destination !== 'ALL') {
      flight = db
        .prepare(
          `SELECT * FROM flights
           WHERE origin_code = ? AND destination_code = ?
           ORDER BY price ASC LIMIT 1`
        )
        .get(origin.toUpperCase(), destination.toUpperCase());
    } else {
      flight = db.prepare('SELECT * FROM flights ORDER BY price ASC LIMIT 1').get();
    }

    if (!flight) {
      return NextResponse.json(
        { success: false, error: 'No route found for calendar.' },
        { status: 404 }
      );
    }

    const calendar = buildPriceCalendar(flight.price, 14);
    const cheapest = calendar.find((d) => d.isCheapest);

    return NextResponse.json({
      success: true,
      data: {
        route: {
          origin_code: flight.origin_code,
          destination_code: flight.destination_code,
          base_price: flight.price,
          airline: flight.airline,
          flight_id: flight.id,
        },
        calendar,
        cheapestDate: cheapest?.date,
        fareSignal: computeFareSignal(flight),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to build calendar' },
      { status: 500 }
    );
  }
}
