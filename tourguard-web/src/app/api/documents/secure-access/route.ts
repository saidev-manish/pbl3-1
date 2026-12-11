import { NextRequest, NextResponse } from 'next/server';
import { openDb } from '@/lib/db';
import { enforceRBAC } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    const { auth, isAuthorized, errorResponse } = await enforceRBAC(
      request,
      'DOCUMENT_SECURE_DOWNLOAD',
      'SECURE_DOCUMENT_STORAGE'
    );
    if (!isAuthorized && errorResponse) return errorResponse;

    const { searchParams } = new URL(request.url);
    const documentId = searchParams.get('id');

    if (!documentId) {
      return NextResponse.json(
        { success: false, error: 'Document ID parameter is required' },
        { status: 400 }
      );
    }

    const db = await openDb();
    const doc = await db.get('SELECT * FROM documents WHERE id = ?', [documentId]);

    if (!doc) {
      return NextResponse.json(
        { success: false, error: 'Document not found' },
        { status: 404 }
      );
    }

    // Access Control check: Tourists can ONLY view their OWN documents
    if (auth.role === 'TOURIST') {
      const isOwner =
        doc.user_email === auth.userEmail ||
        doc.user_id === auth.userId ||
        doc.user_email === auth.userId;

      if (!isOwner) {
        await logAuditEvent({
          userId: auth.userId,
          userRole: auth.role,
          action: 'DOCUMENT_ACCESS_DENIED_UNAUTHORIZED_OWNER',
          resource: 'SECURE_DOCUMENT_STORAGE',
          resourceId: documentId,
          details: { owner: doc.user_email, requester: auth.userEmail },
          ipAddress: auth.ipAddress,
          status: 'DENIED',
        });

        return NextResponse.json(
          {
            success: false,
            error: 'Forbidden: You do not have permission to access another user identity document.',
          },
          { status: 403 }
        );
      }
    }

    // Audit Log Access
    await logAuditEvent({
      userId: auth.userId,
      userRole: auth.role,
      action: 'DOCUMENT_SECURE_ACCESS_GRANTED',
      resource: 'SECURE_DOCUMENT_STORAGE',
      resourceId: documentId,
      details: { docType: doc.document_type, owner: doc.user_email },
      ipAddress: auth.ipAddress,
      status: 'SUCCESS',
    });

    return NextResponse.json({
      success: true,
      document: {
        id: doc.id,
        userId: doc.user_id,
        userName: doc.user_name,
        userEmail: doc.user_email,
        documentType: doc.document_type,
        fileName: doc.file_name,
        fileSize: doc.file_size,
        mimeType: doc.mime_type,
        status: doc.status,
        verificationScore: doc.verification_score,
        documentHash: doc.document_hash,
        storageAccessKey: doc.storage_access_key,
        uploadedAt: doc.uploaded_at,
        fileData: doc.storage_path,
      },
    });
  } catch (error: any) {
    console.error('API /api/documents/secure-access GET error:', error);
    return NextResponse.json({ success: false, error: 'Unable to retrieve document' }, { status: 500 });
  }
}
