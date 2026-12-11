import { NextRequest, NextResponse } from 'next/server';
import { enforceRBAC } from '@/lib/rbac';
import { runDocumentVerificationPipeline } from '@/lib/verificationPipeline';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const { auth, isAuthorized, errorResponse } = await enforceRBAC(
      request,
      'DOCUMENT_VERIFY_PIPELINE',
      'DOCUMENT_PIPELINE'
    );
    if (!isAuthorized && errorResponse) return errorResponse;

    const body = await request.json();
    const { documentId } = body;

    if (!documentId) {
      return NextResponse.json(
        { success: false, error: 'documentId parameter is required' },
        { status: 400 }
      );
    }

    const result = await runDocumentVerificationPipeline(
      Number(documentId),
      auth.userId,
      auth.role
    );

    return NextResponse.json({
      success: true,
      message: `Verification pipeline complete for document #${documentId}`,
      pipeline: result,
    });
  } catch (error: any) {
    console.error('Admin API /api/documents/pipeline POST error:', error);
    await logAuditEvent({
      userId: 'UNKNOWN',
      userRole: 'UNKNOWN',
      action: 'PIPELINE_EXECUTION_ERROR',
      resource: 'DOCUMENT_PIPELINE',
      details: { error: 'Document verification failed' },
      status: 'FAILED',
    });
    return NextResponse.json(
      { success: false, error: 'Unable to run document verification' },
      { status: 500 }
    );
  }
}
