'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Search, 
  Filter, 
  RefreshCw, 
  Eye, 
  Download, 
  Trash2, 
  Check, 
  X, 
  Users, 
  FileCheck, 
  AlertTriangle,
  MessageSquare,
  Sparkles,
  Database
} from 'lucide-react';
import styles from './AdminDashboard.module.css';

export default function AdminDashboard() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    totalDocuments: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    uniqueUsers: 0
  });
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Preview / Action Modal
  const [selectedDoc, setSelectedDoc] = useState<any | null>(null);
  const [actionModal, setActionModal] = useState<{ type: 'approve' | 'reject'; doc: any } | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch admin stats:', err);
    }
  };

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      let url = `/api/documents?status=${encodeURIComponent(statusFilter)}`;
      if (searchTerm) {
        url += `&search=${encodeURIComponent(searchTerm)}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setDocuments(data.documents);
      }
    } catch (err) {
      console.error('Failed to fetch admin documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchDocuments();
  }, [statusFilter, searchTerm]);

  const handleUpdateStatus = async (id: number, status: 'Approved' | 'Rejected', notes?: string) => {
    try {
      setUpdating(true);
      const res = await fetch('/api/documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          status,
          adminNotes: notes || (status === 'Approved' ? 'Verified by Admin Security Team' : 'Document verification rejected.')
        })
      });
      const data = await res.json();
      if (data.success) {
        setActionModal(null);
        setSelectedDoc(null);
        setAdminNote('');
        fetchDocuments();
        fetchStats();
      }
    } catch (err) {
      console.error('Update status error:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to remove this document permanently from the database?')) return;
    try {
      const res = await fetch(`/api/documents?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        if (selectedDoc?.id === id) setSelectedDoc(null);
        fetchDocuments();
        fetchStats();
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

  // Filter documents client-side for type filter
  const filteredDocs = documents.filter(doc => {
    if (typeFilter !== 'All' && doc.document_type !== typeFilter) return false;
    return true;
  });

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerBrand}>
          <div className={styles.logoBadge}>
            <ShieldCheck size={28} color="#6366f1" />
          </div>
          <div>
            <h1 className={styles.brandTitle}>TourGuard Admin Portal</h1>
            <p className={styles.brandSub}>Database Tourist KYC & Identity Document Verification Center</p>
          </div>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.dbStatus}>
            <Database size={16} color="#10b981" />
            <span>SQLite DB Sync Active</span>
          </div>
          <button onClick={() => { fetchStats(); fetchDocuments(); }} className={styles.refreshBtn}>
            <RefreshCw size={16} className={loading ? styles.spinning : ''} />
            <span>Sync DB</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className={styles.main}>
        {/* Statistics Cards */}
        <section className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={styles.statTitle}>Total Uploads</span>
              <div className={`${styles.statIcon} ${styles.iconIndigo}`}>
                <FileText size={20} />
              </div>
            </div>
            <div className={styles.statValue}>{stats.totalDocuments}</div>
            <p className={styles.statMeta}>Files stored in SQLite Database</p>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={styles.statTitle}>Pending Verification</span>
              <div className={`${styles.statIcon} ${styles.iconAmber}`}>
                <Clock size={20} />
              </div>
            </div>
            <div className={styles.statValue} style={{ color: '#f59e0b' }}>{stats.pending}</div>
            <p className={styles.statMeta}>Requires Admin Review</p>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={styles.statTitle}>Verified & Approved</span>
              <div className={`${styles.statIcon} ${styles.iconEmerald}`}>
                <CheckCircle size={20} />
              </div>
            </div>
            <div className={styles.statValue} style={{ color: '#10b981' }}>{stats.approved}</div>
            <p className={styles.statMeta}>Passed KYC Security Check</p>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={styles.statTitle}>Rejected Docs</span>
              <div className={`${styles.statIcon} ${styles.iconRose}`}>
                <XCircle size={20} />
              </div>
            </div>
            <div className={styles.statValue} style={{ color: '#f43f5e' }}>{stats.rejected}</div>
            <p className={styles.statMeta}>Invalid / Unclear uploads</p>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={styles.statTitle}>Unique Tourists</span>
              <div className={`${styles.statIcon} ${styles.iconCyan}`}>
                <Users size={20} />
              </div>
            </div>
            <div className={styles.statValue} style={{ color: '#06b6d4' }}>{stats.uniqueUsers}</div>
            <p className={styles.statMeta}>Registered tourist accounts</p>
          </div>
        </section>

        {/* Filter and Search Bar */}
        <section className={styles.filterSection}>
          <div className={styles.searchBox}>
            <Search size={18} className={styles.searchIcon} />
            <input 
              type="text"
              placeholder="Search by tourist name, email, document title or filename..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.filterGroup}>
            <div className={styles.filterItem}>
              <Filter size={16} />
              <label>Status:</label>
              <select 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
                className={styles.selectFilter}
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending Only</option>
                <option value="Approved">Approved / Verified</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className={styles.filterItem}>
              <label>Doc Type:</label>
              <select 
                value={typeFilter} 
                onChange={(e) => setTypeFilter(e.target.value)}
                className={styles.selectFilter}
              >
                <option value="All">All Document Types</option>
                <option value="Passport">Passport</option>
                <option value="Aadhaar">Aadhaar / National ID</option>
                <option value="Travel Permit">Travel Permit / Visa</option>
                <option value="Driving License">Driving License</option>
                <option value="Medical Info">Medical Info</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </section>

        {/* Documents Table */}
        <section className={styles.tableCard}>
          <div className={styles.tableHeader}>
            <h2>
              <FileCheck size={20} color="#6366f1" />
              Uploaded Tourist Documents in Database ({filteredDocs.length})
            </h2>
            <span className={styles.liveBadge}>LIVE DATABASE SYNC</span>
          </div>

          {loading ? (
            <div className={styles.loadingState}>Loading uploaded files from database...</div>
          ) : filteredDocs.length === 0 ? (
            <div className={styles.emptyState}>
              <FileText size={48} opacity={0.3} />
              <p>No documents found matching the search criteria.</p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Tourist Name & Email</th>
                    <th>Document Details</th>
                    <th>Category</th>
                    <th>Upload Time</th>
                    <th>Status</th>
                    <th>Admin Notes</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <div className={styles.touristCell}>
                          <div className={styles.avatarCircle}>
                            {doc.user_name ? doc.user_name.charAt(0).toUpperCase() : 'T'}
                          </div>
                          <div>
                            <div className={styles.touristName}>{doc.user_name || 'Tourist'}</div>
                            <div className={styles.touristEmail}>{doc.user_email}</div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className={styles.docCell}>
                          <div className={styles.docTitleStr}>{doc.title}</div>
                          <div className={styles.docFileName}>{doc.file_name} • {formatBytes(doc.file_size)}</div>
                        </div>
                      </td>

                      <td>
                        <span className={styles.categoryBadge}>{doc.document_type}</span>
                      </td>

                      <td>
                        <span className={styles.timeStr}>{new Date(doc.uploaded_at).toLocaleString()}</span>
                      </td>

                      <td>
                        <span className={`${styles.statusBadge} ${
                          doc.status === 'Approved' ? styles.statusApproved :
                          doc.status === 'Rejected' ? styles.statusRejected :
                          styles.statusPending
                        }`}>
                          {doc.status === 'Approved' && <CheckCircle size={14} />}
                          {doc.status === 'Pending' && <Clock size={14} />}
                          {doc.status === 'Rejected' && <XCircle size={14} />}
                          {doc.status}
                        </span>
                      </td>

                      <td>
                        <span className={styles.notesCell}>
                          {doc.admin_notes || <em style={{ opacity: 0.5 }}>None</em>}
                        </span>
                      </td>

                      <td>
                        <div className={styles.actionGroup}>
                          <button 
                            className={styles.viewBtn} 
                            onClick={() => setSelectedDoc(doc)}
                            title="Inspect & Verify File"
                          >
                            <Eye size={16} /> View
                          </button>

                          {doc.status !== 'Approved' && (
                            <button 
                              className={styles.approveQuickBtn} 
                              onClick={() => handleUpdateStatus(doc.id, 'Approved', 'Verified by Admin')}
                              title="Approve Document"
                            >
                              <Check size={16} />
                            </button>
                          )}

                          {doc.status !== 'Rejected' && (
                            <button 
                              className={styles.rejectQuickBtn} 
                              onClick={() => setActionModal({ type: 'reject', doc })}
                              title="Reject Document"
                            >
                              <X size={16} />
                            </button>
                          )}

                          <button 
                            className={styles.deleteQuickBtn} 
                            onClick={() => handleDelete(doc.id)}
                            title="Delete Row"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* View Document Modal */}
      {selectedDoc && (
        <div className={styles.modalOverlay} onClick={() => setSelectedDoc(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <h3>{selectedDoc.title}</h3>
                <p>Uploaded by {selectedDoc.user_name} ({selectedDoc.user_email})</p>
              </div>
              <button className={styles.modalClose} onClick={() => setSelectedDoc(null)}>×</button>
            </div>

            <div className={styles.modalGrid}>
              <div className={styles.modalPreviewArea}>
                {selectedDoc.file_data?.startsWith('data:image/') ? (
                  <img src={selectedDoc.file_data} alt={selectedDoc.title} className={styles.modalImg} />
                ) : selectedDoc.file_data?.startsWith('data:application/pdf') ? (
                  <iframe src={selectedDoc.file_data} title={selectedDoc.title} className={styles.modalIframe} />
                ) : (
                  <div className={styles.modalNoPreview}>
                    <FileText size={48} />
                    <p>File type cannot be rendered inline.</p>
                    <a href={selectedDoc.file_data} download={selectedDoc.file_name} className={styles.downloadBtn}>Download File</a>
                  </div>
                )}
              </div>

              <div className={styles.modalSidebar}>
                <h4>Document Meta</h4>
                <div className={styles.metaRow}>
                  <label>Document Category:</label>
                  <span>{selectedDoc.document_type}</span>
                </div>
                <div className={styles.metaRow}>
                  <label>File Name:</label>
                  <span>{selectedDoc.file_name}</span>
                </div>
                <div className={styles.metaRow}>
                  <label>File Size:</label>
                  <span>{formatBytes(selectedDoc.file_size)}</span>
                </div>
                <div className={styles.metaRow}>
                  <label>Uploaded At:</label>
                  <span>{new Date(selectedDoc.uploaded_at).toLocaleString()}</span>
                </div>
                <div className={styles.metaRow}>
                  <label>Current Status:</label>
                  <span className={`${styles.statusBadge} ${
                    selectedDoc.status === 'Approved' ? styles.statusApproved :
                    selectedDoc.status === 'Rejected' ? styles.statusRejected :
                    styles.statusPending
                  }`}>
                    {selectedDoc.status}
                  </span>
                </div>

                <div className={styles.noteSection}>
                  <label>Admin Verification Remark:</label>
                  <textarea 
                    value={adminNote || selectedDoc.admin_notes || ''} 
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="Enter reason or verification notes..."
                    className={styles.noteInput}
                  />
                </div>

                <div className={styles.modalDecisionBtns}>
                  <button 
                    onClick={() => handleUpdateStatus(selectedDoc.id, 'Approved', adminNote || 'Verified by Admin Security')} 
                    className={styles.approveDecisionBtn}
                    disabled={updating}
                  >
                    <CheckCircle size={18} /> Approve Document
                  </button>

                  <button 
                    onClick={() => handleUpdateStatus(selectedDoc.id, 'Rejected', adminNote || 'Document failed verification criteria')} 
                    className={styles.rejectDecisionBtn}
                    disabled={updating}
                  >
                    <XCircle size={18} /> Reject Document
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal dialog */}
      {actionModal && actionModal.type === 'reject' && (
        <div className={styles.modalOverlay} onClick={() => setActionModal(null)}>
          <div className={styles.rejectModalBox} onClick={(e) => e.stopPropagation()}>
            <h3>Reject Document</h3>
            <p>Please specify why <strong>{actionModal.doc.title}</strong> is being rejected:</p>
            <textarea 
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="e.g. Document image is blurry or expired passport."
              className={styles.noteInput}
              rows={4}
            />
            <div className={styles.rejectModalActions}>
              <button onClick={() => setActionModal(null)} className={styles.cancelBtn}>Cancel</button>
              <button 
                onClick={() => handleUpdateStatus(actionModal.doc.id, 'Rejected', adminNote || 'Rejected by Admin')}
                className={styles.confirmRejectBtn}
                disabled={updating}
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
