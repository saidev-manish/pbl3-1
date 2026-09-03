import { NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export async function GET() {
  try {
    const db = await openDb();
    
    const totalDocs = await db.get('SELECT COUNT(*) as count FROM documents');
    const pendingDocs = await db.get("SELECT COUNT(*) as count FROM documents WHERE status = 'Pending'");
    const approvedDocs = await db.get("SELECT COUNT(*) as count FROM documents WHERE status = 'Approved'");
    const rejectedDocs = await db.get("SELECT COUNT(*) as count FROM documents WHERE status = 'Rejected'");
    const totalUsers = await db.get('SELECT COUNT(DISTINCT user_email) as count FROM documents');

    return NextResponse.json({
      success: true,
      stats: {
        totalDocuments: totalDocs?.count || 0,
        pending: pendingDocs?.count || 0,
        approved: approvedDocs?.count || 0,
        rejected: rejectedDocs?.count || 0,
        uniqueUsers: totalUsers?.count || 0
      }
    });
  } catch (error: any) {
    console.error('Admin API /api/stats GET error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
