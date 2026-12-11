'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navigation, Share2, MapPin, Loader2, Copy, CheckCircle2, Radio, ShieldAlert, AlertTriangle, Siren, HeartPulse, Flame, Pill } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  getCurrentPosition,
  watchPosition,
  buildMapEmbedUrl,
  buildGoogleMapsUrl,
  formatCoordinates,
  reverseGeocode,
  GeoPosition,
} from '@/lib/geolocation';

interface SharedLocation {
  user_name?: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  share_token?: string;
  shared_at?: string;
}

interface NearbySafetyPlace {
  name: string;
  category: 'Restricted' | 'Danger';
  reason: string;
  distanceMeters: number;
  latitude: number;
  longitude: number;
}

interface NearbyEmergencyService {
  name: string;
  category: 'Police' | 'Hospital' | 'Fire Station' | 'Pharmacy';
  distanceMeters: number;
  latitude: number;
  longitude: number;
}

export default function MapPageContent() {
  const searchParams = useSearchParams();
  const shareToken = searchParams.get('share');

  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const [position, setPosition] = useState<GeoPosition | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [liveTracking, setLiveTracking] = useState(false);
  const [activeShare, setActiveShare] = useState<SharedLocation | null>(null);
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState<'self' | 'shared'>('self');
  const [nearbySafetyPlaces, setNearbySafetyPlaces] = useState<NearbySafetyPlace[]>([]);
  const [checkingSafety, setCheckingSafety] = useState(false);
  const [nearbyEmergencyServices, setNearbyEmergencyServices] = useState<NearbyEmergencyService[]>([]);

  const loadSharedByToken = useCallback(async (token: string) => {
    const res = await fetch(`/api/locations/share?token=${encodeURIComponent(token)}`);
    const data = await res.json();
    if (data.success && data.share) {
      setActiveShare(data.share);
      setPosition({ latitude: data.share.latitude, longitude: data.share.longitude, accuracy: data.share.accuracy });
      setViewMode('shared');
    } else {
      setError('Shared location link is invalid or has expired.');
    }
  }, []);

  const loadActiveShare = useCallback(async (email: string) => {
    const res = await fetch(`/api/locations/share?email=${encodeURIComponent(email)}`);
    const data = await res.json();
    if (data.success && data.share) {
      setActiveShare(data.share);
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      setShareLink(`${origin}/map?share=${data.share.share_token}`);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      if (shareToken) {
        await loadSharedByToken(shareToken);
        setLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      let currentUser = session?.user?.email
        ? { email: session.user.email, name: session.user.user_metadata?.name || 'User' }
        : null;

      if (!currentUser) {
        const stored = localStorage.getItem('user');
        if (stored) currentUser = JSON.parse(stored);
      }

      if (currentUser?.email) {
        setUser(currentUser);
        await loadActiveShare(currentUser.email);
      }
      setLoading(false);
    };
    init();
  }, [shareToken, loadSharedByToken, loadActiveShare]);

  const checkNearbySafety = useCallback(async (pos: GeoPosition) => {
    setCheckingSafety(true);
    try {
      const res = await fetch('/api/safety/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: pos.latitude, longitude: pos.longitude, email: user?.email }),
      });
      const data = await res.json();
      if (data.success) {
        setNearbySafetyPlaces(data.nearbySafetyPlaces || []);
        setNearbyEmergencyServices(data.nearbyEmergencyServices || []);
      }
    } catch {
      // The map remains usable when the external place directory is unavailable.
    } finally {
      setCheckingSafety(false);
    }
  }, [user]);

  useEffect(() => {
    if (!liveTracking || viewMode === 'shared') return;

    const stop = watchPosition(
      (pos) => {
        setPosition(pos);
        reverseGeocode(pos.latitude, pos.longitude).then(setAddress);
        checkNearbySafety(pos);
      },
      (msg) => setError(msg)
    );

    return stop;
  }, [liveTracking, viewMode, checkNearbySafety]);

  const refreshLocation = async () => {
    setLocating(true);
    setError('');
    try {
      const pos = await getCurrentPosition();
      setPosition(pos);
      const resolved = await reverseGeocode(pos.latitude, pos.longitude);
      setAddress(resolved);
      await checkNearbySafety(pos);
    } catch (err) {
      console.error('Location refresh error:', err);
      setError('Could not get your location.');
    } finally {
      setLocating(false);
    }
  };

  const shareMyLocation = async () => {
    if (!user?.email) {
      setError('Please log in to share your location.');
      return;
    }

    setSharing(true);
    setError('');
    try {
      let pos = position;
      if (!pos) {
        pos = await getCurrentPosition();
        setPosition(pos);
      }

      const res = await fetch('/api/locations/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_email: user.email,
          user_name: user.name,
          latitude: pos.latitude,
          longitude: pos.longitude,
          accuracy: pos.accuracy,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      setActiveShare(data.share);
      const link = `${window.location.origin}/map?share=${data.share.share_token}`;
      setShareLink(link);

      if (navigator.share) {
        await navigator.share({
          title: 'My TourGuard Location',
          text: `${user.name} is sharing their live travel location with you.`,
          url: link,
        });
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        console.error('Location sharing error:', err);
        setError('Could not share your location.');
      }
    } finally {
      setSharing(false);
    }
  };

  const copyShareLink = async () => {
    if (!shareLink) return;
    await navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const stopSharing = async () => {
    if (!user?.email) return;
    await fetch(`/api/locations/share?email=${encodeURIComponent(user.email)}`, { method: 'DELETE' });
    setActiveShare(null);
    setShareLink('');
  };

  const displayLat = position?.latitude ?? 26.1445;
  const displayLng = position?.longitude ?? 91.7362;
  const mapUrl = buildMapEmbedUrl(displayLat, displayLng);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-light)' }}>
        <Loader2 size={18} className="spin" /> Loading map...
      </div>
    );
  }

  return (
    <div style={{ height: 'calc(100vh - 4rem)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem', color: 'var(--primary)' }}>Safety Map</h1>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>
            {viewMode === 'shared'
              ? `Viewing shared location${activeShare?.user_name ? ` from ${activeShare.user_name}` : ''}`
              : 'Track and share your live travel location'}
          </p>
        </div>

        {viewMode === 'self' && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={refreshLocation} disabled={locating} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              {locating ? <Loader2 size={16} className="spin" /> : <Navigation size={16} />}
              {locating ? 'Locating...' : 'My Location'}
            </button>
            <button
              className="btn btn-primary"
              onClick={shareMyLocation}
              disabled={sharing}
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
            >
              {sharing ? <Loader2 size={16} className="spin" /> : <Share2 size={16} />}
              {sharing ? 'Sharing...' : 'Share My Location'}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div style={{ marginBottom: '1rem', padding: '0.75rem 1rem', background: '#fef2f2', color: '#b91c1c', borderRadius: '0.5rem', border: '1px solid #fecaca' }}>
          {error}
        </div>
      )}

      <div style={{ flex: 1, backgroundColor: '#E5E7EB', borderRadius: '1rem', position: 'relative', overflow: 'hidden', minHeight: '420px' }}>
        <iframe
          title="TourGuard Map"
          src={mapUrl}
          style={{ width: '100%', height: '100%', border: 0 }}
          loading="lazy"
        />

        {position && (
          <div className="card" style={{ position: 'absolute', top: '1rem', left: '1rem', padding: '1rem', maxWidth: '280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              <MapPin size={16} color="var(--primary)" />
              {viewMode === 'shared' ? 'Shared Location' : 'Your Location'}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginBottom: '0.35rem' }}>
              {formatCoordinates(position.latitude, position.longitude)}
            </div>
            {address && (
              <div style={{ fontSize: '0.8rem', color: 'var(--text)', marginBottom: '0.5rem' }}>{address}</div>
            )}
            {position.accuracy != null && (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                Accuracy: ±{Math.round(position.accuracy)}m
              </div>
            )}
            <a
              href={buildGoogleMapsUrl(position.latitude, position.longitude)}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}
            >
              Open in Google Maps
            </a>
          </div>
        )}

        {viewMode === 'self' && activeShare && (
          <div className="card" style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '1rem', maxWidth: '300px', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#047857', marginBottom: '0.5rem' }}>
              <CheckCircle2 size={16} /> Location Shared
            </div>
            <div style={{ fontSize: '0.8rem', color: '#065f46', marginBottom: '0.75rem' }}>
              Authorities and contacts with your link can view your location.
            </div>
            {shareLink && (
              <button className="btn btn-outline" onClick={copyShareLink} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', marginBottom: '0.5rem' }}>
                {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                {copied ? 'Link Copied!' : 'Copy Share Link'}
              </button>
            )}
            <button className="btn btn-outline" onClick={stopSharing} style={{ width: '100%', color: 'var(--danger)', borderColor: 'var(--danger)' }}>
              Stop Sharing
            </button>
          </div>
        )}

        {viewMode === 'self' && position && (
          <div className="card" style={{ position: 'absolute', top: '1rem', right: activeShare ? '1rem' : 'auto', left: activeShare ? 'auto' : '1rem', marginTop: activeShare ? '13rem' : '15rem', padding: '1rem', width: 'min(310px, calc(100% - 2rem))', maxHeight: '240px', overflowY: 'auto', border: nearbySafetyPlaces.some((place) => place.category === 'Danger') ? '1px solid #fecaca' : '1px solid #fde68a' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, marginBottom: '0.35rem', color: '#92400e' }}>
              {nearbySafetyPlaces.some((place) => place.category === 'Danger') ? <AlertTriangle size={17} color="var(--danger)" /> : <ShieldAlert size={17} color="var(--warning)" />}
              Nearby Safety Notices
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginBottom: '0.65rem' }}>
              {checkingSafety ? 'Checking places within 5 km...' : nearbySafetyPlaces.length ? 'Stay alert near these mapped places:' : 'No mapped restricted or danger places found within 5 km.'}
            </div>
            {nearbySafetyPlaces.map((place) => (
              <a
                key={`${place.category}-${place.name}-${place.latitude}-${place.longitude}`}
                href={buildGoogleMapsUrl(place.latitude, place.longitude)}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'block', padding: '0.55rem 0', borderTop: '1px solid #e5e7eb', color: 'inherit', textDecoration: 'none' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.8rem', fontWeight: 700 }}>
                  <span>{place.name}</span>
                  <span style={{ whiteSpace: 'nowrap', color: place.category === 'Danger' ? 'var(--danger)' : '#b45309' }}>{place.category}</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', marginTop: '0.15rem' }}>{place.reason} · {place.distanceMeters < 1000 ? `${place.distanceMeters} m` : `${(place.distanceMeters / 1000).toFixed(1)} km`} away</div>
              </a>
            ))}
          </div>
        )}

        {viewMode === 'self' && (
          <div className="card" style={{ position: 'absolute', bottom: '1.5rem', left: '1.5rem', padding: '1rem', width: '220px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '0.75rem', fontSize: '0.875rem' }}>Live Tracking</div>
            <button
              className="btn btn-outline"
              onClick={() => {
                setLiveTracking(!liveTracking);
                if (!liveTracking && !position) refreshLocation();
              }}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', marginBottom: '0.75rem' }}
            >
              <Radio size={14} color={liveTracking ? 'var(--success)' : 'var(--text-light)'} />
              {liveTracking ? 'Tracking On' : 'Start Live Tracking'}
            </button>
            <div style={{ fontWeight: 'bold', marginBottom: '0.75rem', fontSize: '0.875rem' }}>Map Legend</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--success)' }} />
              <span style={{ fontSize: '0.875rem' }}>Safe Zone</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--warning)' }} />
              <span style={{ fontSize: '0.875rem' }}>Caution Zone</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--danger)' }} />
              <span style={{ fontSize: '0.875rem' }}>High Risk</span>
            </div>
          </div>
        )}

        {viewMode === 'self' && position && (
          <div className="card" style={{ position: 'absolute', bottom: '1.5rem', right: '1.5rem', padding: '1rem', width: 'min(330px, calc(100% - 2rem))', maxHeight: '280px', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--primary)' }}>
              <Siren size={17} /> Nearby Emergency Services
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginBottom: '0.65rem' }}>
              {checkingSafety ? 'Finding services within 5 km...' : nearbyEmergencyServices.length ? 'Tap a service for directions.' : 'No mapped emergency services found within 5 km.'}
            </div>
            {nearbyEmergencyServices.map((service) => {
              const ServiceIcon = service.category === 'Police' ? Siren : service.category === 'Hospital' ? HeartPulse : service.category === 'Fire Station' ? Flame : Pill;
              return (
                <a
                  key={`${service.category}-${service.name}-${service.latitude}-${service.longitude}`}
                  href={buildGoogleMapsUrl(service.latitude, service.longitude)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.55rem 0', borderTop: '1px solid #e5e7eb', color: 'inherit', textDecoration: 'none' }}
                >
                  <ServiceIcon size={16} color={service.category === 'Hospital' ? 'var(--danger)' : 'var(--primary)'} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{service.name}</span>
                    <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-light)' }}>{service.category}</span>
                  </span>
                  <span style={{ whiteSpace: 'nowrap', fontSize: '0.72rem', color: 'var(--text-light)' }}>{service.distanceMeters < 1000 ? `${service.distanceMeters} m` : `${(service.distanceMeters / 1000).toFixed(1)} km`}</span>
                </a>
              );
            })}
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 1s linear infinite; }
      `}} />
    </div>
  );
}
