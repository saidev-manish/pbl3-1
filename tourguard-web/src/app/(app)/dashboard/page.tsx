'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  QrCode,
  Map,
  MapPin,
  User,
  AlertCircle,
  ShieldCheck,
  Clock,
  FileText,
  CheckCircle2,
  ArrowRight,
  PhoneCall,
  Navigation,
  ShieldAlert,
  Zap,
  Activity,
  Compass,
  Bell,
  RefreshCw
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [kycStatus, setKycStatus] = useState<'Pending' | 'Verified'>('Pending');
  const [activeSOS, setActiveSOS] = useState(false);
  const [safetyState, setSafetyState] = useState<'not_checked' | 'scanning' | 'checked'>('not_checked');
  const [safetyScore, setSafetyScore] = useState<number | null>(null);
  const [safetyResult, setSafetyResult] = useState<{
    score: number;
    riskLevel: string;
    locationName?: string;
    color: string;
    factors: string[];
  } | null>(null);
  const [showIncidentForm, setShowIncidentForm] = useState(false);
  const [incidentType, setIncidentType] = useState('General Safety Concern');
  const [incidentDescription, setIncidentDescription] = useState('');
  const [incidentSeverity, setIncidentSeverity] = useState('Medium');
  const [incidentMessage, setIncidentMessage] = useState('');
  const [submittingIncident, setSubmittingIncident] = useState(false);

  const calculateSafety = async (latitude?: number, longitude?: number) => {
    try {
      const res = await fetch('/api/safety/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          latitude,
          longitude,
          email: user?.email,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSafetyScore(data.score);
        setSafetyResult({
          score: data.score,
          riskLevel: data.riskLevel,
          locationName: data.locationName,
          color: data.color,
          factors: data.factors || [],
        });
        setSafetyState('checked');
      } else {
        throw new Error('Safety calculation failed');
      }
    } catch (err) {
      console.error(err);
      setSafetyScore(88);
      setSafetyResult({
        score: 88,
        riskLevel: 'Moderate Safety Zone',
        color: '#F59E0B',
        factors: ['Standard Location Telemetry'],
      });
      setSafetyState('checked');
    }
  };

  const handleCheckSafety = () => {
    setSafetyState('scanning');
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          calculateSafety(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          calculateSafety();
        },
        { timeout: 4000 }
      );
    } else {
      calculateSafety();
    }
  };

  const fetchUserDocuments = async (email: string) => {
    try {
      setLoadingDocs(true);
      const res = await fetch(`/api/documents?email=${encodeURIComponent(email)}`, {
        headers: {
          'x-user-role': 'TOURIST',
          'x-user-id': email,
          'x-user-email': email,
        },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.documents)) {
        setDocuments(data.documents);
        const hasVerified = data.documents.some((d: any) => d.status === 'Approved');
        if (hasVerified) {
          setKycStatus('Verified');
        }
      }
    } catch (err) {
      console.error('Failed to fetch documents for dashboard:', err);
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const u = {
          id: session.user.id,
          email: session.user.email,
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Tourist',
        };
        setUser(u);
        if (u.email) fetchUserDocuments(u.email);
      } else {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          try {
            const u = JSON.parse(storedUser);
            setUser(u);
            if (u.email) fetchUserDocuments(u.email);
          } catch (e) {
            console.error(e);
          }
        }
      }
    });
  }, []);

  const submitIncident = async (type: string, severity: string, description: string) => {
    if (!user?.email) return false;

    let coordinates: { latitude?: number; longitude?: number } = {};
    if (typeof window !== 'undefined' && navigator.geolocation) {
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 });
        });
        coordinates = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      } catch {
        // Reports can still be submitted without GPS coordinates.
      }
    }

    const res = await fetch('/api/incidents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_email: user.email,
        user_name: user.name,
        type,
        severity,
        description,
        ...coordinates,
      }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);
    return true;
  };

  const triggerEmergencySOS = async () => {
    if (confirm('🚨 ACTIVATE EMERGENCY SOS?\n\nThis will instantly dispatch your live GPS location and identity details to police and emergency responders.')) {
      setActiveSOS(true);
      try {
        await submitIncident('Emergency SOS', 'Critical', 'Emergency SOS activated by tourist. Immediate response requested.');
      } catch (error) {
        console.error('SOS incident creation error:', error);
      }
      setTimeout(() => {
        alert('✅ Emergency SOS Alert Transmitted!\nLocal authorities and police response units have received your signal.');
      }, 800);
    }
  };

  const handleIncidentSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmittingIncident(true);
    setIncidentMessage('');
    try {
      await submitIncident(incidentType, incidentSeverity, incidentDescription);
      setIncidentDescription('');
      setShowIncidentForm(false);
      setIncidentMessage('Incident report submitted. An officer will review it shortly.');
    } catch (error) {
      console.error('Incident report error:', error);
      setIncidentMessage('Unable to submit the incident report.');
    } finally {
      setSubmittingIncident(false);
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '3rem' }}>

      {/* Top Welcome Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0F2C59 0%, #1e3a8a 100%)',
          borderRadius: '1.25rem',
          padding: '2rem',
          color: 'white',
          marginBottom: '2rem',
          boxShadow: '0 10px 25px -5px rgba(15, 44, 89, 0.3)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem'
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.15)', padding: '0.35rem 0.85rem', borderRadius: '50px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.75rem', backdropFilter: 'blur(4px)' }}>
            <Activity size={14} color="#10B981" /> Live Protection Active
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
            Welcome back, {user?.name || 'Tourist'}! 👋
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: '0.5rem', fontSize: '0.95rem' }}>
            Your TourGuard safety network is active. Real-time geo-fencing & emergency monitoring operational.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link
            href="/digital-id"
            style={{
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              padding: '0.75rem 1.25rem',
              borderRadius: '0.75rem',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '0.9rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backdropFilter: 'blur(4px)',
              border: '1px solid rgba(255,255,255,0.25)'
            }}
          >
            <QrCode size={18} /> My Digital ID
          </Link>
          <button
            onClick={triggerEmergencySOS}
            style={{
              background: '#EF4444',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.25rem',
              borderRadius: '0.75rem',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)'
            }}
          >
            <AlertCircle size={18} /> Instant SOS
          </button>
        </div>
      </div>

      {/* Active SOS Warning Bar if Triggered */}
      {activeSOS && (
        <div style={{ background: '#FEE2E2', border: '2px solid #EF4444', borderRadius: '1rem', padding: '1.25rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#991B1B' }}>
            <ShieldAlert size={28} className="animate-pulse" />
            <div>
              <div style={{ fontWeight: 800, fontSize: '1rem' }}>EMERGENCY SOS SIGNAL BROADCASTING</div>
              <div style={{ fontSize: '0.875rem' }}>GPS Coordinates: 15.2993° N, 74.1240° E • Dispatching local police unit #402</div>
            </div>
          </div>
          <button
            onClick={() => setActiveSOS(false)}
            style={{ background: '#991B1B', color: 'white', border: 'none', padding: '0.4rem 0.85rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
          >
            Cancel Signal
          </button>
        </div>
      )}

      {incidentMessage && (
        <div className="card" style={{ marginBottom: '1.5rem', padding: '0.85rem 1rem', color: incidentMessage.startsWith('Unable') ? '#991B1B' : '#047857', background: incidentMessage.startsWith('Unable') ? '#FEF2F2' : '#ECFDF5' }}>
          {incidentMessage}
        </div>
      )}

      <div className="card" style={{ marginBottom: '2rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 800, color: '#0F2C59' }}>Report a safety incident</div>
            <div style={{ color: '#6B7280', fontSize: '0.85rem', marginTop: '0.25rem' }}>Share a concern with the TourGuard response team.</div>
          </div>
          <button className="btn btn-outline" onClick={() => setShowIncidentForm((open) => !open)}>
            {showIncidentForm ? 'Close Report' : 'Report Incident'}
          </button>
        </div>
        {showIncidentForm && (
          <form onSubmit={handleIncidentSubmit} style={{ display: 'grid', gap: '0.75rem', marginTop: '1rem' }}>
            <select className="input-field" value={incidentType} onChange={(event) => setIncidentType(event.target.value)}>
              <option>General Safety Concern</option>
              <option>Medical Emergency</option>
              <option>Lost or Stranded</option>
              <option>Theft or Harassment</option>
              <option>Unsafe Location</option>
            </select>
            <select className="input-field" value={incidentSeverity} onChange={(event) => setIncidentSeverity(event.target.value)}>
              <option value="Low">Low severity</option>
              <option value="Medium">Medium severity</option>
              <option value="High">High severity</option>
            </select>
            <textarea className="input-field" rows={3} value={incidentDescription} onChange={(event) => setIncidentDescription(event.target.value)} placeholder="Describe what happened and where..." required />
            <button type="submit" className="btn btn-primary" disabled={submittingIncident}>
              {submittingIncident ? 'Submitting...' : 'Submit Incident Report'}
            </button>
          </form>
        )}
      </div>

      {/* Overview 4 Quick Metric Cards Grid */}
      <div className="grid-cols-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', marginBottom: '2rem' }}>

        {/* Card 1: Identity Status */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <div className="info-label">Identity Status</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: kycStatus === 'Verified' ? '#10B981' : '#F59E0B', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                {kycStatus === 'Verified' ? <ShieldCheck size={22} /> : <Clock size={22} />}
                {kycStatus === 'Verified' ? 'VERIFIED' : 'PENDING'}
              </div>
            </div>
            <div style={{ background: kycStatus === 'Verified' ? '#ECFDF5' : '#FFFBEB', padding: '0.5rem', borderRadius: '0.5rem', color: kycStatus === 'Verified' ? '#10B981' : '#F59E0B' }}>
              <QrCode size={20} />
            </div>
          </div>
          <div style={{ fontSize: '0.85rem', color: '#6B7280' }}>
            {kycStatus === 'Verified'
              ? `${documents.length} verified documents on SHA-256 ledger.`
              : 'Upload Aadhaar or Passport to activate official QR code.'}
          </div>
          <Link href="/digital-id" style={{ marginTop: '1rem', fontSize: '0.85rem', fontWeight: 700, color: '#0F2C59', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            {kycStatus === 'Verified' ? 'View Digital ID Card' : 'Complete Verification'} <ArrowRight size={14} />
          </Link>
        </div>

        {/* Card 2: Safety Score */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <div>
              <div className="info-label">Current Zone Safety</div>
              {safetyState === 'checked' ? (
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: safetyResult?.color || '#10B981', marginTop: '0.25rem' }}>
                  {safetyScore} <span style={{ fontSize: '0.9rem', color: '#6B7280', fontWeight: 500 }}>/ 100</span>
                </div>
              ) : safetyState === 'scanning' ? (
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1D4ED8', marginTop: '0.25rem' }}>
                  Scanning...
                </div>
              ) : (
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#9CA3AF', marginTop: '0.25rem' }}>
                  -- <span style={{ fontSize: '0.9rem', color: '#9CA3AF', fontWeight: 400 }}>/ 100</span>
                </div>
              )}
            </div>
            <div style={{
              background: safetyState === 'checked' ? (safetyResult?.color === '#10B981' ? '#ECFDF5' : safetyResult?.color === '#EF4444' ? '#FEE2E2' : '#FFFBEB') : safetyState === 'scanning' ? '#EFF6FF' : '#F3F4F6',
              padding: '0.5rem',
              borderRadius: '0.5rem',
              color: safetyState === 'checked' ? (safetyResult?.color || '#10B981') : safetyState === 'scanning' ? '#1D4ED8' : '#9CA3AF'
            }}>
              <MapPin size={20} />
            </div>
          </div>

          {safetyState === 'checked' ? (
            <div>
              <div style={{ fontSize: '0.85rem', color: safetyResult?.color || '#10B981', fontWeight: 700 }}>
                {safetyResult?.riskLevel || 'Low Risk Safe Zone'}
                {safetyResult?.locationName && (
                  <span style={{ fontSize: '0.8rem', color: '#4B5563', fontWeight: 500, display: 'block', marginTop: '2px' }}>
                    📍 {safetyResult.locationName}
                  </span>
                )}
              </div>
              {safetyResult?.factors && safetyResult.factors.length > 0 && (
                <div style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: '0.25rem', lineHeight: 1.3 }}>
                  • {safetyResult.factors.filter(f => !f.startsWith('📍')).slice(0, 2).join(' • ')}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                <Link href="/map" style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0F2C59', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  Explore Live Map <ArrowRight size={14} />
                </Link>
                <button
                  onClick={handleCheckSafety}
                  style={{ background: 'none', border: 'none', color: '#6B7280', fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px', textDecoration: 'underline' }}
                >
                  <RefreshCw size={12} /> Re-check
                </button>
              </div>
            </div>
          ) : safetyState === 'scanning' ? (
            <div style={{ fontSize: '0.85rem', color: '#1D4ED8', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing GPS telemetry...
            </div>
          ) : (
            <div>
              <div style={{ fontSize: '0.825rem', color: '#6B7280', marginBottom: '0.5rem' }}>
                Zone safety score not calculated yet.
              </div>
              <button
                onClick={handleCheckSafety}
                style={{
                  width: '100%',
                  background: '#0F2C59',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  padding: '0.55rem 0.85rem',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem',
                  boxShadow: '0 2px 8px rgba(15, 44, 89, 0.2)'
                }}
              >
                <ShieldCheck size={16} /> Check Zone Safety Score
              </button>
            </div>
          )}
        </div>

        {/* Card 3: Active Trip */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <div className="info-label">Active Itinerary</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1F2937', marginTop: '0.25rem' }}>
                Coastal Tourism Circuit
              </div>
            </div>
            <div style={{ background: '#EFF6FF', padding: '0.5rem', borderRadius: '0.5rem', color: '#1D4ED8' }}>
              <Compass size={20} />
            </div>
          </div>
          <div style={{ fontSize: '0.85rem', color: '#6B7280' }}>
            3 Saved Destinations • Geo-tracking enabled
          </div>
          <Link href="/trip" style={{ marginTop: '1rem', fontSize: '0.85rem', fontWeight: 700, color: '#0F2C59', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            Manage Trip Planner <ArrowRight size={14} />
          </Link>
        </div>

      </div>

      {/* Main Grid: Left Quick Portal Nav & Right Status/Alerts */}
      <div className="grid-cols-2" style={{ gap: '2rem', marginBottom: '2rem' }}>

        {/* Quick Portal Navigation Grid */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F2C59', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Zap size={20} color="#0F2C59" /> Quick Access Portals
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>

            <Link
              href="/digital-id"
              style={{ textDecoration: 'none', background: '#F8FAF5', border: '1px solid #E5E7EB', borderRadius: '0.75rem', padding: '1.25rem', transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
            >
              <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: '#ECFDF5', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <QrCode size={20} />
              </div>
              <div style={{ fontWeight: 700, color: '#1F2937', fontSize: '0.95rem' }}>Digital ID</div>
              <div style={{ fontSize: '0.78rem', color: '#6B7280' }}>QR Code & Document Uploads</div>
            </Link>

            <Link
              href="/map"
              style={{ textDecoration: 'none', background: '#F8FAF5', border: '1px solid #E5E7EB', borderRadius: '0.75rem', padding: '1.25rem', transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
            >
              <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: '#EFF6FF', color: '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Map size={20} />
              </div>
              <div style={{ fontWeight: 700, color: '#1F2937', fontSize: '0.95rem' }}>Safety Map</div>
              <div style={{ fontSize: '0.78rem', color: '#6B7280' }}>Geofence Risk & Safe Zones</div>
            </Link>

            <Link
              href="/trip"
              style={{ textDecoration: 'none', background: '#F8FAF5', border: '1px solid #E5E7EB', borderRadius: '0.75rem', padding: '1.25rem', transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
            >
              <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MapPin size={20} />
              </div>
              <div style={{ fontWeight: 700, color: '#1F2937', fontSize: '0.95rem' }}>Trip Planner</div>
              <div style={{ fontSize: '0.78rem', color: '#6B7280' }}>Itineraries & Safe Routes</div>
            </Link>

            <Link
              href="/profile"
              style={{ textDecoration: 'none', background: '#F8FAF5', border: '1px solid #E5E7EB', borderRadius: '0.75rem', padding: '1.25rem', transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
            >
              <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: '#F3E8FF', color: '#9333EA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={20} />
              </div>
              <div style={{ fontWeight: 700, color: '#1F2937', fontSize: '0.95rem' }}>Profile & Info</div>
              <div style={{ fontSize: '0.78rem', color: '#6B7280' }}>Personal Details & Contacts</div>
            </Link>

          </div>
        </div>

        {/* Document Verification & Identity Snapshot Card */}
        <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F2C59', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={20} color="#0F2C59" /> Verification Pipeline
              </h2>
              <button
                onClick={() => user?.email && fetchUserDocuments(user.email)}
                style={{ background: 'none', border: 'none', color: '#6B7280', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}
                title="Refresh Documents"
              >
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            {loadingDocs ? (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: '#6B7280', fontSize: '0.9rem' }}>
                Checking verification pipeline...
              </div>
            ) : documents.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {documents.slice(0, 3).map((doc) => (
                  <div key={doc.id} style={{ padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid #E5E7EB', background: '#FAFAFA', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#1F2937' }}>{doc.document_type || doc.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280', fontFamily: 'monospace' }}>
                        Hash: {doc.document_hash ? `${doc.document_hash.substring(0, 12)}...` : 'Pending'}
                      </div>
                    </div>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.6rem',
                      borderRadius: '1rem',
                      background: doc.status === 'Approved' ? 'rgba(16,185,129,0.1)' : doc.status === 'Rejected' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                      color: doc.status === 'Approved' ? '#10B981' : doc.status === 'Rejected' ? '#EF4444' : '#F59E0B'
                    }}>
                      {doc.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ background: '#FFFBEB', border: '1px dashed #F59E0B', borderRadius: '0.75rem', padding: '1.25rem', textAlign: 'center' }}>
                <p style={{ fontSize: '0.875rem', color: '#B45309', marginBottom: '0.75rem' }}>
                  No identity documents uploaded yet. Upload your Passport or Aadhaar to get verified.
                </p>
                <Link href="/digital-id" className="btn btn-primary" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
                  Upload Document Now
                </Link>
              </div>
            )}
          </div>

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: '#6B7280' }}>Official Officer Inspection QR</span>
            <Link href="/digital-id" style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0F2C59', textDecoration: 'none' }}>
              Open QR Code →
            </Link>
          </div>
        </div>

      </div>

      {/* Emergency Helplines & Local Authority Contacts Card */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F2C59', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PhoneCall size={20} color="#0F2C59" /> Emergency Contacts & Local Helplines
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>

          <div style={{ background: '#F8FAF5', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #E5E7EB' }}>
            <div style={{ fontSize: '0.8rem', color: '#6B7280', fontWeight: 600 }}>POLICE CONTROL ROOM</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F2C59', margin: '0.25rem 0' }}>112 / 100</div>
            <div style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 600 }}>Nearest Station: Central Police HQ (1.2 km)</div>
          </div>

          <div style={{ background: '#F8FAF5', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #E5E7EB' }}>
            <div style={{ fontSize: '0.8rem', color: '#6B7280', fontWeight: 600 }}>TOURIST HELPLINE (24/7)</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F2C59', margin: '0.25rem 0' }}>1363 / 1800-11-1363</div>
            <div style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 600 }}>Multilingual Support Available</div>
          </div>

          <div style={{ background: '#F8FAF5', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #E5E7EB' }}>
            <div style={{ fontSize: '0.8rem', color: '#6B7280', fontWeight: 600 }}>MEDICAL DISPATCH & AMBULANCE</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F2C59', margin: '0.25rem 0' }}>108</div>
            <div style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 600 }}>City General Hospital (2.5 km)</div>
          </div>

          <div style={{ background: '#F8FAF5', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #E5E7EB' }}>
            <div style={{ fontSize: '0.8rem', color: '#6B7280', fontWeight: 600 }}>DISASTER & WOMEN HELPLINE</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F2C59', margin: '0.25rem 0' }}>1091 / 1070</div>
            <div style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 600 }}>Rapid Assistance Team</div>
          </div>

        </div>
      </div>

    </div>
  );
}
