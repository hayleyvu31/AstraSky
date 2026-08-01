import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { Flight } from '@/lib/types';
import { applyFlexDateToFlight, enrichFlight } from '@/lib/pricing';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const origin = searchParams.get('origin') || '';
    const destination = searchParams.get('destination') || '';
    const maxPrice = searchParams.get('maxPrice');
    const airline = searchParams.get('airline');
    const sortBy = searchParams.get('sortBy') || 'price';
    const excludeId = searchParams.get('excludeId') || '';
    const flexDate = searchParams.get('date') || '';
    const cabin = searchParams.get('cabin') || 'Economy';

    const db = getDb();

    let query = 'SELECT * FROM flights WHERE 1=1';
    const params: any[] = [];

    if (origin && origin !== 'ALL') {
      query += ' AND (origin_code = ? OR LOWER(origin_city) LIKE ?)';
      params.push(origin.toUpperCase(), `%${origin.toLowerCase()}%`);
    }

    if (destination && destination !== 'ALL') {
      query += ' AND (destination_code = ? OR LOWER(destination_city) LIKE ?)';
      params.push(destination.toUpperCase(), `%${destination.toLowerCase()}%`);
    }

    if (airline && airline !== 'ALL') {
      query += ' AND airline = ?';
      params.push(airline);
    }

    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }

    // Sort after flex-date price rewrite when a calendar day is active
    if (!flexDate) {
      if (sortBy === 'price') {
        query += ' ORDER BY price ASC';
      } else if (sortBy === 'co2') {
        query += ' ORDER BY co2_emissions_kg ASC';
      } else if (sortBy === 'duration') {
        query += ' ORDER BY duration ASC';
      } else if (sortBy === 'seats') {
        query += ' ORDER BY available_seats DESC';
      }
    }

    let flights: Flight[] = db.prepare(query).all(...params);

    if (flexDate && /^\d{4}-\d{2}-\d{2}$/.test(flexDate)) {
      flights = flights.map((f) => applyFlexDateToFlight(f, flexDate));
    }

    // Cabin class fare multipliers (seeded inventory is Economy; UI upgrades price display)
    const cabinMult =
      cabin === 'Business' ? 2.4 : cabin === 'Premium Economy' ? 1.55 : 1;
    if (cabinMult !== 1 || cabin !== 'Economy') {
      flights = flights.map((f) => ({
        ...f,
        cabin_class: cabin,
        list_price: f.list_price ?? f.price,
        price: Math.round(f.price * cabinMult),
      }));
    }

    if (maxPrice) {
      const cap = Number(maxPrice);
      flights = flights.filter((f) => f.price <= cap);
    }

    if (flexDate) {
      if (sortBy === 'price') flights.sort((a, b) => a.price - b.price);
      else if (sortBy === 'co2') flights.sort((a, b) => a.co2_emissions_kg - b.co2_emissions_kg);
      else if (sortBy === 'seats') flights.sort((a, b) => b.available_seats - a.available_seats);
    }

    // Route-average CO2 for emissions comparison badges
    const avgRows = db
      .prepare(
        `SELECT origin_code, destination_code, AVG(co2_emissions_kg) as avg_co2
         FROM flights GROUP BY origin_code, destination_code`
      )
      .all() as { origin_code: string; destination_code: string; avg_co2: number }[];

    const avgMap = new Map(
      avgRows.map((r) => [`${r.origin_code}-${r.destination_code}`, r.avg_co2])
    );

    const enriched = flights.map((f) =>
      enrichFlight(f, avgMap.get(`${f.origin_code}-${f.destination_code}`))
    );

    return NextResponse.json({
      success: true,
      count: enriched.length,
      flex_date: flexDate || null,
      data: enriched,
    });
  } catch (error: any) {
    console.error('Error fetching flights:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch flights' },
      { status: 500 }
    );
  }
}
