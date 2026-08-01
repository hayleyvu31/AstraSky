import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

const REFUND_WINDOW_MS = 24 * 60 * 60 * 1000;

export async function POST(
  _request: Request,
  context: { params: { id: string } }
) {
  try {
    const bookingId = context.params.id;
    const db = getDb();

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) as
      | {
          id: string;
          flight_id: string;
          booking_reference: string;
          total_paid: number;
          created_at: string;
          status?: string;
        }
      | undefined;

    if (!booking) {
      return NextResponse.json(
        { success: false, error: 'Booking not found.' },
        { status: 404 }
      );
    }

    if (booking.status === 'cancelled' || booking.status === 'refunded') {
      return NextResponse.json(
        { success: false, error: 'This booking was already cancelled and refunded.' },
        { status: 400 }
      );
    }

    const createdAt = new Date(booking.created_at).getTime();
    const ageMs = Date.now() - createdAt;
    if (Number.isNaN(createdAt) || ageMs > REFUND_WINDOW_MS) {
      const hoursLeft = Math.max(0, Math.ceil((REFUND_WINDOW_MS - ageMs) / 3600000));
      return NextResponse.json(
        {
          success: false,
          error:
            ageMs > REFUND_WINDOW_MS
              ? 'Full refund window has closed (24 hours after booking). Contact a flight attendant for help.'
              : 'Unable to verify booking time for refund eligibility.',
          refund_eligible: false,
          hours_remaining: hoursLeft,
        },
        { status: 400 }
      );
    }

    const cancelledAt = new Date().toISOString();
    const refundAmount = Number(booking.total_paid) || 0;

    const tx = db.transaction(() => {
      db.prepare(
        `UPDATE bookings
         SET status = 'refunded',
             cancelled_at = ?,
             refund_amount = ?
         WHERE id = ?`
      ).run(cancelledAt, refundAmount, bookingId);

      db.prepare(
        `UPDATE flights
         SET available_seats = available_seats + 1
         WHERE id = ?`
      ).run(booking.flight_id);

      const flight = db
        .prepare('SELECT available_seats, total_seats FROM flights WHERE id = ?')
        .get(booking.flight_id);

      return flight;
    });

    const flight = tx();
    const hoursRemaining = Math.max(
      0,
      Math.round(((REFUND_WINDOW_MS - ageMs) / 3600000) * 10) / 10
    );

    return NextResponse.json({
      success: true,
      message: `Booking ${booking.booking_reference} cancelled. Full refund of $${refundAmount.toFixed(2)} issued.`,
      data: {
        booking_id: bookingId,
        booking_reference: booking.booking_reference,
        status: 'refunded',
        refund_amount: refundAmount,
        cancelled_at: cancelledAt,
        hours_remaining_at_cancel: hoursRemaining,
        restored_seats: flight,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to cancel booking' },
      { status: 500 }
    );
  }
}
