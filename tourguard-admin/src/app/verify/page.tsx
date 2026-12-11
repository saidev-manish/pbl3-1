'use client';

import { QrCode, Search, ShieldCheck, XCircle, FileText, CheckCircle, Eye, Download, Trash2, Play, AlertTriangle, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function VerifyID() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionError, setActionError] = useState('');
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);

  // QR Code Scanner State
  const [qrTokenInput, setQrTokenInput] = useState('');
  const [qrScanning, setQrScanning] = useState(false);
  const [qrResult, setQrResult] = useState<any | null>(null);

  // Pipeline modal state
  const [pipelineResult, setPipelineResult] = useState<any | null>(null);
  const [runningPipelineDocId, setRunningPipelineDocId] = useState<number | null>(null);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const statusQuery = statusFilter === 'All' ? '' : `?status=${encodeURIComponent(statusFilter)}`;
      const res = await fetch(`/api/documents${statusQuery}`, {
        headers: {
          'x-user-role': 'AUTHORITY_OFFICER',
          'x-user-id': 'OFFICER-GHY-001',
        },
      });
      const data = await res.json();
      if (data.success) {
        setDocuments(data.documents);
      }
    } catch (err) {
      console.error('Fetch documents error:', err);
      setActionError('Unable to load the document review queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [statusFilter]);

  // Execute QR Verification API
  const handleVerifyQRCode = async (tokenPayload?: string) => {
    const payload = tokenPayload || qrTokenInput || searchQuery;
    if (!payload) {
      alert('Please enter or scan a QR Token, User Email, or Tourist ID.');
      return;
    }

    try {
      setQrScanning(true);
      const res = await fetch('/api/qr/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'AUTHORITY_OFFICER',
          'x-user-id': 'POL-GHY-0042',
        },
        body: JSON.stringify({ token: payload }),
      });
      const data = await res.json();
      setQrResult(data);
      fetchDocuments();
    } catch (err) {
      console.error('QR verification error:', err);
      alert('Failed to execute QR verification endpoint');
    } finally {
      setQrScanning(false);
    }
  };

  // Execute Document Verification Pipeline API
  const handleRunPipeline = async (documentId: number) => {
    try {
      setRunningPipelineDocId(documentId);
      const res = await fetch('/api/documents/pipeline', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'VERIFICATION_OFFICER',
          'x-user-id': 'OFFICER-VERIFY-007',
        },
        body: JSON.stringify({ documentId }),
      });

      const data = await res.json();
      if (data.success) {
        setPipelineResult(data.pipeline);
        fetchDocuments();
      } else {
        setActionError(data.error || 'Failed to run verification pipeline');
      }
    } catch (err) {
      console.error('Pipeline error:', err);
      setActionError('Error executing document verification pipeline.');
    } finally {
      setRunningPipelineDocId(null);
    }
  };

  const handleUpdateStatus = async (id: number, status: 'Approved' | 'Rejected') => {
    const adminNotes = prompt(
      `Enter admin verification notes for ${status}:`,
      status === 'Approved' ? 'Verified by Officer via Verification Pipeline' : 'Document rejected due to non-compliance'
    );
    if (adminNotes === null) return;

    try {
      const res = await fetch('/api/documents', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'AUTHORITY_OFFICER',
          'x-user-id': 'AUTHORITY_OFFICER_1',
        },
        body: JSON.stringify({
          id,
          status,
          adminNotes,
          verifiedBy: 'Authority Officer',
          verificationScore: status === 'Approved' ? 98.5 : 0.0,
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchDocuments();
      } else {
        setActionError(data.error || `Unable to mark document ${status.toLowerCase()}.`);
      }
    } catch (err) {
      console.error('Update status error:', err);
      setActionError(`Unable to mark document ${status.toLowerCase()}.`);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this document from database?')) return;
    try {
      const res = await fetch(`/api/documents?id=${id}`, {
        method: 'DELETE',
        headers: {
          'x-user-role': 'SUPER_ADMIN',
          'x-user-id': 'SYS_ADMIN',
        },
      });
      const data = await res.json();
      if (data.success) {
        if (previewDoc?.id === id) setPreviewDoc(null);
        fetchDocuments();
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

  const filteredDocs = documents.filter((doc) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      doc.user_id?.toLowerCase().includes(q) ||
      doc.user_name?.toLowerCase().includes(q) ||
      doc.user_email?.toLowerCase().includes(q) ||
      doc.file_name?.toLowerCase().includes(q) ||
      doc.document_type?.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '2rem' }}>
        Digital ID & Document Verification Pipeline
      </h1>

      {actionError && (
        <div style={{ marginBottom: '1rem', padding: '0.75rem 1rem', background: '#FEF2F2', color: '#991B1B', border: '1px solid #FECACA', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
          <span>{actionError}</span>
          <button type="button" onClick={() => setActionError('')} style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer' }}>×</button>
        </div>
      )}

      {/* QR Code Verification Section */}
      <div className="card" style={{ marginBottom: '2rem', padding: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <QrCode size={90} color="var(--primary)" style={{ marginBottom: '1rem' }} />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Instant QR Verification Endpoint Scanner
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', maxWidth: '600px', fontSize: '0.9rem' }}>
            Scan or enter a Tourist Digital ID QR token below to perform instant HMAC/SHA-256 cryptographic verification via the backend <code style={{ background: '#f3f4f6', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>/api/qr/verify</code> endpoint.
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', width: '100%', maxWidth: '600px', marginBottom: '1rem' }}>
            <input
              type="text"
              className="input-field"
              placeholder="Paste QR payload token or tourist email..."
              value={qrTokenInput}
              onChange={(e) => setQrTokenInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleVerifyQRCode()}
            />
            <button className="btn btn-primary" onClick={() => handleVerifyQRCode()} disabled={qrScanning}>
              {qrScanning ? 'Verifying...' : 'Verify QR Payload'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className="btn btn-outline"
              style={{ fontSize: '0.75rem' }}
              onClick={() => {
                const sampleToken = 'TG-VERIFY:manish@gmail.com:1';
                setQrTokenInput(sampleToken);
                handleVerifyQRCode(sampleToken);
              }}
            >
              Test Valid Tourist QR
            </button>
            <button
              className="btn btn-outline"
              style={{ fontSize: '0.75rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}
              onClick={() => {
                const invalidToken = 'TG-VERIFY:tampered_user@gmail.com:999';
                setQrTokenInput(invalidToken);
                handleVerifyQRCode(invalidToken);
              }}
            >
              Test Tampered QR Code
            </button>
          </div>
        </div>

        {/* QR Verification Result Certificate Display */}
        {qrResult && (
          <div
            style={{
              marginTop: '1.5rem',
              padding: '1.25rem',
              borderRadius: '8px',
              border: `2px solid ${qrResult.isValid ? '#10B981' : '#EF4444'}`,
              backgroundColor: qrResult.isValid ? '#ECFDF5' : '#FEF2F2',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              {qrResult.isValid ? (
                <ShieldCheck size={28} color="#10B981" />
              ) : (
                <AlertTriangle size={28} color="#EF4444" />
              )}
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: qrResult.isValid ? '#065F46' : '#991B1B' }}>
                  {qrResult.isValid ? 'OFFICIALLY VERIFIED TOURIST DIGITAL ID' : 'VERIFICATION FAILED / UNVERIFIED'}
                </h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Status: <strong>{qrResult.verificationStatus || 'FAILED'}</strong> • Scanned At: {qrResult.scannedAt ? new Date(qrResult.scannedAt).toLocaleTimeString() : '-'}
                </div>
              </div>
            </div>

            {qrResult.tourist && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', fontSize: '0.85rem', background: 'white', padding: '1rem', borderRadius: '6px', marginBottom: '0.75rem' }}>
                <div><strong>Name:</strong> {qrResult.tourist.name}</div>
                <div><strong>Aadhaar:</strong> {qrResult.tourist.aadharNumber}</div>
                <div><strong>Email:</strong> {qrResult.tourist.email}</div>
                <div><strong>DOB:</strong> {qrResult.tourist.dob}</div>
                <div><strong>Gender:</strong> {qrResult.tourist.sex}</div>
                <div><strong>Address:</strong> {qrResult.tourist.address}</div>
              </div>
            )}

            <div style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--text-muted)', wordBreak: 'break-all' }}>
              Security Signature Stamp: {qrResult.securityStamp || 'N/A'}
            </div>
          </div>
        )}
      </div>

      {/* Manual Search Bar */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <label className="info-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
              Search Database Documents by ID, Name, Email, or File Type
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="Search e.g. Aadhaar, Passport, manish@gmail.com..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div style={{ minWidth: '170px' }}>
            <label className="info-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Review Queue</label>
            <select className="input-field" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All statuses</option>
              <option value="Pending">Pending review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <button className="btn btn-primary" style={{ alignSelf: 'flex-end', height: '38px' }} onClick={fetchDocuments}>
            <Search size={16} /> Search DB
          </button>
        </div>
      </div>

      {/* Database Identity Documents Table */}
      <div className="card">
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={20} color="var(--primary)" />
          Identity Documents & Pipeline Management ({filteredDocs.length})
        </h2>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading documents...</div>
        ) : filteredDocs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No matching documents found in database.</div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tourist / User ID</th>
                  <th>Document File</th>
                  <th>Type</th>
                  <th>SHA-256 Hash</th>
                  <th>Score & Stage</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions & Pipeline</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocs.map((doc) => (
                  <tr key={doc.id}>
                    <td style={{ minWidth: '160px', maxWidth: '220px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.875rem' }}>{doc.user_name || 'Tourist'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', wordBreak: 'break-all' }}>
                        {doc.user_email || doc.user_id}
                      </div>
                    </td>

                    <td style={{ minWidth: '160px', maxWidth: '220px' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{doc.file_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {doc.mime_type || 'image/png'} • {formatBytes(doc.file_size)}
                      </div>
                    </td>

                    <td>
                      <span className="badge" style={{ background: '#f3f4f6', color: '#374151', padding: '0.3rem 0.65rem', borderRadius: '6px', fontSize: '0.75rem' }}>
                        {doc.document_type}
                      </span>
                    </td>

                    <td>
                      <div style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                        {doc.document_hash ? doc.document_hash.substring(0, 12) + '...' : '-'}
                      </div>
                      {doc.hash_verified === 1 ? (
                        <span className="badge badge-success" style={{ fontSize: '0.68rem', padding: '0.1rem 0.35rem' }}>Hash Verified</span>
                      ) : (
                        <span className="badge badge-danger" style={{ fontSize: '0.68rem', padding: '0.1rem 0.35rem', backgroundColor: '#FEE2E2', color: '#DC2626' }}>Hash Altered</span>
                      )}
                    </td>

                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                        {doc.verification_score || 0}%
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        Stage: {doc.verification_pipeline_stage || 'Submitted'}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          doc.status === 'Approved'
                            ? 'badge-success'
                            : doc.status === 'Rejected'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                        style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600 }}
                      >
                        {doc.status}
                      </span>
                    </td>

                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                        {/* Run Verification Pipeline Button */}
                        <button
                          className="btn btn-outline"
                          style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                          onClick={() => handleRunPipeline(doc.id)}
                          disabled={runningPipelineDocId === doc.id}
                        >
                          <Play size={12} /> {runningPipelineDocId === doc.id ? 'Running Pipeline...' : 'Run Pipeline'}
                        </button>

                        <button
                          className="btn btn-outline"
                          style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                          onClick={() => setPreviewDoc(doc)}
                        >
                          <Eye size={14} /> View
                        </button>

                        {doc.status !== 'Approved' && (
                          <button
                            className="btn btn-primary"
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'var(--success)' }}
                            onClick={() => handleUpdateStatus(doc.id, 'Approved')}
                          >
                            Approve
                          </button>
                        )}

                        {doc.status !== 'Rejected' && (
                          <button
                            className="btn btn-outline"
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                            onClick={() => handleUpdateStatus(doc.id, 'Rejected')}
                          >
                            Reject
                          </button>
                        )}

                        <button
                          className="btn btn-outline"
                          style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}
                          onClick={() => handleDelete(doc.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pipeline Result Modal */}
      {pipelineResult && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.6)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          onClick={() => setPipelineResult(null)}
        >
          <div
            style={{
              background: 'white',
              borderRadius: '8px',
              width: '100%',
              maxWidth: '650px',
              padding: '1.5rem',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={24} color="var(--primary)" /> Verification Pipeline Execution Report
              </h3>
              <button onClick={() => setPipelineResult(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
            </div>

            <div style={{ background: pipelineResult.status === 'Approved' ? '#ECFDF5' : '#FEF2F2', padding: '1rem', borderRadius: '6px', marginBottom: '1rem' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: pipelineResult.status === 'Approved' ? '#065F46' : '#991B1B' }}>
                Pipeline Result: {pipelineResult.status} ({pipelineResult.verificationScore}%)
              </div>
              <div style={{ fontSize: '0.85rem', marginTop: '0.25rem', color: 'var(--text-muted)' }}>
                Stage: {pipelineResult.pipelineStage} • SHA-256 Hash Verification: {pipelineResult.hashVerified ? 'PASSED' : 'FAILED'}
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.5rem' }}>Automated Verification Stages</h4>
              {pipelineResult.stagesReport?.map((stg: any, idx: number) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', padding: '0.5rem', borderBottom: '1px solid var(--border)', fontSize: '0.85rem' }}>
                  {stg.passed ? <CheckCircle size={18} color="#10B981" /> : <XCircle size={18} color="#EF4444" />}
                  <div>
                    <strong>{stg.stage}:</strong> {stg.details}
                  </div>
                </div>
              ))}
            </div>

            {pipelineResult.extractedData && (
              <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>Auto-Extracted & Synced Profile Details:</h4>
                <div><strong>Name:</strong> {pipelineResult.extractedData.name}</div>
                <div><strong>Aadhaar Number:</strong> {pipelineResult.extractedData.aadharNumber}</div>
                <div><strong>DOB:</strong> {pipelineResult.extractedData.dob} • <strong>Sex:</strong> {pipelineResult.extractedData.sex}</div>
                <div><strong>Address:</strong> {pipelineResult.extractedData.address}</div>
              </div>
            )}

            <div style={{ textAlign: 'right' }}>
              <button className="btn btn-primary" onClick={() => setPipelineResult(null)}>Close Pipeline Report</button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewDoc && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.6)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          onClick={() => setPreviewDoc(null)}
        >
          <div
            style={{
              background: 'white',
              borderRadius: '8px',
              width: '100%',
              maxWidth: '700px',
              padding: '1.5rem',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{previewDoc.document_type || previewDoc.file_name}</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>User ID: {previewDoc.user_id} ({previewDoc.user_email})</div>
              </div>
              <button onClick={() => setPreviewDoc(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
            </div>

            <div style={{ background: '#f9fafb', padding: '1rem', borderRadius: '6px', textAlign: 'center', marginBottom: '1rem' }}>
              {(previewDoc.storage_path || previewDoc.file_data)?.startsWith('data:image/') ? (
                <img src={previewDoc.storage_path || previewDoc.file_data} alt={previewDoc.file_name} style={{ maxWidth: '100%', maxHeight: '450px', objectFit: 'contain' }} />
              ) : (previewDoc.storage_path || previewDoc.file_data)?.startsWith('data:application/pdf') ? (
                <iframe src={previewDoc.storage_path || previewDoc.file_data} style={{ width: '100%', height: '450px', border: 'none' }} title={previewDoc.file_name} />
              ) : (
                <div>
                  <FileText size={48} color="var(--text-muted)" />
                  <p>Binary File Secure Access Preview</p>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <a href={`/api/documents/secure-access?id=${previewDoc.id}`} target="_blank" rel="noreferrer" className="btn btn-outline">
                <Download size={14} /> Secure Authorized Download
              </a>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className="btn btn-outline"
                  style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                  onClick={() => {
                    handleUpdateStatus(previewDoc.id, 'Rejected');
                    setPreviewDoc(null);
                  }}
                >
                  Reject
                </button>
                <button
                  className="btn btn-primary"
                  style={{ backgroundColor: 'var(--success)' }}
                  onClick={() => {
                    handleUpdateStatus(previewDoc.id, 'Approved');
                    setPreviewDoc(null);
                  }}
                >
                  Approve Document
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
