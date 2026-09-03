'use client';

import { useEffect, useState } from 'react';
import { FileText, Search, Filter, ShieldAlert, CheckCircle, XCircle, RefreshCw, Download } from 'lucide-react';

export default function AuditLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedLog, setSelectedLog] = useState<any | null>(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      let url = `/api/audit-logs?search=${encodeURIComponent(search)}`;
      if (statusFilter !== 'All') {
        url += `&status=${statusFilter}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs);
      }
    } catch (err) {
      console.error('Fetch audit logs error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [statusFilter]);

  const handleExport = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(logs, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `tourguard_audit_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return (
          <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>
            <CheckCircle size={12} /> SUCCESS
          </span>
        );
      case 'DENIED':
        return (
          <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.6rem', fontSize: '0.75rem', backgroundColor: '#FEE2E2', color: '#DC2626' }}>
            <ShieldAlert size={12} /> RBAC DENIED
          </span>
        );
      default:
        return (
          <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>
            <XCircle size={12} /> {status}
          </span>
        );
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Security & System Audit Logs</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Real-time backend audit trail tracking RBAC checks, document pipelines, and QR verification events.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-outline" onClick={fetchLogs}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={handleExport}>
            <Download size={16} /> Export Logs JSON
          </button>
        </div>
      </div>

      <div className="card">
        {/* Filters and Search */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '11px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input-field"
              placeholder="Search logs by actor, action, resource, or details..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchLogs()}
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={16} color="var(--text-muted)" />
            <select
              className="input-field"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ width: '160px' }}
            >
              <option value="All">All Statuses</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="DENIED">RBAC DENIED</option>
              <option value="FAILED">FAILED</option>
            </select>
          </div>

          <button className="btn btn-primary" onClick={fetchLogs} style={{ height: '38px' }}>
            Filter Logs
          </button>
        </div>

        {/* Audit Log Table */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            Loading system audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            No audit log entries found.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Actor (Role)</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>Status</th>
                  <th>IP Address</th>
                  <th style={{ textAlign: 'right' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                      {log.user_id}
                      <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 500 }}>
                        {log.user_role}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                      <span
                        className="badge"
                        style={{
                          backgroundColor: log.action.includes('DENIED')
                            ? '#FEE2E2'
                            : log.action.includes('PIPELINE')
                            ? '#FEF3C7'
                            : '#DBEAFE',
                          color: log.action.includes('DENIED')
                            ? '#DC2626'
                            : log.action.includes('PIPELINE')
                            ? '#D97706'
                            : '#1D4ED8',
                          fontSize: '0.75rem',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '4px',
                        }}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                      {log.resource} {log.resource_id ? `#${log.resource_id}` : ''}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{getStatusBadge(log.status)}</td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {log.ip_address}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        className="btn btn-outline"
                        style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                        onClick={() => setSelectedLog(log)}
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspect Log Modal */}
      {selectedLog && (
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
          onClick={() => setSelectedLog(null)}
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
                <FileText size={20} color="var(--primary)" /> Audit Log Payload #{selectedLog.id}
              </h3>
              <button
                onClick={() => setSelectedLog(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '6px', fontSize: '0.875rem', marginBottom: '1rem' }}>
              <p style={{ margin: '0 0 0.5rem 0' }}><strong>Action:</strong> {selectedLog.action}</p>
              <p style={{ margin: '0 0 0.5rem 0' }}><strong>Actor:</strong> {selectedLog.user_id} ({selectedLog.user_role})</p>
              <p style={{ margin: '0 0 0.5rem 0' }}><strong>Resource:</strong> {selectedLog.resource} (ID: {selectedLog.resource_id || 'N/A'})</p>
              <p style={{ margin: '0 0 0.5rem 0' }}><strong>IP Address:</strong> {selectedLog.ip_address}</p>
              <p style={{ margin: '0 0 0.5rem 0' }}><strong>Timestamp:</strong> {new Date(selectedLog.timestamp).toLocaleString()}</p>
              <p style={{ margin: 0 }}><strong>Status:</strong> {selectedLog.status}</p>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontWeight: 600, display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                Event Payload Details (JSON)
              </label>
              <pre
                style={{
                  background: '#0F172A',
                  color: '#38BDF8',
                  padding: '1rem',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  maxHeight: '250px',
                  overflowY: 'auto',
                }}
              >
                {(() => {
                  try {
                    return JSON.stringify(JSON.parse(selectedLog.details), null, 2);
                  } catch {
                    return selectedLog.details || 'No additional payload';
                  }
                })()}
              </pre>
            </div>

            <div style={{ textAlign: 'right' }}>
              <button className="btn btn-primary" onClick={() => setSelectedLog(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
