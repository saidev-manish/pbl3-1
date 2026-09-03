'use client';

import { useState } from 'react';
import { LayoutDashboard, Map, AlertTriangle, Users, QrCode, MapPin, BrainCircuit, ShieldAlert, FileText, Settings, Shield, Stethoscope, UserCheck, ShieldAlert as ShieldIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './globals.css';
import { RoleProvider, useRole, UserRole } from '@/context/RoleContext';

const ROLES: { key: UserRole; label: string; description: string }[] = [
  { key: 'SUPER_ADMIN', label: 'Super Admin', description: 'Manage Officers, Permissions & Config' },
  { key: 'AUTHORITY_OFFICER', label: 'Authority Officer', description: 'Verify Documents, Tourist Info & Emergencies' },
  { key: 'VERIFICATION_OFFICER', label: 'Verification Officer', description: 'View Documents, Approve/Reject & Notes' },
  { key: 'POLICE_AUTHORITY', label: 'Police Authority', description: 'Access Verified ID & Emergency Info' },
  { key: 'MEDICAL_AUTHORITY', label: 'Medical Authority', description: 'Emergency Health & Medical Info' },
  { key: 'TOURIST', label: 'Tourist Mode (Preview)', description: 'User Portal View' }
];

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const { role, setRole, hasPermission } = useRole();
  const pathname = usePathname();

  const isNavItemVisible = (path: string) => {
    if (role === 'SUPER_ADMIN') return true;
    if (role === 'AUTHORITY_OFFICER') {
      return path === '/' || path === '/verify' || path === '/tourists' || path === '/incidents' || path === '/command-center' || path === '/ai-alerts';
    }
    if (role === 'VERIFICATION_OFFICER') {
      return path === '/' || path === '/verify';
    }
    if (role === 'POLICE_AUTHORITY') {
      return path === '/' || path === '/tourists' || path === '/incidents' || path === '/command-center' || path === '/ai-alerts';
    }
    if (role === 'MEDICAL_AUTHORITY') {
      return path === '/' || path === '/tourists' || path === '/incidents';
    }
    if (role === 'TOURIST') {
      return path === '/' || path === '/verify';
    }
    return true;
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <Shield size={24} color="var(--primary)" />
          TOURGUARD RBAC
        </div>
        <div style={{ padding: '0.75rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)' }}>
          <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Active Role</div>
          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
            {role.replace('_', ' ')}
          </div>
        </div>

        <nav className="sidebar-nav">
          {isNavItemVisible('/') && (
            <Link href="/" className={`nav-item ${pathname === '/' ? 'active' : ''}`}>
              <LayoutDashboard size={18} /> Dashboard
            </Link>
          )}
          {isNavItemVisible('/verify') && (
            <Link href="/verify" className={`nav-item ${pathname === '/verify' ? 'active' : ''}`}>
              <QrCode size={18} /> ID Verification
            </Link>
          )}
          {isNavItemVisible('/tourists') && (
            <Link href="/tourists" className={`nav-item ${pathname === '/tourists' ? 'active' : ''}`}>
              <Users size={18} /> Verified Identity
            </Link>
          )}
          {isNavItemVisible('/incidents') && (
            <Link href="/incidents" className={`nav-item ${pathname === '/incidents' ? 'active' : ''}`}>
              <AlertTriangle size={18} /> Emergency Info
            </Link>
          )}
          {isNavItemVisible('/command-center') && (
            <Link href="/command-center" className={`nav-item ${pathname === '/command-center' ? 'active' : ''}`}>
              <Map size={18} /> Command Center
            </Link>
          )}
          {isNavItemVisible('/geo-fence') && (
            <Link href="/geo-fence" className={`nav-item ${pathname === '/geo-fence' ? 'active' : ''}`}>
              <MapPin size={18} /> Geo-Fences
            </Link>
          )}
          {isNavItemVisible('/ai-alerts') && (
            <Link href="/ai-alerts" className={`nav-item ${pathname === '/ai-alerts' ? 'active' : ''}`}>
              <BrainCircuit size={18} /> AI Risk Alerts
            </Link>
          )}

          {role === 'SUPER_ADMIN' && (
            <>
              <div style={{ padding: '1rem 1rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, color: '#6B7280', marginTop: '1rem', letterSpacing: '0.05em' }}>SUPER ADMIN ONLY</div>
              <Link href="/admin" className={`nav-item ${pathname === '/admin' ? 'active' : ''}`}>
                <Settings size={18} /> Manage Officers & Config
              </Link>
              <Link href="/audit" className={`nav-item ${pathname === '/audit' ? 'active' : ''}`}>
                <FileText size={18} /> System Audit Logs
              </Link>
            </>
          )}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>Authority Terminal</span>
            <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '1rem', background: '#dbeafe', color: '#1e40af', fontWeight: 700 }}>
              RBAC PROTECTED
            </span>
          </div>

          <div className="role-switcher">
            <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Role Control:</span>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value as UserRole)}
              style={{ padding: '0.5rem 0.75rem', borderRadius: '0.375rem', border: '1px solid var(--primary)', fontWeight: 700, color: 'var(--primary)', cursor: 'pointer' }}
            >
              {ROLES.map(r => (
                <option key={r.key} value={r.key}>
                  🛡️ {r.label}
                </option>
              ))}
            </select>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: '1rem', fontWeight: 600 }}>
              {role.substring(0, 1)}
            </div>
          </div>
        </header>
        
        {/* Page Content */}
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <title>TourGuard Role-Based Authority Platform</title>
      </head>
      <body>
        <RoleProvider>
          <AdminLayoutInner>{children}</AdminLayoutInner>
        </RoleProvider>
      </body>
    </html>
  );
}
