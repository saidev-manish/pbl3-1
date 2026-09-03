import { NextRequest, NextResponse } from 'next/server';
import { openDb } from '@/lib/db';
import crypto from 'crypto';

export async function GET(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams.get('email');
    const token = request.nextUrl.searchParams.get('token');
    const db = await openDb();

    if (token) {
      const share = await db.get(
        `SELECT id, user_email, user_name, latitude, longitude, accuracy, share_token, is_active, shared_at
         FROM shared_locations WHERE share_token = ? AND is_active = 1`,
        token
      );
      if (!share) {
        return NextResponse.json({ success: false, error: 'Share link not found or expired' }, { status: 404 });
      }
      return NextResponse.json({ success: true, share });
    }

    if (!email) {
      return NextResponse.json({ success: false, error: 'Email or token is required' }, { status: 400 });
    }

    const share = await db.get(
      `SELECT id, user_email, user_name, latitude, longitude, accuracy, share_token, is_active, shared_at
       FROM shared_locations WHERE user_email = ? AND is_active = 1 ORDER BY shared_at DESC LIMIT 1`,
      email
    );

    return NextResponse.json({ success: true, share: share || null });
  } catch (error) {
    console.error('GET /api/locations/share error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch shared location' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_email, user_name, latitude, longitude, accuracy } = body;

    if (!user_email || latitude == null || longitude == null) {
      return NextResponse.json({ success: false, error: 'Email, latitude, and longitude are required' }, { status: 400 });
    }

    const db = await openDb();
    const shareToken = crypto.randomBytes(12).toString('hex');

    await db.run('UPDATE shared_locations SET is_active = 0 WHERE user_email = ?', user_email);
    await db.run(
      `INSERT INTO shared_locations (user_email, user_name, latitude, longitude, accuracy, share_token, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      user_email, user_name || 'Tourist', latitude, longitude, accuracy ?? null, shareToken
    );

    const share = await db.get(
      `SELECT id, user_email, user_name, latitude, longitude, accuracy, share_token, is_active, shared_at
       FROM shared_locations WHERE share_token = ?`,
      shareToken
    );

    return NextResponse.json({ success: true, share });
  } catch (error) {
    console.error('POST /api/locations/share error:', error);
    return NextResponse.json({ success: false, error: 'Failed to share location' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams.get('email');
    if (!email) {
      return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 });
    }

    const db = await openDb();
    await db.run('UPDATE shared_locations SET is_active = 0 WHERE user_email = ?', email);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/locations/share error:', error);
    return NextResponse.json({ success: false, error: 'Failed to stop sharing' }, { status: 500 });
  }
}
