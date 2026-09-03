import { NextRequest, NextResponse } from 'next/server';
import { logAuditEvent } from './audit';

export type AppRole = 'TOURIST' | 'VERIFICATION_OFFICER' | 'AUTHORITY_OFFICER' | 'SUPER_ADMIN';

export type Permission =
  | 'DOCUMENT_UPLOAD'
  | 'DOCUMENT_VIEW_OWN'
  | 'DOCUMENT_VIEW_ALL'
  | 'DOCUMENT_VERIFY_PIPELINE'
  | 'DOCUMENT_SECURE_DOWNLOAD'
  | 'QR_VERIFY_SCAN'
  | 'AUDIT_LOG_READ'
  | 'USER_MANAGE';

const ROLE_PERMISSIONS: Record<AppRole, Permission[]> = {
  TOURIST: [
    'DOCUMENT_UPLOAD',
    'DOCUMENT_VIEW_OWN',
    'DOCUMENT_SECURE_DOWNLOAD',
  ],
  VERIFICATION_OFFICER: [
    'DOCUMENT_UPLOAD',
    'DOCUMENT_VIEW_OWN',
    'DOCUMENT_VIEW_ALL',
    'DOCUMENT_VERIFY_PIPELINE',
    'DOCUMENT_SECURE_DOWNLOAD',
    'QR_VERIFY_SCAN',
    'AUDIT_LOG_READ',
  ],
  AUTHORITY_OFFICER: [
    'DOCUMENT_UPLOAD',
    'DOCUMENT_VIEW_OWN',
    'DOCUMENT_VIEW_ALL',
    'DOCUMENT_VERIFY_PIPELINE',
    'DOCUMENT_SECURE_DOWNLOAD',
    'QR_VERIFY_SCAN',
    'AUDIT_LOG_READ',
  ],
  SUPER_ADMIN: [
    'DOCUMENT_UPLOAD',
    'DOCUMENT_VIEW_OWN',
    'DOCUMENT_VIEW_ALL',
    'DOCUMENT_VERIFY_PIPELINE',
    'DOCUMENT_SECURE_DOWNLOAD',
    'QR_VERIFY_SCAN',
    'AUDIT_LOG_READ',
    'USER_MANAGE',
  ],
};

export interface AuthContext {
  userId: string;
  userEmail: string;
  role: AppRole;
  ipAddress: string;
}

export function extractAuthContext(request: Request | NextRequest): AuthContext {
  const headers = request.headers;

  // Extract from custom headers, authorization token, or search params fallback
  const roleHeader = headers.get('x-user-role') || headers.get('role');
  const userId = headers.get('x-user-id') || headers.get('x-user-email') || 'anonymous_user';
  const userEmail = headers.get('x-user-email') || (userId.includes('@') ? userId : 'user@tourguard.org');
  
  let role: AppRole = 'TOURIST';
  if (roleHeader && Object.keys(ROLE_PERMISSIONS).includes(roleHeader.toUpperCase())) {
    role = roleHeader.toUpperCase() as AppRole;
  } else {
    // Check URL query parameters fallback for legacy admin client requests
    const url = new URL(request.url);
    const queryRole = url.searchParams.get('role');
    if (queryRole && Object.keys(ROLE_PERMISSIONS).includes(queryRole.toUpperCase())) {
      role = queryRole.toUpperCase() as AppRole;
    }
  }

  const ipAddress = headers.get('x-forwarded-for') || headers.get('x-real-ip') || '127.0.0.1';

  return {
    userId,
    userEmail,
    role,
    ipAddress,
  };
}

export function hasPermission(role: AppRole, permission: Permission): boolean {
  const permissions = ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.TOURIST;
  return permissions.includes(permission);
}

export async function enforceRBAC(
  request: Request | NextRequest,
  requiredPermission: Permission,
  resourceName: string = 'API'
): Promise<{ auth: AuthContext; isAuthorized: boolean; errorResponse?: NextResponse }> {
  const auth = extractAuthContext(request);
  const authorized = hasPermission(auth.role, requiredPermission);

  if (!authorized) {
    await logAuditEvent({
      userId: auth.userId,
      userRole: auth.role,
      action: `RBAC_DENIED_${requiredPermission}`,
      resource: resourceName,
      details: { requiredPermission, userRole: auth.role },
      ipAddress: auth.ipAddress,
      status: 'DENIED',
    });

    return {
      auth,
      isAuthorized: false,
      errorResponse: NextResponse.json(
        {
          success: false,
          error: `Forbidden: Role '${auth.role}' does not have '${requiredPermission}' access privilege.`,
        },
        { status: 403 }
      ),
    };
  }

  return { auth, isAuthorized: true };
}
