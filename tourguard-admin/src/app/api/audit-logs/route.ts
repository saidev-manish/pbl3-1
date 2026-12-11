import { NextRequest, NextResponse } from 'next/server';
import { openDb } from '@/lib/db';
import { enforceRBAC } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    const { isAuthorized, errorResponse } = await enforceRBAC(
      request,
      'AUDIT_LOG_READ',
      'AUDIT_LOGS'
    );
    if (!isAuthorized && errorResponse) return errorResponse;

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const action = searchParams.get('action');
    const status = searchParams.get('status');

    const db = await openDb();

    let query = 'SELECT * FROM audit_logs';
    const params: any[] = [];
    const conditions: string[] = [];

    if (action && action !== 'All') {
      conditions.push('action LIKE ?');
      params.push(`%${action}%`);
    }

    if (status && status !== 'All') {
      conditions.push('status = ?');
      params.push(status);
    }

    if (search) {
      conditions.push('(user_id LIKE ? OR user_role LIKE ? OR action LIKE ? OR resource LIKE ? OR details LIKE ?)');
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY timestamp DESC LIMIT 100';

    const logs = await db.all(query, params);

    return NextResponse.json({
      success: true,
      logs,
      count: logs.length,
    });
  } catch (error: any) {
    console.error('Admin API /api/audit-logs GET error:', error);
    return NextResponse.json({ success: false, error: 'Unable to retrieve audit logs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, userRole, action, resource, resourceId, details, ipAddress, status } = body;

    if (!action || !resource) {
      return NextResponse.json(
        { success: false, error: 'action and resource fields are required' },
        { status: 400 }
      );
    }

    await logAuditEvent({
      userId,
      userRole,
      action,
      resource,
      resourceId,
      details,
      ipAddress: ipAddress || request.headers.get('x-forwarded-for') || '127.0.0.1',
      status: status || 'SUCCESS',
    });

    return NextResponse.json({ success: true, message: 'Audit event logged successfully' });
  } catch (error: any) {
    console.error('Admin API /api/audit-logs POST error:', error);
    return NextResponse.json({ success: false, error: 'Unable to record audit event' }, { status: 500 });
  }
}
