import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    const bookingId = context.params.id;
    const body = await request.json();
    const message = String(body.message || '').trim();

    if (message.length < 5) {
      return NextResponse.json(
        { success: false, error: 'Please write a short message for the flight attendant (min 5 characters).' },
        { status: 400 }
      );
    }

    const db = getDb();
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) as
      | {
          id: string;
          booking_reference: string;
          passenger_email: string;
          status?: string;
        }
      | undefined;

    if (!booking) {
      return NextResponse.json(
        { success: false, error: 'Booking not found.' },
        { status: 404 }
      );
    }

    const id = `ar-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = new Date().toISOString();

    db.prepare(
      `INSERT INTO attendant_requests
        (id, booking_id, booking_reference, passenger_email, message, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'open', ?)`
    ).run(
      id,
      booking.id,
      booking.booking_reference,
      booking.passenger_email,
      message.slice(0, 1000),
      createdAt
    );

    return NextResponse.json({
      success: true,
      message: 'Your message was sent to the cabin crew desk. They typically reply within the hour.',
      data: {
        id,
        booking_reference: booking.booking_reference,
        status: 'open',
        created_at: createdAt,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to contact attendant' },
      { status: 500 }
    );
  }
}
