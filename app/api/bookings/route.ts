import { NextResponse } from 'next/server';
import { getDb, Flight, Booking } from '@/lib/db';
import {
  buildPriceBreakdown,
  seatFeeForType,
} from '@/lib/pricing';
import type { AncillarySelection } from '@/lib/types';

function generateBookingRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'AS-';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function seatTypeFromId(seatId: string): string {
  if (seatId.startsWith('12') || seatId.startsWith('13')) return 'exit';
  const col = seatId.slice(-1);
  if (col === 'A' || col === 'F') return 'window';
  if (col === 'C' || col === 'D') return 'aisle';
  return 'middle';
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      flightId,
      passengerName,
      passengerEmail,
      assignedSeat,
      seatPreference,
      carbonOffsetAdded = true,
      baggageKg = 0,
      wifiAdded = false,
      itineraryId = null,
      guestCheckout = true,
      legs = null,
    } = body;

    if (!flightId || !passengerName || !passengerEmail || !assignedSeat) {
      return NextResponse.json(
        { success: false, error: 'Missing required booking fields (including selected seat).' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(passengerEmail)) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    if (passengerName.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: 'Passenger name must be at least 2 characters.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const flightIds: string[] = Array.isArray(legs) && legs.length
      ? legs.map((l: any) => l.flightId)
      : [flightId];

    const bookingTx = db.transaction(() => {
      const groupId =
        itineraryId ||
        (flightIds.length > 1
          ? `it-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
          : null);

      const createdBookings: any[] = [];
      let lastUpdatedFlight: Flight | null = null;

      for (const fid of flightIds) {
        const flight: Flight = db.prepare('SELECT * FROM flights WHERE id = ?').get(fid);
        if (!flight) throw new Error(`Flight not found: ${fid}`);
        if (flight.available_seats <= 0) {
          throw new Error(`Sorry, ${flight.flight_number} is fully booked!`);
        }

        const seatType = seatTypeFromId(assignedSeat);
        const preference = seatPreference || seatType;
        const seatForLeg =
          fid === flightId ? String(assignedSeat).toUpperCase() : generateFallbackSeat(preference);

        if (fid === flightId) {
          const taken = db
            .prepare(
              `SELECT 1 FROM bookings WHERE flight_id = ? AND UPPER(assigned_seat) = UPPER(?)`
            )
            .get(fid, seatForLeg);
          if (taken) {
            throw new Error(`Seat ${seatForLeg} was just taken. Pick another seat.`);
          }
        }

        const updateResult = db
          .prepare(
            `UPDATE flights SET available_seats = available_seats - 1
             WHERE id = ? AND available_seats > 0`
          )
          .run(fid);

        if (updateResult.changes === 0) {
          throw new Error('Seat acquisition failed. Seat no longer available.');
        }

        const seatFee = fid === flightId ? seatFeeForType(seatType) : 0;
        const ancillaries: AncillarySelection = {
          baggageKg: ([0, 23, 46].includes(Number(baggageKg))
            ? Number(baggageKg)
            : 0) as 0 | 23 | 46,
          wifi: Boolean(wifiAdded),
          carbonOffset: Boolean(carbonOffsetAdded),
        };
        const breakdown = buildPriceBreakdown(flight.price, seatFee, ancillaries);

        const bookingId = `bk-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        const bookingRef = generateBookingRef();
        const createdAt = new Date().toISOString();

        db.prepare(
          `INSERT INTO bookings (
            id, booking_reference, flight_id, passenger_name, passenger_email,
            seat_preference, assigned_seat, carbon_offset_added, total_paid, created_at,
            baggage_kg, wifi_added, taxes_fees, base_fare, itinerary_id, guest_checkout, seat_fee
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          bookingId,
          bookingRef,
          fid,
          passengerName.trim(),
          passengerEmail.trim().toLowerCase(),
          preference,
          seatForLeg,
          carbonOffsetAdded ? 1 : 0,
          breakdown.total,
          createdAt,
          ancillaries.baggageKg,
          wifiAdded ? 1 : 0,
          breakdown.taxesFeesSubtotal,
          breakdown.baseFare,
          groupId,
          guestCheckout ? 1 : 0,
          seatFee
        );

        lastUpdatedFlight = db.prepare('SELECT * FROM flights WHERE id = ?').get(fid);

        createdBookings.push({
          id: bookingId,
          booking_reference: bookingRef,
          flight_id: fid,
          passenger_name: passengerName.trim(),
          passenger_email: passengerEmail.trim().toLowerCase(),
          seat_preference: preference,
          assigned_seat: seatForLeg,
          carbon_offset_added: carbonOffsetAdded ? 1 : 0,
          total_paid: breakdown.total,
          created_at: createdAt,
          baggage_kg: ancillaries.baggageKg,
          wifi_added: wifiAdded ? 1 : 0,
          taxes_fees: breakdown.taxesFeesSubtotal,
          base_fare: breakdown.baseFare,
          seat_fee: seatFee,
          itinerary_id: groupId,
          guest_checkout: guestCheckout ? 1 : 0,
          price_breakdown: breakdown,
          flight_number: flight.flight_number,
          airline: flight.airline,
          origin_code: flight.origin_code,
          destination_code: flight.destination_code,
          origin_city: flight.origin_city,
          destination_city: flight.destination_city,
          departure_time: flight.departure_time,
          arrival_time: flight.arrival_time,
          co2_emissions_kg: flight.co2_emissions_kg,
        });
      }

      return {
        booking: createdBookings[0],
        itinerary: createdBookings,
        updatedFlight: lastUpdatedFlight,
      };
    });

    const result = bookingTx();

    return NextResponse.json({
      success: true,
      message: 'Booking confirmed successfully!',
      data: result,
    });
  } catch (error: any) {
    console.error('Error processing booking:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to complete booking' },
      { status: 400 }
    );
  }
}

function generateFallbackSeat(preference: string): string {
  const rows = [14, 15, 16, 18, 20, 22];
  const row = rows[Math.floor(Math.random() * rows.length)];
  let col = 'B';
  if (preference === 'window' || preference === 'Window') col = Math.random() > 0.5 ? 'A' : 'F';
  else if (preference === 'aisle' || preference === 'Aisle') col = Math.random() > 0.5 ? 'C' : 'D';
  else if (preference === 'exit' || preference === 'Extra Legroom') col = 'A';
  else col = ['A', 'B', 'C', 'D', 'E', 'F'][Math.floor(Math.random() * 6)];
  return `${row}${col}`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const queryStr = searchParams.get('q') || '';
    const db = getDb();

    let bookings: Booking[] = [];
    if (queryStr) {
      bookings = db
        .prepare(
          `SELECT b.*, f.flight_number, f.airline, f.origin_code, f.destination_code,
                  f.origin_city, f.destination_city, f.departure_time, f.arrival_time, f.co2_emissions_kg
           FROM bookings b
           JOIN flights f ON b.flight_id = f.id
           WHERE UPPER(b.booking_reference) = UPPER(?)
              OR LOWER(b.passenger_email) = LOWER(?)
              OR b.itinerary_id = ?
           ORDER BY b.created_at DESC`
        )
        .all(queryStr, queryStr, queryStr);
    } else {
      bookings = db
        .prepare(
          `SELECT b.*, f.flight_number, f.airline, f.origin_code, f.destination_code,
                  f.origin_city, f.destination_city, f.departure_time, f.arrival_time, f.co2_emissions_kg
           FROM bookings b
           JOIN flights f ON b.flight_id = f.id
           ORDER BY b.created_at DESC
           LIMIT 20`
        )
        .all();
    }

    return NextResponse.json({ success: true, data: bookings });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}
