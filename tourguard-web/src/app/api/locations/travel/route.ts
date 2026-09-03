import { NextRequest, NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams.get('email');
    if (!email) {
      return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 });
    }

    const db = await openDb();
    const locations = await db.all(
      `SELECT id, user_email, place_name, address, latitude, longitude, arrival_date, notes, is_current, created_at
       FROM travel_locations WHERE user_email = ? ORDER BY is_current DESC, created_at DESC`,
      email
    );

    return NextResponse.json({ success: true, locations });
  } catch (error) {
    console.error('GET /api/locations/travel error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch travel locations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_email, place_name, address, latitude, longitude, arrival_date, notes, is_current } = body;

    if (!user_email || !place_name) {
      return NextResponse.json({ success: false, error: 'Email and place name are required' }, { status: 400 });
    }

    const db = await openDb();
    if (is_current) {
      await db.run('UPDATE travel_locations SET is_current = 0 WHERE user_email = ?', user_email);
    }

    const result = await db.run(
      `INSERT INTO travel_locations (user_email, place_name, address, latitude, longitude, arrival_date, notes, is_current)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      user_email, place_name, address || null, latitude ?? null, longitude ?? null,
      arrival_date || null, notes || null, is_current ? 1 : 0
    );

    const location = await db.get('SELECT * FROM travel_locations WHERE id = ?', result.lastID);
    return NextResponse.json({ success: true, location });
  } catch (error) {
    console.error('POST /api/locations/travel error:', error);
    return NextResponse.json({ success: false, error: 'Failed to save travel location' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, user_email, is_current } = body;

    if (!id || !user_email) {
      return NextResponse.json({ success: false, error: 'Location id and email are required' }, { status: 400 });
    }

    const db = await openDb();
    if (is_current) {
      await db.run('UPDATE travel_locations SET is_current = 0 WHERE user_email = ?', user_email);
      await db.run('UPDATE travel_locations SET is_current = 1 WHERE id = ? AND user_email = ?', id, user_email);
    }

    const location = await db.get('SELECT * FROM travel_locations WHERE id = ?', id);
    return NextResponse.json({ success: true, location });
  } catch (error) {
    console.error('PATCH /api/locations/travel error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update travel location' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get('id');
    const email = request.nextUrl.searchParams.get('email');

    if (!id || !email) {
      return NextResponse.json({ success: false, error: 'Location id and email are required' }, { status: 400 });
    }

    const db = await openDb();
    await db.run('DELETE FROM travel_locations WHERE id = ? AND user_email = ?', id, email);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/locations/travel error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete travel location' }, { status: 500 });
  }
}
