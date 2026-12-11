import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { openDb } from '@/lib/db';
import { enforceRBAC } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const { auth, isAuthorized, errorResponse } = await enforceRBAC(
      request,
      'QR_VERIFY_SCAN',
      'QR_VERIFICATION'
    );
    if (!isAuthorized && errorResponse) return errorResponse;

    const body = await request.json();
    const { token, userId, email, documentId } = body;

    const db = await openDb();
    let queryUser = email || userId;
    let targetDocId = documentId;

    // Parse token if passed
    if (token) {
      try {
        if (token.startsWith('TG-VERIFY:')) {
          const parts = token.split(':');
          queryUser = parts[1] || queryUser;
          targetDocId = parts[2] || targetDocId;
        } else if (token.startsWith('{') || token.startsWith('%7B')) {
          const parsed = JSON.parse(decodeURIComponent(token));
          queryUser = parsed.email || parsed.userId || queryUser;
          targetDocId = parsed.documentId || targetDocId;
        }
      } catch (e) {
        console.warn('QR token parse warning:', e);
      }
    }

    if (!queryUser && !targetDocId) {
      return NextResponse.json(
        { success: false, error: 'QR Token, Email, or User ID is required' },
        { status: 400 }
      );
    }

    // Fetch Tourist User Profile
    const user = await db.get(
      'SELECT id, name, email, role, dob, address, sex, aadhar_number FROM users WHERE email = ? OR supabase_id = ? OR id = ?',
      [queryUser, queryUser, queryUser]
    );

    // Fetch Approved / Verified Document
    let doc;
    if (targetDocId) {
      doc = await db.get('SELECT * FROM documents WHERE id = ?', [targetDocId]);
    } else {
      doc = await db.get(
        `SELECT * FROM documents 
         WHERE (user_email = ? OR user_id = ?) 
         ORDER BY (CASE WHEN status = 'Approved' THEN 1 ELSE 2 END), uploaded_at DESC LIMIT 1`,
        [queryUser, queryUser]
      );
    }

    if (!doc && !user) {
      await logAuditEvent({
        userId: auth.userId,
        userRole: auth.role,
        action: 'QR_VERIFY_FAILED',
        resource: 'QR_VERIFICATION',
        details: { target: queryUser, reason: 'Identity record not found' },
        ipAddress: auth.ipAddress,
        status: 'FAILED',
      });

      return NextResponse.json(
        {
          success: false,
          isValid: false,
          error: 'Identity or document record not found for this QR payload',
        },
        { status: 444 }
      );
    }

    // Hash integrity verification check
    const rawContent = doc?.storage_path || doc?.file_name || '';
    const computedHash = crypto.createHash('sha256').update(rawContent).digest('hex');
    const hashVerified = doc?.document_hash ? computedHash === doc.document_hash : true;

    const isValid = doc?.status === 'Approved' && hashVerified;
    const verificationStatus = !hashVerified
      ? 'TAMPERED_HASH'
      : doc?.status === 'Approved'
      ? 'VERIFIED'
      : doc?.status === 'Rejected'
      ? 'REJECTED'
      : 'PENDING';

    const securityStamp = crypto
      .createHash('sha256')
      .update(`${queryUser}-${doc?.id || 0}-${doc?.document_hash || ''}-${Date.now()}`)
      .digest('hex');

    // Audit Log
    await logAuditEvent({
      userId: auth.userId,
      userRole: auth.role,
      action: 'QR_CODE_SCAN_VERIFICATION',
      resource: 'QR_VERIFICATION',
      resourceId: doc?.id || null,
      details: {
        scannedUser: queryUser,
        verificationStatus,
        hashVerified,
        score: doc?.verification_score || 0,
      },
      ipAddress: auth.ipAddress,
      status: isValid ? 'SUCCESS' : 'FAILED',
    });

    return NextResponse.json({
      success: true,
      isValid,
      verificationStatus,
      scannedAt: new Date().toISOString(),
      verifiedByOfficer: {
        id: auth.userId,
        role: auth.role,
      },
      tourist: {
        id: user?.id || doc?.user_id,
        name: user?.name || doc?.user_name || 'Tourist',
        email: user?.email || doc?.user_email,
        aadharNumber: user?.aadhar_number || '**** **** ****',
        dob: user?.dob || '-',
        sex: user?.sex || '-',
        address: user?.address || '-',
      },
      document: doc
        ? {
            id: doc.id,
            type: doc.document_type,
            fileName: doc.file_name,
            status: doc.status,
            verificationScore: doc.verification_score,
            hashVerified,
            documentHash: doc.document_hash,
            verifiedAt: doc.verified_at,
            verifiedBy: doc.verified_by,
          }
        : null,
      securityStamp,
    });
  } catch (error: any) {
    console.error('API /api/qr/verify POST error:', error);
    return NextResponse.json({ success: false, error: 'Unable to verify QR code' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token') || searchParams.get('email') || searchParams.get('userId');
  
  const mockPost = new NextRequest(request.url, {
    method: 'POST',
    headers: request.headers,
    body: JSON.stringify({ token }),
  });

  return POST(mockPost);
}
