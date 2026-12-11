import { NextRequest, NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

function createIncidentCode() {
  return `TG-INC-${Date.now().toString().slice(-8)}`;
}

export async function GET(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams.get('email');
    const db = await openDb();
    const incidents = email
      ? await db.all('SELECT * FROM incidents WHERE user_email = ? ORDER BY created_at DESC', email)
      : await db.all('SELECT * FROM incidents ORDER BY created_at DESC');

    return NextResponse.json({ success: true, incidents });
  } catch (error) {
    console.error('GET /api/incidents error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch incidents' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_email, user_name, type, severity = 'Medium', description, latitude, longitude } = body;

    if (!user_email || !type) {
      return NextResponse.json({ success: false, error: 'Email and incident type are required' }, { status: 400 });
    }

    const db = await openDb();
    const incidentCode = createIncidentCode();
    const result = await db.run(
      `INSERT INTO incidents
       (incident_code, user_email, user_name, type, severity, description, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      incidentCode,
      user_email,
      user_name || null,
      type,
      severity,
      description || null,
      latitude ?? null,
      longitude ?? null
    );

    const incident = await db.get('SELECT * FROM incidents WHERE id = ?', result.lastID);
    return NextResponse.json({ success: true, incident }, { status: 201 });
  } catch (error) {
    console.error('POST /api/incidents error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create incident report' }, { status: 500 });
  }
}