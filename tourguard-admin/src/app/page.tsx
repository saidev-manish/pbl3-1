'use client';

import { Users, AlertTriangle, ShieldCheck, Clock, ShieldAlert, FileText, CheckCircle, XCircle, Eye, Download, Trash2, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRole } from '@/context/RoleContext';

export default function Dashboard() {
  const { role, hasPermission } = useRole();
  const [documents, setDocuments] = useState<any[]>([]);
  const [userList, setUserList] = useState<any[]>([]);
  const [stats, setStats] = useState({
    activeUsers: 0,
    criticalIncidents: 0,
    openIncidents: 0,
    recentAuditEvents: 0,
  });
  const [loading, setLoading] = useState(true);
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [docRes, userRes, statsRes] = await Promise.all([
        fetch('/api/documents', { cache: 'no-store' }),
        fetch('/api/users', { cache: 'no-store' }),
        fetch('/api/stats', { cache: 'no-store' })
      ]);
      const docData = await docRes.json();
      const userData = await userRes.json();
      if (docData.success) setDocuments(docData.documents);
      if (userData.success) setUserList(userData.users);
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData.success) setStats(statsData.stats);
      }
    } catch (err) {
      console.error('Fetch data error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateStatus = async (id: number, status: 'Approved' | 'Rejected') => {
    if (!hasPermission('approve_reject_documents') && role !== 'SUPER_ADMIN' && role !== 'VERIFICATION_OFFICER' && role !== 'AUTHORITY_OFFICER') {
      alert(`Access Denied: ${role} role does not have permission to approve/reject documents.`);
      return;
    }

    const adminNotes = prompt(
      `[${role}] Enter verification remarks for marking document as ${status}:`,
      status === 'Approved' ? `Verified by ${role}` : 'Document rejected due to invalid image'
    );
    if (adminNotes === null) return;

    try {
      const res = await fetch('/api/documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id, 
          status, 
          adminNotes,
          verifiedBy: role,
          verificationScore: status === 'Approved' ? 98.5 : 0.0
        })
      });
      const data = await res.json();
      if (data.success) {
        fetchData();
      }
    } catch (err) {
      console.error('Update status error:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (role !== 'SUPER_ADMIN') {
      alert('Access Denied: Only SUPER_ADMIN can delete documents from the database.');
      return;
    }
    if (!confirm('Are you sure you want to remove this document permanently from the database?')) return;
    try {
      const res = await fetch(`/api/documents?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        if (previewDoc?.id === id) setPreviewDoc(null);
        fetchData();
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Authority Dashboard</h1>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Operating Mode: <strong style={{ color: 'var(--primary)' }}>{role}</strong>
          </div>
        </div>
        <button className="btn btn-primary" onClick={fetchData}>Sync Database</button>
      </div>

      {/* High-level KPIs */}
      <div className="grid-cols-4" style={{ marginBottom: '2rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div className="stat-label">Active Logged Users</div>
            <Users size={20} color="var(--primary)" />
          </div>
          <div className="stat-value">{stats.activeUsers || userList.length}</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--success)', marginTop: '0.5rem', fontWeight: 500 }}>Live registered accounts</div>
        </div>
        
        <div className="card" style={{ borderLeft: '4px solid var(--danger)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div className="stat-label">Critical Incidents</div>
            <AlertTriangle size={20} color="var(--danger)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{stats.criticalIncidents}</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>{stats.openIncidents} open incident{stats.openIncidents === 1 ? '' : 's'}</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div className="stat-label">Active Responders</div>
            <ShieldCheck size={20} color="var(--success)" />
          </div>
          <div className="stat-value">{stats.openIncidents}</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Open incidents requiring review</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div className="stat-label">Avg Response Time</div>
            <Clock size={20} color="var(--warning)" />
          </div>
          <div className="stat-value">{stats.recentAuditEvents}</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--success)', marginTop: '0.5rem', fontWeight: 500 }}>Audit events in the last 24 hours</div>
        </div>
      </div>

      {/* Uploaded Tourist Documents Table */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={20} color="var(--primary)" />
            {role === 'POLICE_AUTHORITY' ? 'Verified Tourist Identity Records (Police Access)' :
             role === 'MEDICAL_AUTHORITY' ? 'Verified Tourist Health & Identity Records' :
             'Uploaded Tourist Identity Documents (Database Sync)'}
          </h2>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)', background: '#eff6ff', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
            ROLE: {role}
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading documents...</div>
        ) : documents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No documents uploaded in database yet.</div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tourist / User ID</th>
                  <th>Document Details</th>
                  <th>Category</th>
                  <th>Hash / Score</th>
                  <th>Status</th>
                  <th>Verified By</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id}>
                    <td style={{ minWidth: '180px', maxWidth: '240px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.875rem', lineHeight: 1.35 }}>{doc.user_name || 'Tourist'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', wordBreak: 'break-all' }}>
                        ID: {doc.user_id || doc.user_email}
                      </div>
                    </td>

                    <td style={{ minWidth: '180px', maxWidth: '240px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.85rem', lineHeight: 1.35, wordBreak: 'break-word' }}>{doc.file_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {doc.mime_type || 'image/png'} • {formatBytes(doc.file_size)}
                      </div>
                    </td>

                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className="badge" style={{ background: '#f3f4f6', color: '#374151', padding: '0.3rem 0.65rem', borderRadius: '6px', fontSize: '0.75rem' }}>{doc.document_type}</span>
                    </td>

                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                        {doc.document_hash ? doc.document_hash.substring(0, 10) + '...' : '-'}
                      </div>
                      {doc.verification_score > 0 && (
                        <span className="badge badge-success" style={{ fontSize: '0.7rem', marginTop: '4px', padding: '0.15rem 0.4rem', display: 'inline-block' }}>
                          Score: {doc.verification_score}%
                        </span>
                      )}
                    </td>

                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className={`badge ${
                        doc.status === 'Approved' ? 'badge-success' :
                        doc.status === 'Rejected' ? 'badge-danger' :
                        'badge-warning'
                      }`} style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600 }}>
                        {doc.status}
                      </span>
                    </td>

                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {doc.verified_by || '-'}
                      {doc.verified_at && <div style={{ fontSize: '0.7rem', marginTop: '2px' }}>{new Date(doc.verified_at).toLocaleDateString()}</div>}
                    </td>

                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} 
                          onClick={() => setPreviewDoc(doc)}
                          title="View File"
                        >
                          <Eye size={14} /> View
                        </button>

                        {(role === 'SUPER_ADMIN' || role === 'VERIFICATION_OFFICER' || role === 'AUTHORITY_OFFICER') && doc.status !== 'Approved' && (
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'var(--success)' }} 
                            onClick={() => handleUpdateStatus(doc.id, 'Approved')}
                            title="Approve Document"
                          >
                            Approve
                          </button>
                        )}

                        {(role === 'SUPER_ADMIN' || role === 'VERIFICATION_OFFICER' || role === 'AUTHORITY_OFFICER') && doc.status !== 'Rejected' && (
                          <button 
                            className="btn btn-outline" 
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', borderColor: 'var(--danger)', color: 'var(--danger)' }} 
                            onClick={() => handleUpdateStatus(doc.id, 'Rejected')}
                            title="Reject Document"
                          >
                            Reject
                          </button>
                        )}

                        {role === 'SUPER_ADMIN' && (
                          <button 
                            className="btn btn-outline" 
                            style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }} 
                            onClick={() => handleDelete(doc.id)}
                            title="Delete Row"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Active AI Risk Alerts */}
      <div className="card">
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem' }}>Active AI Risk Alerts</h2>
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          No active risk alerts recorded.
        </div>
      </div>

      {/* Document View Modal */}
      {previewDoc && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setPreviewDoc(null)}>
          <div style={{ background: 'white', borderRadius: '8px', width: '100%', maxWidth: '700px', padding: '1.5rem', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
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
                  <p>Binary File Preview</p>
                </div>
              )}
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              <div><strong>Document Hash (SHA256):</strong> <code style={{ fontSize: '0.75rem' }}>{previewDoc.document_hash}</code></div>
              <div><strong>Access Level:</strong> Restricted to {role}</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <a href={previewDoc.storage_path || previewDoc.file_data} download={previewDoc.file_name} className="btn btn-outline">
                <Download size={14} /> Download File
              </a>
              {(role === 'SUPER_ADMIN' || role === 'VERIFICATION_OFFICER' || role === 'AUTHORITY_OFFICER') && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-outline" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={() => { handleUpdateStatus(previewDoc.id, 'Rejected'); setPreviewDoc(null); }}>
                    Reject
                  </button>
                  <button className="btn btn-primary" style={{ backgroundColor: 'var(--success)' }} onClick={() => { handleUpdateStatus(previewDoc.id, 'Approved'); setPreviewDoc(null); }}>
                    Approve Document
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
