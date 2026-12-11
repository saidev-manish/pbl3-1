'use client';

import { User, Shield, Bell, HelpCircle, Settings, LogOut, Save, Phone, Mail, MapPin, Calendar, CreditCard, CheckCircle2, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function ProfilePage() {
  const [userEmail, setUserEmail] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    dob: '',
    address: '',
    sex: 'Male',
    aadhar_number: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    emergency_contact_email: '',
  });

  const fetchUserProfile = async (email: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/auth/user?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      if (data.success && data.user) {
        setFormData({
          name: data.user.name || '',
          email: data.user.email || email,
          dob: data.user.dob || '',
          address: data.user.address || '',
          sex: data.user.sex || 'Male',
          aadhar_number: data.user.aadhar_number || '',
          emergency_contact_name: data.user.emergency_contact_name || '',
          emergency_contact_phone: data.user.emergency_contact_phone || '',
          emergency_contact_email: data.user.emergency_contact_email || '',
        });
      }
    } catch (err) {
      console.error('Fetch profile error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.email) {
        setUserEmail(session.user.email);
        setFormData((prev) => ({
          ...prev,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || prev.name || 'User',
        }));
        fetchUserProfile(session.user.email);
      } else {
        setLoading(false);
      }
    });
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);

    try {
      const res = await fetch('/api/auth/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          email: userEmail || formData.email,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save profile information');
      }

      setMessage({ type: 'success', text: 'Personal information & emergency contacts saved successfully to database!' });
    } catch (err: unknown) {
      console.error('Profile save error:', err);
      setMessage({ type: 'error', text: 'Unable to save profile information.' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto', paddingBottom: '3rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--primary)' }}>User Profile & Identity</h1>

      {/* Header Card */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', padding: '1.5rem' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-md)' }}>
          <User size={40} />
        </div>
        <div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{formData.name || 'Tourist Profile'}</div>
          <div style={{ color: 'var(--success)', fontWeight: 600, marginTop: '0.25rem' }}>{userEmail}</div>
        </div>
      </div>

      {message && (
        <div
          style={{
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            background: message.type === 'success' ? '#ecfdf5' : '#fef2f2',
            color: message.type === 'success' ? '#065f46' : '#991b1b',
            border: `1px solid ${message.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
            fontSize: '0.9rem',
            fontWeight: 600,
          }}
        >
          {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          {message.text}
        </div>
      )}

      <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Personal Information Card */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={20} color="var(--primary)" /> Personal Information
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-light)' }}>Full Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-light)' }}>Date of Birth (DOB)</label>
              <input
                type="date"
                className="input-field"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-light)' }}>Gender / Sex</label>
              <select
                className="input-field"
                value={formData.sex}
                onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-light)' }}>Aadhaar Number (12 Digits)</label>
              <input
                type="text"
                className="input-field"
                placeholder="1234 5678 9012"
                maxLength={14}
                value={formData.aadhar_number}
                onChange={(e) => setFormData({ ...formData, aadhar_number: e.target.value })}
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-light)' }}>Residential Address</label>
              <textarea
                className="input-field"
                rows={3}
                placeholder="Enter full address details..."
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>
        </div>

        {/* Emergency Contacts Card */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Phone size={20} color="var(--danger)" /> Emergency Contacts
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-light)' }}>Emergency Contact Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Parent / Spouse Name"
                value={formData.emergency_contact_name}
                onChange={(e) => setFormData({ ...formData, emergency_contact_name: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-light)' }}>Emergency Phone Number</label>
              <input
                type="tel"
                className="input-field"
                placeholder="+91 9876543210"
                value={formData.emergency_contact_phone}
                onChange={(e) => setFormData({ ...formData, emergency_contact_phone: e.target.value })}
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-light)' }}>Emergency Email ID</label>
              <input
                type="email"
                className="input-field"
                placeholder="emergency@contact.com"
                value={formData.emergency_contact_email}
                onChange={(e) => setFormData({ ...formData, emergency_contact_email: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
            style={{ padding: '0.75rem 2rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Save size={18} /> {saving ? 'Saving...' : 'Save Profile to Database'}
          </button>
        </div>
      </form>

      <div style={{ marginTop: '2.5rem' }}>
        <button
          onClick={handleLogout}
          className="btn btn-outline"
          style={{ width: '100%', borderColor: 'var(--danger)', color: 'var(--danger)', padding: '0.75rem', justifyContent: 'center' }}
        >
          <LogOut size={18} /> Log Out
        </button>
      </div>
    </div>
  );
}
