'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navigation, Share2, MapPin, Loader2, Copy, CheckCircle2, Radio } from 'lucide-react';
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

  useEffect(() => {
    if (!liveTracking || viewMode === 'shared') return;

    const stop = watchPosition(
      (pos) => {
        setPosition(pos);
        reverseGeocode(pos.latitude, pos.longitude).then(setAddress);
      },
      (msg) => setError(msg)
    );

    return stop;
  }, [liveTracking, viewMode]);

  const refreshLocation = async () => {
    setLocating(true);
    setError('');
    try {
      const pos = await getCurrentPosition();
      setPosition(pos);
      const resolved = await reverseGeocode(pos.latitude, pos.longitude);
      setAddress(resolved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not get your location.');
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
        setError(err.message);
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
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 1s linear infinite; }
      `}} />
    </div>
  );
}
