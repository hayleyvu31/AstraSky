import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { FareAlert } from '@/lib/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email') || '';
    const db = getDb();

    let alerts: FareAlert[] = [];
    if (email) {
      alerts = db
        .prepare(
          `SELECT * FROM fare_alerts WHERE LOWER(email) = LOWER(?) ORDER BY created_at DESC`
        )
        .all(email);
    } else {
      alerts = db
        .prepare(`SELECT * FROM fare_alerts ORDER BY created_at DESC LIMIT 20`)
        .all();
    }

    return NextResponse.json({ success: true, data: alerts });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch alerts' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, originCode, destinationCode, targetPrice } = body;

    if (!email || !originCode || !destinationCode || !targetPrice) {
      return NextResponse.json(
        { success: false, error: 'Email, route, and target price are required.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Valid email required for fare alerts.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const id = `fa-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = new Date().toISOString();

    db.prepare(
      `INSERT INTO fare_alerts (id, email, origin_code, destination_code, target_price, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      email.trim().toLowerCase(),
      originCode.toUpperCase(),
      destinationCode.toUpperCase(),
      Number(targetPrice),
      createdAt
    );

    return NextResponse.json({
      success: true,
      message: 'Fare alert saved. We will watch this route for you.',
      data: {
        id,
        email: email.trim().toLowerCase(),
        origin_code: originCode.toUpperCase(),
        destination_code: destinationCode.toUpperCase(),
        target_price: Number(targetPrice),
        created_at: createdAt,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create alert' },
      { status: 500 }
    );
  }
}
