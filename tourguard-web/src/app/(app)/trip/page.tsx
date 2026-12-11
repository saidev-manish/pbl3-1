'use client';

import { useEffect, useState } from 'react';
import { MapPin, Clock, Plus, Navigation, Trash2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getStoredUser } from '@/lib/auth';
import { getCurrentPosition, reverseGeocode, formatCoordinates } from '@/lib/geolocation';

interface TravelLocation {
  id: number;
  place_name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  arrival_date?: string;
  notes?: string;
  is_current: number;
}

interface SafetyCheckIn {
  id: number;
  place_name?: string;
  latitude?: number;
  longitude?: number;
  status: string;
  checked_in_at: string;
}

export default function TripPage() {
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const [locations, setLocations] = useState<TravelLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [placeName, setPlaceName] = useState('');
  const [address, setAddress] = useState('');
  const [arrivalDate, setArrivalDate] = useState('');
  const [notes, setNotes] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [checkIns, setCheckIns] = useState<SafetyCheckIn[]>([]);
  const [checkingInId, setCheckingInId] = useState<number | null>(null);

  const fetchLocations = async (email: string) => {
    const res = await fetch(`/api/locations/travel?email=${encodeURIComponent(email)}`);
    const data = await res.json();
    if (data.success) {
      setLocations(data.locations);
    }
  };

  const fetchCheckIns = async (email: string) => {
    const res = await fetch(`/api/safety/checkins?email=${encodeURIComponent(email)}`);
    const data = await res.json();
    if (data.success) setCheckIns(data.checkIns);
  };

  useEffect(() => {
    const init = async () => {
      const cached = getStoredUser();
      if (cached?.email) {
        setUser(cached);
        fetchLocations(cached.email);
        fetchCheckIns(cached.email);
        setLoading(false);
      }

      const { data: { session } } = await supabase.auth.getSession();
      const currentUser = session?.user?.email
        ? { email: session.user.email, name: session.user.user_metadata?.name || 'User' }
        : cached;

      if (currentUser?.email) {
        setUser(currentUser);
        await fetchLocations(currentUser.email);
        await fetchCheckIns(currentUser.email);
      }
      setLoading(false);
    };
    init();
  }, []);

  const useMyLocation = async () => {
    setLocating(true);
    setMessage('');
    try {
      const pos = await getCurrentPosition();
      setLatitude(pos.latitude);
      setLongitude(pos.longitude);
      const resolvedAddress = await reverseGeocode(pos.latitude, pos.longitude);
      if (resolvedAddress) {
        setAddress(resolvedAddress);
        if (!placeName) {
          setPlaceName(resolvedAddress.split(',')[0]);
        }
      }
      setMessage('Current location captured.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not get location.');
    } finally {
      setLocating(false);
    }
  };

  const checkInSafely = async (location: TravelLocation) => {
    if (!user?.email) return;
    setCheckingInId(location.id);
    setMessage('');

    try {
      let coordinates: { latitude?: number; longitude?: number } = {};
      try {
        const position = await getCurrentPosition();
        coordinates = { latitude: position.latitude, longitude: position.longitude };
      } catch {
        // Check-ins remain available when location permission is unavailable.
      }

      const res = await fetch('/api/safety/checkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_email: user.email,
          travel_location_id: location.id,
          ...coordinates,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      await fetchCheckIns(user.email);
      setMessage(`Safety check-in recorded for ${location.place_name}.`);
    } catch (error) {
      console.error('Safety check-in error:', error);
      setMessage('Could not record your safety check-in.');
    } finally {
      setCheckingInId(null);
    }
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email || !placeName.trim()) return;

    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/locations/travel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_email: user.email,
          place_name: placeName.trim(),
          address: address.trim() || null,
          latitude,
          longitude,
          arrival_date: arrivalDate || null,
          notes: notes.trim() || null,
          is_current: locations.length === 0,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      await fetchLocations(user.email);
      setPlaceName('');
      setAddress('');
      setArrivalDate('');
      setNotes('');
      setLatitude(null);
      setLongitude(null);
      setShowForm(false);
      setMessage('Travel location saved.');
    } catch (err) {
      console.error('Travel location save error:', err);
      setMessage('Failed to save location.');
    } finally {
      setSaving(false);
    }
  };

  const setAsCurrent = async (id: number) => {
    if (!user?.email) return;
    await fetch('/api/locations/travel', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, user_email: user.email, is_current: true }),
    });
    await fetchLocations(user.email);
  };

  const deleteLocation = async (id: number) => {
    if (!user?.email) return;
    await fetch(`/api/locations/travel?id=${id}&email=${encodeURIComponent(user.email)}`, {
      method: 'DELETE',
    });
    await fetchLocations(user.email);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-light)' }}>
        <Loader2 size={18} className="spin" /> Loading trip...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem', color: 'var(--primary)' }}>Trip Management</h1>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Add travel locations and track your journey</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <Plus size={16} /> Add Location
        </button>
      </div>

      {message && (
        <div className="card" style={{ marginBottom: '1rem', padding: '0.75rem 1rem', background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' }}>
          {message}
        </div>
      )}

      {showForm && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>New Travel Location</h2>
          <form onSubmit={handleAddLocation} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.35rem' }}>Place Name</label>
              <input
                className="input-field"
                value={placeName}
                onChange={(e) => setPlaceName(e.target.value)}
                placeholder="e.g. Shillong, Meghalaya"
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.35rem' }}>Address</label>
              <input
                className="input-field"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Hotel, street, or area"
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.35rem' }}>Arrival Date</label>
              <input
                type="date"
                className="input-field"
                value={arrivalDate}
                onChange={(e) => setArrivalDate(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.35rem' }}>Notes</label>
              <input
                className="input-field"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional trip notes"
              />
            </div>

            <button
              type="button"
              className="btn btn-outline"
              onClick={useMyLocation}
              disabled={locating}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
            >
              {locating ? <Loader2 size={16} className="spin" /> : <Navigation size={16} />}
              {locating ? 'Getting location...' : 'Use My Current Location'}
            </button>

            {latitude != null && longitude != null && (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                GPS: {formatCoordinates(latitude, longitude)}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Location'}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Your Travel Route</h2>

        {locations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>
            No travel locations yet. Add your first destination to start tracking your trip.
          </div>
        ) : (
          <div style={{ position: 'relative', paddingLeft: '1.5rem' }}>
            <div style={{ position: 'absolute', left: '7px', top: '1.5rem', bottom: '1.5rem', width: '2px', backgroundColor: 'var(--border)' }} />

            {locations.map((loc, index) => (
              <div key={loc.id} style={{ display: 'flex', gap: '1rem', marginBottom: index === locations.length - 1 ? 0 : '2rem', position: 'relative' }}>
                <div style={{ background: 'var(--background)', borderRadius: '50%', padding: '0.5rem', position: 'absolute', left: '-1.5rem', top: '-0.25rem' }}>
                  {loc.is_current ? <MapPin color="var(--success)" size={16} /> : <Clock color="var(--warning)" size={16} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <div style={{ fontWeight: 600, fontSize: '1.125rem' }}>{loc.place_name}</div>
                    {loc.is_current ? (
                      <span style={{ fontSize: '0.75rem', background: '#ecfdf5', color: '#047857', padding: '0.15rem 0.5rem', borderRadius: '999px', fontWeight: 600 }}>
                        Current
                      </span>
                    ) : null}
                  </div>
                  {loc.address && (
                    <div style={{ color: 'var(--text-light)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{loc.address}</div>
                  )}
                  {loc.arrival_date && (
                    <div style={{ color: 'var(--text-light)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      Arrival: {new Date(loc.arrival_date).toLocaleDateString()}
                    </div>
                  )}
                  {loc.latitude != null && loc.longitude != null && (
                    <div style={{ color: 'var(--text-light)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                      {formatCoordinates(loc.latitude, loc.longitude)}
                    </div>
                  )}
                  {loc.notes && (
                    <div style={{ color: 'var(--text)', fontSize: '0.85rem', marginTop: '0.35rem' }}>{loc.notes}</div>
                  )}
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                    <button
                      className="btn btn-primary"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                      onClick={() => checkInSafely(loc)}
                      disabled={checkingInId === loc.id}
                    >
                      {checkingInId === loc.id ? 'Checking in...' : 'I am safe'}
                    </button>
                    {!loc.is_current && (
                      <button className="btn btn-outline" style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }} onClick={() => setAsCurrent(loc.id)}>
                        Set as Current
                      </button>
                    )}
                    <button
                      className="btn btn-outline"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                      onClick={() => deleteLocation(loc.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>Recent Safety Check-ins</h2>
        {checkIns.length === 0 ? (
          <div style={{ color: 'var(--text-light)', fontSize: '0.875rem' }}>
            No check-ins yet. Confirm that you are safe from a trip location after arrival.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {checkIns.map((checkIn) => (
              <div key={checkIn.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '0.65rem 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <strong style={{ color: 'var(--success)' }}>{checkIn.status}</strong>
                  <span style={{ marginLeft: '0.5rem' }}>{checkIn.place_name || 'Trip location'}</span>
                </div>
                <time style={{ color: 'var(--text-light)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                  {new Date(checkIn.checked_in_at).toLocaleString()}
                </time>
              </div>
            ))}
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
