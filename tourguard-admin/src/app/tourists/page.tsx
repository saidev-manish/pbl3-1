'use client';

import { Search, ShieldCheck, UserSearch, FileText, CheckCircle2, Clock, XCircle, AlertCircle, RefreshCw, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

interface UserRecord {
  id: number;
  name: string;
  email: string;
  role: string;
  provider: string;
  login_time: string;
  doc_count: number;
  doc_types: string;
  doc_status: string;
  badge_type: string;
  has_uploaded: boolean;
}

export default function Tourists() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/users${searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : ''}`, {
        cache: 'no-store'
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error('Fetch users error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchQuery]);

  const handleDeleteUser = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete user "${name}" from the database?`)) return;
    try {
      const res = await fetch(`/api/users?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        alert(data.message || 'User deleted successfully.');
        fetchUsers();
      } else {
        alert(data.error || 'Failed to delete user.');
      }
    } catch (err) {
      console.error('Delete user error:', err);
    }
  };

  const handlePurgeAllUsers = async () => {
    if (!confirm('⚠️ WARNING: Are you sure you want to purge ALL registered user records from the database?')) return;
    try {
      const res = await fetch(`/api/users?purge=all`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        alert(data.message || 'All user records purged.');
        fetchUsers();
      } else {
        alert(data.error || 'Failed to purge users.');
      }
    } catch (err) {
      console.error('Purge users error:', err);
    }
  };

  const totalUsers = users.length;
  const uploadedUsersCount = users.filter(u => u.has_uploaded).length;
  const notUploadedCount = users.filter(u => !u.has_uploaded).length;
  const approvedCount = users.filter(u => u.doc_status.includes('Approved')).length;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Registered Users & Document Upload Status</h1>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Real-time track of user logins and their identity document verification state.
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-outline" onClick={fetchUsers}>
            <RefreshCw size={16} /> Sync Users
          </button>
          {users.length > 0 && (
            <button className="btn btn-outline" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={handlePurgeAllUsers}>
              <Trash2 size={16} /> Clear All Users
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid-cols-4" style={{ marginBottom: '2rem' }}>
        <div className="card">
          <div className="stat-label">Total Logged In Users</div>
          <div className="stat-value">{totalUsers}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>Recorded in database</div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid var(--success)' }}>
          <div className="stat-label">Documents Approved</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{approvedCount}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--success)', marginTop: '0.4rem' }}>Verified digital IDs</div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div className="stat-label">Has Uploaded Docs</div>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>{uploadedUsersCount}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>Submitted for review</div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid var(--danger)' }}>
          <div className="stat-label">Documents Not Uploaded</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{notUploadedCount}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--danger)', marginTop: '0.4rem' }}>Pending user upload</div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="input-field" 
              placeholder="Search by User Name, Email Address, or Assigned Role..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '2.5rem' }} 
            />
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading logged in user records...</div>
        ) : users.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No logged in user records found in database.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>User / Account Name</th>
                <th>Assigned Role</th>
                <th>Login / Joined Date</th>
                <th>Doc Upload Status</th>
                <th>Uploaded Document Types</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{u.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email} ({u.provider})</div>
                  </td>

                  <td>
                    <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8', fontWeight: 600 }}>
                      {u.role}
                    </span>
                  </td>

                  <td style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                    {u.login_time ? new Date(u.login_time).toLocaleString() : 'Recently'}
                  </td>

                  <td>
                    <span className={`badge ${
                      u.doc_status.includes('Approved') ? 'badge-success' :
                      u.doc_status.includes('Pending') ? 'badge-warning' :
                      u.has_uploaded ? 'badge-primary' : 'badge-danger'
                    }`} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      {u.doc_status.includes('Approved') && <CheckCircle2 size={12} />}
                      {u.doc_status.includes('Pending') && <Clock size={12} />}
                      {!u.has_uploaded && <XCircle size={12} />}
                      {u.doc_status}
                    </span>
                  </td>

                  <td>
                    <div style={{ fontSize: '0.8rem', color: '#334155' }}>
                      {u.doc_types}
                    </div>
                    {u.doc_count > 0 && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {u.doc_count} document{u.doc_count > 1 ? 's' : ''} uploaded
                      </div>
                    )}
                  </td>

                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                      <Link href="/verify" className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                        <FileText size={14} style={{ marginRight: '4px' }} /> Verify Docs
                      </Link>
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                        onClick={() => handleDeleteUser(u.id, u.name)}
                        title="Delete User Record"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
