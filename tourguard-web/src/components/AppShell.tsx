'use client';

import { useState } from 'react';
import { Home, Map, MapPin, QrCode, User, AlertCircle, Menu, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AuthGuard from '@/components/AuthGuard';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  return (
    <AuthGuard>
      <div className="app-container">
        <div className="mobile-header">
          <div className="brand" style={{ marginBottom: 0 }}>
            <ShieldIcon /> TOURGUARD
          </div>
          <button type="button" className="menu-toggle" onClick={() => setSidebarOpen((open) => !open)}>
            <Menu size={24} />
          </button>
        </div>

        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldIcon /> TOURGUARD
          </div>

          <nav style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <Link href="/dashboard" prefetch className={`nav-item ${pathname === '/dashboard' || pathname === '/' ? 'active' : ''}`}>
              <LayoutDashboard size={20} /> Dashboard
            </Link>
            <Link href="/digital-id" prefetch className={`nav-item ${pathname === '/digital-id' ? 'active' : ''}`}>
              <QrCode size={20} /> Digital ID
            </Link>
            <Link href="/map" prefetch className={`nav-item ${pathname === '/map' ? 'active' : ''}`}>
              <Map size={20} /> Safety Map
            </Link>
            <Link href="/trip" prefetch className={`nav-item ${pathname === '/trip' ? 'active' : ''}`}>
              <MapPin size={20} /> Trip Planner
            </Link>
            <Link href="/profile" prefetch className={`nav-item ${pathname === '/profile' ? 'active' : ''}`}>
              <User size={20} /> Profile
            </Link>
            <Link href="/" className="nav-item" style={{ marginTop: 'auto' }}>
              <Home size={20} /> Public Landing
            </Link>

            <button type="button" className="sos-nav-button">
              <AlertCircle size={24} />
              EMERGENCY SOS
            </button>
          </nav>
        </aside>

        <main className="main-content">{children}</main>
      </div>
    </AuthGuard>
  );
}

function ShieldIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#10B981' }}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
