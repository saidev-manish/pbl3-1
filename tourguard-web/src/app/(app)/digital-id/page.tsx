'use client';
import { QrCode, ShieldCheck, Share2, Upload, FileText, CheckCircle2, Clock, XCircle, Trash2, Eye, Download, Shield, Lock } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function DigitalIdPage() {
  const [user, setUser] = useState<any>(null);
  const [kycStatus, setKycStatus] = useState('Pending');
  const [uploading, setUploading] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState('Passport');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = async (email?: string) => {
    try {
      const userEmail = email || user?.email;
      if (!userEmail) return;

      const res = await fetch(`/api/documents?email=${encodeURIComponent(userEmail)}`, {
        headers: {
          'x-user-role': 'TOURIST',
          'x-user-id': userEmail,
          'x-user-email': userEmail,
        },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.documents)) {
        setDocuments(data.documents);
        const hasVerified = data.documents.some((d: any) => d.status === 'Approved');
        if (hasVerified) {
          setKycStatus('Verified via Document Pipeline');
        }
      }
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const u = { id: session.user.id, email: session.user.email, name: session.user.user_metadata?.name || 'User' };
        setUser(u);
        fetchDocuments(u.email);
      } else {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          try {
            const u = JSON.parse(storedUser);
            setUser(u);
            fetchDocuments(u.email);
          } catch (e) {
            console.error(e);
          }
        }
      }
    });
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      if (!docTitle) {
        setDocTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      alert('Please select a file to upload.');
      return;
    }

    setUploading(true);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        const userEmail = user?.email || 'tourist@example.com';

        const res = await fetch('/api/documents', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-role': 'TOURIST',
            'x-user-id': userEmail,
            'x-user-email': userEmail,
          },
          body: JSON.stringify({
            userId: user?.id || userEmail,
            userName: user?.name || 'Tourist',
            userEmail: userEmail,
            title: docTitle || selectedFile.name,
            documentType: docType,
            fileName: selectedFile.name,
            fileSize: selectedFile.size,
            fileType: selectedFile.type,
            fileData: base64Data,
            storagePath: base64Data
          })
        });

        const data = await res.json();
        if (data.success) {
          alert('Document uploaded and hashed with SHA-256 successfully!');
          setSelectedFile(null);
          setDocTitle('');
          if (fileInputRef.current) fileInputRef.current.value = '';
          fetchDocuments(userEmail);
        } else {
          alert(data.error || 'Upload failed');
        }
        setUploading(false);
      };
      reader.readAsDataURL(selectedFile);
    } catch (err: any) {
      console.error('Document upload error:', err);
      alert('An error occurred during upload.');
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      const res = await fetch(`/api/documents?id=${id}`, {
        method: 'DELETE',
        headers: {
          'x-user-role': 'TOURIST',
          'x-user-id': user?.email || 'user',
          'x-user-email': user?.email || 'user',
        },
      });
      const data = await res.json();
      if (data.success) {
        fetchDocuments(user?.email);
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const formatBytes = (bytes: number) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const activeDoc = documents.find((d) => d.status === 'Approved') || documents[0];
  const qrPayload = activeDoc
    ? `TG-VERIFY:${user?.email || 'user'}:${activeDoc.id}`
    : `TG-VERIFY:${user?.email || 'user'}:0`;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', paddingBottom: '4rem' }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '2rem', color: 'var(--primary)' }}>Digital ID</h1>
      
      {/* Digital ID Card */}
      <div className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '2rem' }}>
          <div style={{ fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.1em', fontSize: '1.25rem' }}>
            TOURGUARD
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: kycStatus.includes('Verified') ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', padding: '0.25rem 0.75rem', borderRadius: '1rem', color: kycStatus.includes('Verified') ? 'var(--success)' : 'var(--warning)', fontWeight: 'bold', fontSize: '0.875rem' }}>
            {kycStatus.includes('Verified') ? <ShieldCheck size={16} /> : <FileText size={16} />} 
            {kycStatus.includes('Verified') ? 'VERIFIED' : 'KYC PENDING'}
          </div>
        </div>

        <div style={{ width: '100%', display: 'grid', gap: '1.5rem', marginBottom: '2rem' }}>
          <div>
            <div className="info-label">Tourist Name</div>
            <div className="info-value">{user?.name || 'Tourist'}</div>
          </div>
          <div>
            <div className="info-label">Email & ID Number</div>
            <div className="info-value">{user?.email || 'TOUR-IND-2026-8X92K'}</div>
          </div>
          <div>
            <div className="info-label">Verification Payload Token</div>
            <div className="info-value" style={{ fontSize: '0.8rem', fontFamily: 'monospace', color: 'var(--primary)' }}>
              {qrPayload}
            </div>
          </div>
        </div>

        <div style={{ background: 'var(--background)', padding: '2rem', borderRadius: '1rem', textAlign: 'center', width: '100%' }}>
          <QrCode size={160} color="var(--primary)" style={{ margin: '0 auto', opacity: kycStatus.includes('Verified') ? 1 : 0.4 }} />
          <div style={{ color: 'var(--text-light)', marginTop: '1rem', fontSize: '0.875rem' }}>
            {kycStatus.includes('Verified') ? 'Official Officers Scan via /api/qr/verify' : 'Upload document to trigger Verification Pipeline'}
          </div>
        </div>
      </div>

      {/* DigiLocker / Document Upload Section */}
      <div className="card" style={{ border: '2px dashed #0066ff', background: '#f0f7ff', textAlign: 'center', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ color: '#0066ff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <FileText size={20} /> Secure Identity Document Upload
        </h3>
        <p style={{ fontSize: '0.875rem', color: '#555', marginBottom: '1.25rem' }}>
          Upload your Passport, Aadhaar, or Travel Visa. Documents are encrypted with SHA-256 hashes and protected with RBAC.
        </p>

        <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px', margin: '0 auto' }}>
          <input 
            type="text" 
            placeholder="Document Title (e.g. Passport Copy)" 
            value={docTitle} 
            onChange={(e) => setDocTitle(e.target.value)} 
            style={{ padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '0.875rem' }}
            required
          />

          <select 
            value={docType} 
            onChange={(e) => setDocType(e.target.value)}
            style={{ padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '0.875rem' }}
          >
            <option value="Passport">Passport</option>
            <option value="Aadhaar Card">Aadhaar / National ID</option>
            <option value="Travel Permit">Tourist Visa / Travel Permit</option>
            <option value="Driving License">Driving License</option>
            <option value="Medical Info">Medical Info</option>
            <option value="Other">Other Document</option>
          </select>

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept="image/*,application/pdf"
            style={{ fontSize: '0.875rem' }}
            required
          />

          <button 
            type="submit"
            disabled={uploading}
            style={{ background: '#0066ff', color: 'white', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {uploading ? 'Hashing & Uploading...' : <><ShieldCheck size={18} /> Upload & Compute SHA-256 Hash</>}
          </button>
        </form>
      </div>

      {/* Uploaded Documents List Section */}
      {documents.length > 0 && (
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--primary)' }}>
            My Secure Identity Documents ({documents.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {documents.map((doc) => (
              <div key={doc.id} style={{ border: '1px solid var(--border)', borderRadius: '0.5rem', padding: '1rem', background: '#fafafa', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text)' }}>{doc.document_type || doc.title}</span>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: 700, 
                    padding: '0.2rem 0.5rem', 
                    borderRadius: '1rem',
                    background: doc.status === 'Approved' ? 'rgba(16,185,129,0.1)' : doc.status === 'Rejected' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                    color: doc.status === 'Approved' ? 'var(--success)' : doc.status === 'Rejected' ? 'var(--danger)' : 'var(--warning)'
                  }}>
                    {doc.status.toUpperCase()}
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                  File: {doc.file_name} ({formatBytes(doc.file_size)}) • Stage: {doc.verification_pipeline_stage || 'Submitted'}
                </div>
                {doc.document_hash && (
                  <div style={{ fontSize: '0.75rem', color: '#6b7280', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    SHA-256 Hash: {doc.document_hash.substring(0, 16)}... {doc.hash_verified === 1 ? '✓ Integrity Verified' : ''}
                  </div>
                )}
                {doc.verification_score > 0 && (
                  <div style={{ fontSize: '0.8rem', color: '#047857', fontWeight: 600 }}>
                    Pipeline Verification Score: {doc.verification_score}% {doc.verified_by ? `(Verified by ${doc.verified_by})` : ''}
                  </div>
                )}
                {doc.admin_notes && (
                  <div style={{ fontSize: '0.85rem', color: '#1e40af', background: '#dbeafe', padding: '0.4rem 0.6rem', borderRadius: '4px' }}>
                    <strong>Officer Note:</strong> {doc.admin_notes}
                  </div>
                )}
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <button 
                    onClick={() => setPreviewDoc(doc)}
                    style={{ background: '#e5e7eb', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Eye size={14} /> View
                  </button>
                  <a 
                    href={`/api/documents/secure-access?id=${doc.id}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ background: '#e5e7eb', color: '#1f2937', textDecoration: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Lock size={12} /> Secure Access
                  </a>
                  <button 
                    onClick={() => handleDelete(doc.id)}
                    style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: 'auto' }}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {kycStatus.includes('Verified') && (
        <button style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '1rem 2rem', borderRadius: '2rem', width: '100%', marginTop: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1.125rem', fontWeight: 'bold', cursor: 'pointer', boxShadow: 'var(--shadow-md)' }}>
          <Share2 size={20} />
          SHARE DIGITAL VERIFIED ID
        </button>
      )}

      {/* Preview Modal */}
      {previewDoc && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setPreviewDoc(null)}>
          <div style={{ background: 'white', padding: '1.5rem', borderRadius: '1rem', maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>{previewDoc.document_type || previewDoc.title}</h3>
              <button onClick={() => setPreviewDoc(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
            </div>
            {(previewDoc.storage_path || previewDoc.file_data)?.startsWith('data:image/') ? (
              <img src={previewDoc.storage_path || previewDoc.file_data} alt={previewDoc.file_name} style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }} />
            ) : (
              <iframe src={previewDoc.storage_path || previewDoc.file_data} style={{ width: '100%', height: '400px', border: 'none' }} title={previewDoc.file_name} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
