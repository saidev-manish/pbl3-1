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
    const activeUsers = await db.get("SELECT COUNT(*) as count FROM users WHERE is_online = 1");
    const criticalIncidents = await db.get("SELECT COUNT(*) as count FROM incidents WHERE severity = 'Critical' AND status != 'Resolved'");
    const openIncidents = await db.get("SELECT COUNT(*) as count FROM incidents WHERE status != 'Resolved'");
    const recentAuditEvents = await db.get("SELECT COUNT(*) as count FROM audit_logs WHERE timestamp >= datetime('now', '-24 hours')");

    return NextResponse.json({
      success: true,
      stats: {
        totalDocuments: totalDocs?.count || 0,
        pending: pendingDocs?.count || 0,
        approved: approvedDocs?.count || 0,
        rejected: rejectedDocs?.count || 0,
        uniqueUsers: totalUsers?.count || 0,
        activeUsers: activeUsers?.count || 0,
        criticalIncidents: criticalIncidents?.count || 0,
        openIncidents: openIncidents?.count || 0,
        recentAuditEvents: recentAuditEvents?.count || 0
      }
    });
  } catch (error: any) {
    console.error('Admin API /api/stats GET error:', error);
    return NextResponse.json({ success: false, error: 'Unable to retrieve statistics' }, { status: 500 });
  }
}
