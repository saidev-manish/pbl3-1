'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle, 
  Clock, 
  XCircle, 
  Trash2, 
  Eye, 
  QrCode, 
  ShieldCheck, 
  User, 
  LogOut, 
  Plus, 
  File, 
  Download,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import styles from './DocumentPortal.module.css';

interface DocumentPortalProps {
  user: { name?: string; email?: string };
  onLogout: () => void;
}

export default function DocumentPortal({ user, onLogout }: DocumentPortalProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'documents' | 'idcard'>('upload');
  const [documents, setDocuments] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);

  // Upload Form State
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('Passport');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modal State
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = async () => {
    try {
      setLoadingDocs(true);
      const res = await fetch(`/api/documents?email=${encodeURIComponent(user.email || '')}`);
      const data = await res.json();
      if (data.success) {
        setDocuments(data.documents);
      }
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [user.email]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setUploadMessage({ type: 'error', text: 'File size exceeds 10MB limit.' });
        return;
      }
      setSelectedFile(file);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFileBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setUploadMessage({ type: 'error', text: 'File size exceeds 10MB limit.' });
        return;
      }
      setSelectedFile(file);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFileBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !fileBase64) {
      setUploadMessage({ type: 'error', text: 'Please select a file to upload.' });
      return;
    }

    setUploading(true);
    setUploadMessage(null);

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: user.name || 'Tourist',
          userEmail: user.email,
          title: title || selectedFile.name,
          documentType: docType,
          fileName: selectedFile.name,
          fileSize: selectedFile.size,
          fileType: selectedFile.type,
          fileData: fileBase64
        })
      });

      const data = await res.json();
      if (data.success) {
        setUploadMessage({ type: 'success', text: 'Document uploaded successfully! It is now sent to the Admin Portal for verification.' });
        setTitle('');
        setSelectedFile(null);
        setFileBase64('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        fetchDocuments();
        setActiveTab('documents');
      } else {
        throw new Error(data.error || 'Upload failed');
      }
    } catch (err: any) {
      console.error('Document upload error:', err);
      setUploadMessage({ type: 'error', text: 'An error occurred during upload.' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this document from the database?')) return;
    try {
      const res = await fetch(`/api/documents?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchDocuments();
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const verifiedCount = documents.filter(d => d.status === 'Approved').length;
  const pendingCount = documents.filter(d => d.status === 'Pending').length;
  const isKycVerified = verifiedCount > 0;

  return (
    <div className={styles.container}>
      {/* Header Bar */}
      <header className={styles.header}>
        <div className={styles.logoGroup}>
          <div className={styles.logoBadge}>
            <ShieldCheck size={26} color="#6366f1" />
          </div>
          <div>
            <h1 className={styles.brandTitle}>TourGuard</h1>
            <p className={styles.brandSub}>Tourist Safety & Verification Portal</p>
          </div>
        </div>

        <div className={styles.userSection}>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user.name || 'Tourist User'}</span>
            <span className={styles.userEmail}>{user.email}</span>
          </div>
          <button onClick={onLogout} className={styles.logoutBtn} title="Sign Out">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className={styles.mainContent}>
        {/* Navigation Tabs */}
        <nav className={styles.tabNav}>
          <button 
            className={`${styles.tabBtn} ${activeTab === 'upload' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            <UploadCloud size={18} />
            <span>Upload Document</span>
          </button>

          <button 
            className={`${styles.tabBtn} ${activeTab === 'documents' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            <FileText size={18} />
            <span>My Documents ({documents.length})</span>
          </button>

          <button 
            className={`${styles.tabBtn} ${activeTab === 'idcard' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('idcard')}
          >
            <QrCode size={18} />
            <span>Digital ID {isKycVerified && <span className={styles.verifiedDot}></span>}</span>
          </button>
        </nav>

        {/* Tab 1: Upload Document */}
        {activeTab === 'upload' && (
          <section className={`${styles.card} animate-fade-in`}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>
                <Plus size={22} color="#6366f1" />
                Upload Official Documents
              </h2>
              <p className={styles.cardDesc}>
                Upload identity proof, visa permits, passport copies, or emergency contact cards to be stored securely in the database and reviewed by admins.
              </p>
            </div>

            {uploadMessage && (
              <div className={`${styles.alert} ${uploadMessage.type === 'success' ? styles.alertSuccess : styles.alertError}`}>
                {uploadMessage.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                <span>{uploadMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className={styles.uploadForm}>
              <div className={styles.formGrid}>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Document Title</label>
                  <input 
                    type="text" 
                    placeholder="e.g. International Passport / Tourist Visa" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={styles.input}
                    required
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.label}>Document Category</label>
                  <select 
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className={styles.select}
                  >
                    <option value="Passport">Passport</option>
                    <option value="Aadhaar">Aadhaar / National ID</option>
                    <option value="Travel Permit">Tourist Visa / Travel Permit</option>
                    <option value="Driving License">Driving License</option>
                    <option value="Medical Info">Medical & Insurance Info</option>
                    <option value="Itinerary">Hotel & Flight Itinerary</option>
                    <option value="Other">Other Document</option>
                  </select>
                </div>
              </div>

              {/* Drag & Drop Box */}
              <div 
                className={`${styles.dropzone} ${selectedFile ? styles.dropzoneActive : ''}`}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*,application/pdf"
                  style={{ display: 'none' }}
                />
                {selectedFile ? (
                  <div className={styles.fileSelected}>
                    <File size={36} color="#6366f1" />
                    <div>
                      <h4 className={styles.fileName}>{selectedFile.name}</h4>
                      <p className={styles.fileMeta}>{formatBytes(selectedFile.size)} • {selectedFile.type || 'File'}</p>
                    </div>
                    <button type="button" className={styles.changeFileBtn} onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className={styles.dropzonePrompt}>
                    <UploadCloud size={48} className={styles.uploadIcon} />
                    <h3 className={styles.dropTitle}>Drag & Drop your document here</h3>
                    <p className={styles.dropSub}>Supports JPG, PNG, WEBP, and PDF up to 10MB</p>
                    <span className={styles.browseBtn}>Browse File</span>
                  </div>
                )}
              </div>

              {/* File Base64 Thumbnail Preview */}
              {fileBase64 && selectedFile?.type.startsWith('image/') && (
                <div className={styles.thumbnailPreview}>
                  <p className={styles.previewLabel}>File Preview:</p>
                  <img src={fileBase64} alt="Preview" className={styles.previewImg} />
                </div>
              )}

              <button type="submit" className={styles.submitBtn} disabled={uploading}>
                {uploading ? (
                  <div className={styles.spinner}></div>
                ) : (
                  <>
                    <UploadCloud size={20} />
                    <span>Upload & Store in Database</span>
                  </>
                )}
              </button>
            </form>
          </section>
        )}

        {/* Tab 2: My Documents */}
        {activeTab === 'documents' && (
          <section className={`${styles.card} animate-fade-in`}>
            <div className={styles.cardHeaderFlex}>
              <div>
                <h2 className={styles.cardTitle}>
                  <FileText size={22} color="#6366f1" />
                  My Uploaded Documents
                </h2>
                <p className={styles.cardDesc}>
                  List of identity records stored in the SQLite database and sent to the Admin portal for verification.
                </p>
              </div>
              <button onClick={fetchDocuments} className={styles.refreshBtn}>Refresh Status</button>
            </div>

            {loadingDocs ? (
              <div className={styles.loadingState}>Fetching uploaded files...</div>
            ) : documents.length === 0 ? (
              <div className={styles.emptyState}>
                <FileText size={48} opacity={0.3} />
                <p>No documents uploaded yet.</p>
                <button onClick={() => setActiveTab('upload')} className={styles.emptyAction}>Upload Your First Document</button>
              </div>
            ) : (
              <div className={styles.docGrid}>
                {documents.map((doc) => (
                  <div key={doc.id} className={styles.docCard}>
                    <div className={styles.docHeader}>
                      <div className={styles.docTypeBadge}>{doc.document_type}</div>
                      <span className={`${styles.statusBadge} ${
                        doc.status === 'Approved' ? styles.statusApproved :
                        doc.status === 'Rejected' ? styles.statusRejected :
                        styles.statusPending
                      }`}>
                        {doc.status === 'Approved' && <CheckCircle size={14} />}
                        {doc.status === 'Pending' && <Clock size={14} />}
                        {doc.status === 'Rejected' && <XCircle size={14} />}
                        {doc.status.toUpperCase()}
                      </span>
                    </div>

                    <h3 className={styles.docTitle}>{doc.title}</h3>
                    <p className={styles.docMeta}>{doc.file_name} • {formatBytes(doc.file_size)}</p>
                    <p className={styles.docTime}>Uploaded: {new Date(doc.uploaded_at).toLocaleString()}</p>

                    {doc.admin_notes && (
                      <div className={styles.adminNotes}>
                        <strong>Admin Notes:</strong> {doc.admin_notes}
                      </div>
                    )}

                    <div className={styles.docActions}>
                      <button 
                        className={styles.actionBtn} 
                        onClick={() => setPreviewDoc(doc)}
                        title="View Document"
                      >
                        <Eye size={16} /> View
                      </button>
                      <a 
                        href={doc.file_data} 
                        download={doc.file_name} 
                        className={styles.actionBtn} 
                        title="Download Document"
                      >
                        <Download size={16} /> Download
                      </a>
                      <button 
                        className={`${styles.actionBtn} ${styles.deleteBtn}`} 
                        onClick={() => handleDelete(doc.id)}
                        title="Delete Document"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tab 3: Digital ID Card */}
        {activeTab === 'idcard' && (
          <section className={`${styles.card} animate-fade-in`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div className={styles.idCardContainer}>
              <div className={styles.idCardHeader}>
                <div className={styles.idBrand}>
                  <ShieldCheck size={22} color="#fff" />
                  <span>TOURGUARD VERIFIED ID</span>
                </div>
                <div className={`${styles.idBadge} ${isKycVerified ? styles.idBadgeVerified : styles.idBadgePending}`}>
                  {isKycVerified ? 'VERIFIED TOURIST' : 'PENDING REVIEW'}
                </div>
              </div>

              <div className={styles.idCardBody}>
                <div className={styles.idAvatar}>
                  <User size={40} color="#6366f1" />
                </div>
                <div className={styles.idInfo}>
                  <p className={styles.idLabel}>Tourist Full Name</p>
                  <h3 className={styles.idValue}>{user.name || 'Tourist User'}</h3>
                  
                  <p className={styles.idLabel} style={{ marginTop: '10px' }}>Email Address</p>
                  <p className={styles.idValueSub}>{user.email}</p>
                </div>
              </div>

              <div className={styles.idCardFooter}>
                <div className={styles.idQrBox}>
                  <QrCode size={100} color="#0f172a" />
                </div>
                <div className={styles.idStatusBox}>
                  <p className={styles.idStatusTitle}>
                    {isKycVerified ? 'Official Verified Pass' : 'Identity Verification Pending'}
                  </p>
                  <p className={styles.idStatusDesc}>
                    {isKycVerified 
                      ? 'Admin approved your uploaded identity documents. Present this QR to local authorities.'
                      : 'Upload identity documents in the portal to get verified by the admin system.'
                    }
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className={styles.modalOverlay} onClick={() => setPreviewDoc(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <h3>{previewDoc.title}</h3>
                <p>{previewDoc.document_type} • {previewDoc.file_name}</p>
              </div>
              <button className={styles.modalClose} onClick={() => setPreviewDoc(null)}>×</button>
            </div>

            <div className={styles.modalBody}>
              {previewDoc.file_data?.startsWith('data:image/') ? (
                <img src={previewDoc.file_data} alt={previewDoc.title} className={styles.modalImg} />
              ) : previewDoc.file_data?.startsWith('data:application/pdf') ? (
                <iframe src={previewDoc.file_data} title={previewDoc.title} className={styles.modalIframe} />
              ) : (
                <div className={styles.modalNoPreview}>
                  <FileText size={48} />
                  <p>Preview not directly displayable for this file type.</p>
                  <a href={previewDoc.file_data} download={previewDoc.file_name} className={styles.browseBtn}>Download File</a>
                </div>
              )}
            </div>

            <div className={styles.modalFooter}>
              <span className={styles.docTime}>Uploaded: {new Date(previewDoc.uploaded_at).toLocaleString()}</span>
              <a href={previewDoc.file_data} download={previewDoc.file_name} className={styles.submitBtn} style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                <Download size={16} /> Download
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
