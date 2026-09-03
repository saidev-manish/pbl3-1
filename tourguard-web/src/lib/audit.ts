import { openDb } from './db';

export interface AuditLogParams {
  userId?: string | null;
  userRole?: string | null;
  action: string;
  resource: string;
  resourceId?: string | number | null;
  details?: string | object | null;
  ipAddress?: string | null;
  status?: 'SUCCESS' | 'DENIED' | 'FAILED';
}

export async function logAuditEvent(params: AuditLogParams): Promise<void> {
  try {
    const db = await openDb();
    const formattedDetails = typeof params.details === 'object' && params.details !== null
      ? JSON.stringify(params.details)
      : params.details || null;

    await db.run(
      `INSERT INTO audit_logs (user_id, user_role, action, resource, resource_id, details, ip_address, status, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [
        params.userId || 'SYSTEM',
        params.userRole || 'SYSTEM',
        params.action,
        params.resource,
        params.resourceId !== undefined && params.resourceId !== null ? String(params.resourceId) : null,
        formattedDetails,
        params.ipAddress || '127.0.0.1',
        params.status || 'SUCCESS'
      ]
    );
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}
