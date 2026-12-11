import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { openDb } from '@/lib/db';
import { enforceRBAC } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    const { auth } = await enforceRBAC(request, 'DOCUMENT_VIEW_OWN', 'DOCUMENTS');

    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email') || auth.userEmail;
    const userId = searchParams.get('userId') || auth.userId;
    
    const db = await openDb();
    
    let documents;
    if (auth.role === 'TOURIST') {
      // Restricted to tourist's own documents
      documents = await db.all(
        'SELECT * FROM documents WHERE user_id = ? OR user_email = ? ORDER BY uploaded_at DESC',
        [userId, email]
      );
    } else {
      // Officers/Admins can query all or filter
      if (searchParams.has('userId')) {
        documents = await db.all('SELECT * FROM documents WHERE user_id = ? ORDER BY uploaded_at DESC', [userId]);
      } else if (searchParams.has('email')) {
        documents = await db.all('SELECT * FROM documents WHERE user_email = ? OR user_id = ? ORDER BY uploaded_at DESC', [email, email]);
      } else {
        documents = await db.all('SELECT * FROM documents ORDER BY uploaded_at DESC');
      }
    }

    return NextResponse.json({ success: true, documents });
  } catch (error: any) {
    console.error('API /api/documents GET error:', error);
    return NextResponse.json({ success: false, error: 'Unable to retrieve documents' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { auth, isAuthorized, errorResponse } = await enforceRBAC(request, 'DOCUMENT_UPLOAD', 'DOCUMENTS');
    if (!isAuthorized && errorResponse) return errorResponse;

    const body = await request.json();
    const { userId, userName, userEmail, title, documentType, fileName, fileSize, fileType, fileData, storagePath } = body;

    if (!documentType && !title) {
      return NextResponse.json({ success: false, error: 'Missing required document fields' }, { status: 400 });
    }

    const docType = documentType || title || 'Passport';
    const fName = fileName || `${docType.toLowerCase()}_file.png`;
    const fSize = fileSize || (fileData ? fileData.length : 0);
    const mType = fileType || 'image/png';
    const sPath = storagePath || fileData || '';
    const uId = userId || auth.userId || userEmail || 'user_anon_1';
    const uEmail = userEmail || auth.userEmail || uId;
    const uName = userName || auth.userId || 'Anonymous Tourist';
    
    // Compute SHA-256 document checksum hash for anti-tamper security
    const documentHash = crypto.createHash('sha256').update(sPath || fName).digest('hex');
    const storageAccessKey = crypto.randomBytes(16).toString('hex');

    const db = await openDb();
    const result = await db.run(
      `INSERT INTO documents (
        user_id, user_name, user_email, document_type, file_name, storage_path, mime_type, file_size, document_hash, status, verification_score, verification_pipeline_stage, hash_verified, storage_access_key, uploaded_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 0.0, 'Submitted', 1, ?, CURRENT_TIMESTAMP)`,
      [
        uId,
        uName,
        uEmail,
        docType,
        fName,
        sPath,
        mType,
        fSize,
        documentHash,
        storageAccessKey
      ]
    );

    const newDoc = await db.get('SELECT * FROM documents WHERE id = ?', [result.lastID]);

    // Audit Logging
    await logAuditEvent({
      userId: uId,
      userRole: auth.role,
      action: 'DOCUMENT_UPLOAD',
      resource: 'DOCUMENTS',
      resourceId: result.lastID,
      details: { docType, fileName: fName, documentHash: documentHash.substring(0, 16) + '...' },
      ipAddress: auth.ipAddress,
      status: 'SUCCESS'
    });

    return NextResponse.json({ success: true, document: newDoc, message: 'Document uploaded and hashed successfully' });
  } catch (error: any) {
    console.error('API /api/documents POST error:', error);
    return NextResponse.json({ success: false, error: 'Unable to upload document' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { auth, isAuthorized, errorResponse } = await enforceRBAC(request, 'DOCUMENT_VIEW_OWN', 'DOCUMENTS');
    if (!isAuthorized && errorResponse) return errorResponse;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Document ID is required' }, { status: 400 });
    }

    const db = await openDb();
    const doc = await db.get('SELECT * FROM documents WHERE id = ?', [id]);

    if (!doc) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    if (auth.role === 'TOURIST' && doc.user_email !== auth.userEmail && doc.user_id !== auth.userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized to delete this document' }, { status: 403 });
    }

    await db.run('DELETE FROM documents WHERE id = ?', [id]);

    await logAuditEvent({
      userId: auth.userId,
      userRole: auth.role,
      action: 'DOCUMENT_DELETE',
      resource: 'DOCUMENTS',
      resourceId: id,
      details: { fileName: doc.file_name, docType: doc.document_type },
      ipAddress: auth.ipAddress,
      status: 'SUCCESS'
    });

    return NextResponse.json({ success: true, message: 'Document deleted successfully' });
  } catch (error: any) {
    console.error('API /api/documents DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Unable to delete document' }, { status: 500 });
  }
}
