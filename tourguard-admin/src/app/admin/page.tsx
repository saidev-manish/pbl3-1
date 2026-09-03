'use client';

import { Settings, Users, Shield, Database, Lock, UserCheck, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useRole, ROLE_PERMISSIONS, UserRole } from '@/context/RoleContext';

export default function AdminSettings() {
  const { role, setRole, hasPermission } = useRole();
  const [officers, setOfficers] = useState([
    { id: 1, name: 'Officer Vikram Singh', email: 'vikram.police@tourguard.gov.in', role: 'POLICE_AUTHORITY', status: 'Active' },
    { id: 2, name: 'Dr. Ananya Roy', email: 'ananya.health@tourguard.gov.in', role: 'MEDICAL_AUTHORITY', status: 'Active' },
    { id: 3, name: 'Inspector Rajesh Kumar', email: 'rajesh.kyc@tourguard.gov.in', role: 'VERIFICATION_OFFICER', status: 'Active' },
    { id: 4, name: 'System Administrator', email: 'admin@tourguard.gov.in', role: 'SUPER_ADMIN', status: 'Active' }
  ]);

  const [newOfficerName, setNewOfficerName] = useState('');
  const [newOfficerEmail, setNewOfficerEmail] = useState('');
  const [newOfficerRole, setNewOfficerRole] = useState<UserRole>('VERIFICATION_OFFICER');

  const handleAddOfficer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfficerName || !newOfficerEmail) return;
    const newOfficer = {
      id: Date.now(),
      name: newOfficerName,
      email: newOfficerEmail,
      role: newOfficerRole,
      status: 'Active'
    };
    setOfficers([...officers, newOfficer]);
    setNewOfficerName('');
    setNewOfficerEmail('');
    alert(`Added new ${newOfficerRole} officer successfully!`);
  };

  if (role !== 'SUPER_ADMIN') {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem', maxWidth: '600px', margin: '2rem auto' }}>
        <Lock size={48} color="var(--danger)" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.25rem', color: 'var(--danger)', marginBottom: '0.5rem' }}>Access Restricted: Super Admin Only</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Your current active role is <strong>{role.replace('_', ' ')}</strong>. You must be in <strong>SUPER_ADMIN</strong> mode to manage officers, permissions, and system configuration.
        </p>
        <button className="btn btn-primary" onClick={() => setRole('SUPER_ADMIN')}>
          Switch to SUPER_ADMIN Role
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>SUPER ADMIN - System & Role Management</h1>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Manage officers, permissions matrix, and global system configuration.</div>
        </div>
        <span className="badge badge-success" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
          <ShieldCheck size={14} style={{ marginRight: '4px' }} /> SUPER_ADMIN ACTIVE
        </span>
      </div>
      
      <div className="grid-cols-2" style={{ marginBottom: '2rem' }}>
        {/* Manage Officers */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={20} color="var(--primary)" /> Manage Authority Officers & Responders
          </h2>

          <form onSubmit={handleAddOfficer} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', background: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Officer Name" 
              value={newOfficerName} 
              onChange={(e) => setNewOfficerName(e.target.value)} 
              required 
            />
            <input 
              type="email" 
              className="input-field" 
              placeholder="Officer Email" 
              value={newOfficerEmail} 
              onChange={(e) => setNewOfficerEmail(e.target.value)} 
              required 
            />
            <select 
              className="input-field" 
              value={newOfficerRole} 
              onChange={(e) => setNewOfficerRole(e.target.value as UserRole)}
              style={{ width: '220px' }}
            >
              <option value="VERIFICATION_OFFICER">VERIFICATION_OFFICER</option>
              <option value="POLICE_AUTHORITY">POLICE_AUTHORITY</option>
              <option value="MEDICAL_AUTHORITY">MEDICAL_AUTHORITY</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
            <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>+ Add Officer</button>
          </form>

          <table className="data-table">
            <thead>
              <tr>
                <th>Officer Name</th>
                <th>Official Email</th>
                <th>Assigned Role</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {officers.map((off) => (
                <tr key={off.id}>
                  <td style={{ fontWeight: 600 }}>{off.name}</td>
                  <td>{off.email}</td>
                  <td><span className="badge" style={{ background: '#eff6ff', color: '#1e40af' }}>{off.role}</span></td>
                  <td><span className="badge badge-success">{off.status}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setRole(off.role as UserRole)}>
                      Switch Role
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Role Permissions Matrix */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={20} color="var(--primary)" /> Role Permissions Matrix
          </h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>User Role</th>
                <th>Primary Responsibilities</th>
                <th>Granted Permissions</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(ROLE_PERMISSIONS).map(([roleKey, perms]) => (
                <tr key={roleKey}>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{roleKey}</td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {roleKey === 'SUPER_ADMIN' && 'Manage officers, manage permissions, system config & audit logs'}
                    {roleKey === 'VERIFICATION_OFFICER' && 'View uploaded identity documents, approve/reject & add verification notes'}
                    {roleKey === 'POLICE_AUTHORITY' && 'Access verified identity records, missing persons & emergency information'}
                    {roleKey === 'MEDICAL_AUTHORITY' && 'Access verified identity & emergency health/medical information'}
                    {roleKey === 'TOURIST' && 'Upload documents, view verification status, download Digital ID & QR code'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                      {perms.map(p => (
                        <span key={p} className="badge" style={{ fontSize: '0.7rem', background: '#f3f4f6', color: '#374151' }}>
                          <CheckCircle2 size={10} style={{ marginRight: '2px', color: 'var(--success)' }} /> {p}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* System Configuration */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Database size={20} color="var(--primary)" /> System Configuration & AI Engine Setup
          </h2>
          <div className="grid-cols-2">
             <div style={{ border: '1px solid var(--border)', padding: '1.5rem', borderRadius: '0.5rem' }}>
                <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>AI Verification & Risk Engine</h3>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Configure thresholds and parameters for automated risk alerts.</div>
                <button className="btn btn-primary">Configure Engine</button>
             </div>
             <div style={{ border: '1px solid var(--border)', padding: '1.5rem', borderRadius: '0.5rem' }}>
                <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>DigiLocker & KYC Provider API</h3>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Manage connections to external identity verification services.</div>
                <button className="btn btn-primary">Manage API Keys</button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
