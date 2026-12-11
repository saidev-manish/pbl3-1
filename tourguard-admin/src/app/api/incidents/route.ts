import { NextRequest, NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = await openDb();
    const incidents = await db.all('SELECT * FROM incidents ORDER BY created_at DESC');
    return NextResponse.json({ success: true, incidents });
  } catch (error) {
    console.error('GET /api/incidents error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch incidents' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { id, status, assigned_to } = await request.json();
    if (!id || (!status && !assigned_to)) {
      return NextResponse.json({ success: false, error: 'Incident update is incomplete' }, { status: 400 });
    }

    const db = await openDb();
    await db.run(
      `UPDATE incidents SET
        status = COALESCE(?, status),
        assigned_to = COALESCE(?, assigned_to),
        resolved_at = CASE WHEN ? = 'Resolved' THEN CURRENT_TIMESTAMP ELSE resolved_at END
       WHERE id = ?`,
      status || null,
      assigned_to || null,
      status || null,
      id
    );
    const incident = await db.get('SELECT * FROM incidents WHERE id = ?', id);
    return NextResponse.json({ success: true, incident });
  } catch (error) {
    console.error('PATCH /api/incidents error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update incident' }, { status: 500 });
  }
}