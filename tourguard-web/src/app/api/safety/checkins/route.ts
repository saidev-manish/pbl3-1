import { NextRequest, NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get('email');
  if (!email) {
    return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 });
  }

  try {
    const db = await openDb();
    const checkIns = await db.all(
      `SELECT safety_checkins.*, travel_locations.place_name
       FROM safety_checkins
       LEFT JOIN travel_locations ON travel_locations.id = safety_checkins.travel_location_id
       WHERE safety_checkins.user_email = ?
       ORDER BY safety_checkins.checked_in_at DESC
       LIMIT 10`,
      email
    );
    return NextResponse.json({ success: true, checkIns });
  } catch (error) {
    console.error('GET /api/safety/checkins error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch safety check-ins' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_email, travel_location_id, latitude, longitude, note } = body;

    if (!user_email) {
      return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 });
    }

    const db = await openDb();
    const result = await db.run(
      `INSERT INTO safety_checkins
       (user_email, travel_location_id, latitude, longitude, status, note)
       VALUES (?, ?, ?, ?, 'SAFE', ?)`,
      user_email,
      travel_location_id ?? null,
      latitude ?? null,
      longitude ?? null,
      note ?? null
    );

    const checkIn = await db.get(
      `SELECT safety_checkins.*, travel_locations.place_name
       FROM safety_checkins
       LEFT JOIN travel_locations ON travel_locations.id = safety_checkins.travel_location_id
       WHERE safety_checkins.id = ?`,
      result.lastID
    );

    return NextResponse.json({ success: true, checkIn });
  } catch (error) {
    console.error('POST /api/safety/checkins error:', error);
    return NextResponse.json({ success: false, error: 'Failed to record safety check-in' }, { status: 500 });
  }
}