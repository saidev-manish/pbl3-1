'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Shield, ShieldCheck, MapPin, QrCode, AlertCircle, Users, Clock,
  ArrowRight, Building2, HandHeart, UserCheck, ChevronDown, BarChart3,
  Star, Lock, CheckCircle2, Zap, Radio, PhoneCall, Heart, Crown
} from 'lucide-react';

const stats = [
  { label: 'Tourists Protected', value: '48,290+', icon: Users },
  { label: 'Verified Identities', value: '100%', icon: ShieldCheck },
  { label: 'Emergency Support', value: '24/7 Live', icon: Clock },
  { label: 'Avg SOS Response', value: '< 2 Min', icon: Zap },
];

const steps = [
  { icon: QrCode, title: 'Upload & Connect', description: 'Tourists securely upload passport, Aadhaar, or visa permits to the digital database.' },
  { icon: ShieldCheck, title: 'Officer Verification', description: 'Verification officers inspect documents and issue authenticated Digital ID QR codes.' },
  { icon: MapPin, title: 'Smart Monitoring', description: 'Track safe travel routes with live geo-fencing and automated AI risk alert warnings.' },
  { icon: AlertCircle, title: 'Instant Emergency SOS', description: 'One-click SOS dispatches your live location to police and medical authorities.' },
];

const features = [
  { icon: ShieldCheck, title: 'Verified Digital ID', description: 'Tamper-proof SHA-256 hashed identity cards and instant QR code verification.' },
  { icon: MapPin, title: 'Live Geo-Fencing', description: 'Instant warnings when entering high-risk zones, remote areas, or curfew zones.' },
  { icon: Clock, title: 'Real-time Tracking', description: 'Live GPS route monitoring shareable with emergency contacts and authorities.' },
  { icon: BarChart3, title: 'AI Risk Engine', description: 'Smart anomaly detection highlighting unexpected detours and safety hazards.' },
  { icon: UserCheck, title: 'Verified Authorities', description: 'Direct connection to admin-verified police officers and medical responders.' },
  { icon: Star, title: 'Easy & Fast Access', description: 'Clean, intuitive mobile & web interface built for quick emergency response.' },
];

const loginRoles = [
  { role: '👤 Tourist', userType: 'Tourist / Traveler', access: 'Digital ID, upload documents, QR code, verification status, emergency SOS', color: '#10b981' },
  { role: '👮 Authority Officer', userType: 'Authority staff / Police / Tourism / Security', access: 'Review documents, approve/reject submissions, verify Digital ID, view tourist info, respond to emergencies', color: '#8b5cf6' },
  { role: '👑 Super Admin', userType: 'System administrator', access: 'Manage officers, user roles, system settings, audit logs, system analytics', color: '#ef4444' },
];

const testimonials = [
  { name: 'Rahul Sharma', role: 'International Traveler', quote: 'Having my verified Digital ID and 24/7 SOS gave me complete peace of mind while exploring unfamiliar cities.', avatar: 'RS' },
  { name: 'Inspector Vikram Singh', role: 'Police Authority', quote: 'TourGuard real-time identity verification allows our department to assist tourists in record time during emergencies.', avatar: 'VS' },
  { name: 'Elena Rostova', role: 'Solo Backpacker', quote: 'The safe zone alerts and instant SOS feature made my solo trip in India both safe and memorable.', avatar: 'ER' },
];

const faqs = [
  { q: 'How does TourGuard protect tourists?', a: 'TourGuard combines verified digital identity, live GPS tracking, geo-fencing risk alerts, and 24/7 emergency SOS dispatch to keep tourists safe.' },
  { q: 'Is my identity document safe?', a: 'Yes. All documents are stored in secure database storage with cryptographic SHA-256 hashing to ensure complete privacy and tamper-proof protection.' },
  { q: 'How does the Digital ID work?', a: 'Upload your passport, Aadhaar, or visa permit. Once an official verification officer approves your upload, your digital QR code unlocks for instant verification.' },
  { q: 'What happens when I press Emergency SOS?', a: 'Pressing SOS immediately broadcasts your precise GPS location, verified identity, and medical profile to local police stations and emergency responders.' },
  { q: 'Is TourGuard free for tourists?', a: 'Yes! TourGuard is completely free for all registered tourists and travelers.' },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif', color: '#0f172a', backgroundColor: '#ffffff', minHeight: '100vh' }}>
      
      {/* Top Navbar */}
      <header style={{ borderBottom: '1px solid #f1f5f9', position: 'sticky', top: 0, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(8px)', zIndex: 50 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 800, fontSize: '1.25rem', color: '#0f172a' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
              <Shield size={22} fill="#ffffff" />
            </div>
            <span>TOURGUARD</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <nav style={{ display: 'flex', gap: '1.5rem', fontSize: '0.9rem', fontWeight: 500, color: '#475569' }}>
              <a href="#features" style={{ textDecoration: 'none', color: 'inherit' }}>Features</a>
              <a href="#roles" style={{ textDecoration: 'none', color: 'inherit' }}>Login Roles</a>
              <a href="#how-it-works" style={{ textDecoration: 'none', color: 'inherit' }}>How It Works</a>
              <a href="#faq" style={{ textDecoration: 'none', color: 'inherit' }}>FAQ</a>
            </nav>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link 
                href="/auth" 
                style={{ textDecoration: 'none', padding: '0.5rem 1rem', fontSize: '0.9rem', fontWeight: 600, color: '#334155', borderRadius: '6px' }}
              >
                Sign In
              </Link>
              <Link 
                href="/auth" 
                style={{ textDecoration: 'none', padding: '0.55rem 1.25rem', fontSize: '0.9rem', fontWeight: 700, color: '#ffffff', backgroundColor: '#10b981', borderRadius: '8px', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)' }}
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ background: 'linear-gradient(180deg, #ecfdf5 0%, #ffffff 100%)', padding: '4.5rem 1.5rem 6rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          
          {/* Pill Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 1rem', borderRadius: '50px', background: '#d1fae5', border: '1px solid #a7f3d0', color: '#047857', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            <ShieldCheck size={16} color="#047857" /> Smart Tourist Safety & Verified Digital ID Platform
          </div>

          <h1 style={{ fontSize: '3.25rem', fontWeight: 900, color: '#0f172a', lineHeight: 1.15, marginBottom: '1.5rem', letterSpacing: '-0.02em' }}>
            Travel with Confidence.{' '}
            <span style={{ color: '#10b981' }}>Stay Protected.</span>
          </h1>

          <p style={{ fontSize: '1.2rem', color: '#475569', lineHeight: 1.6, marginBottom: '2.5rem', maxWidth: '680px', margin: '0 auto 2.5rem' }}>
            Connect tourists with emergency responders, police authorities, and instant verified digital identity protection.
          </p>

          {/* 3 Action Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1rem' }}>
            <Link 
              href="/auth" 
              style={{ textDecoration: 'none', padding: '0.85rem 1.75rem', backgroundColor: '#10b981', color: '#ffffff', fontWeight: 700, borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)' }}
            >
              <QrCode size={18} /> Get Digital ID
            </Link>

            <Link 
              href="/auth" 
              style={{ textDecoration: 'none', padding: '0.85rem 1.75rem', backgroundColor: '#ffffff', color: '#0f172a', fontWeight: 600, borderRadius: '8px', border: '1px solid #cbd5e1', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <MapPin size={18} /> Explore Safety Map
            </Link>

            <Link 
              href="/auth" 
              style={{ textDecoration: 'none', padding: '0.85rem 1.75rem', backgroundColor: 'transparent', color: '#334155', fontWeight: 600, borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <AlertCircle size={18} color="#ef4444" /> Emergency Protection
            </Link>
          </div>

        </div>
      </section>

      {/* Stats Bar */}
      <section style={{ borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', padding: '2.5rem 1.5rem', backgroundColor: '#ffffff' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', textAlign: 'center' }}>
          {stats.map((stat) => (
            <div key={stat.label}>
              <stat.icon size={26} color="#10b981" style={{ margin: '0 auto 0.5rem' }} />
              <div style={{ fontSize: '2.25rem', fontWeight: 900, color: '#0f172a', letterSpacing: '-0.02em' }}>{stat.value}</div>
              <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem', fontWeight: 500 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Recommended Login Roles Table Section */}
      <section id="roles" style={{ padding: '5rem 1.5rem', backgroundColor: '#ffffff' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.85rem', borderRadius: '50px', background: '#eff6ff', color: '#1d4ed8', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              <Lock size={14} /> System Access Control
            </div>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a' }}>🔐 Recommended Login Roles</h2>
            <p style={{ color: '#64748b', fontSize: '1.05rem', marginTop: '0.5rem' }}>Different portals and permission scopes tailored to each user type.</p>
          </div>

          <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '1rem 1.25rem', fontSize: '0.9rem', fontWeight: 700, color: '#475569' }}>Role</th>
                  <th style={{ padding: '1rem 1.25rem', fontSize: '0.9rem', fontWeight: 700, color: '#475569' }}>Who uses it?</th>
                  <th style={{ padding: '1rem 1.25rem', fontSize: '0.9rem', fontWeight: 700, color: '#475569' }}>Main access</th>
                  <th style={{ padding: '1rem 1.25rem', fontSize: '0.9rem', fontWeight: 700, color: '#475569', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loginRoles.map((r, idx) => (
                  <tr key={r.role} style={{ borderBottom: idx === loginRoles.length - 1 ? 'none' : '1px solid #f1f5f9' }}>
                    <td style={{ padding: '1.1rem 1.25rem', fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        {r.role}
                      </span>
                    </td>
                    <td style={{ padding: '1.1rem 1.25rem', fontSize: '0.9rem', color: '#334155', fontWeight: 500 }}>
                      {r.userType}
                    </td>
                    <td style={{ padding: '1.1rem 1.25rem', fontSize: '0.875rem', color: '#64748b' }}>
                      {r.access}
                    </td>
                    <td style={{ padding: '1.1rem 1.25rem', textAlign: 'right' }}>
                      <Link 
                        href="/auth" 
                        style={{ textDecoration: 'none', padding: '0.4rem 0.85rem', background: '#f1f5f9', color: r.color, fontWeight: 700, borderRadius: '6px', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        Sign In <ArrowRight size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" style={{ padding: '5rem 1.5rem', backgroundColor: '#fafafa' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.75rem' }}>How It Works</h2>
            <p style={{ color: '#64748b', fontSize: '1.1rem' }}>Four simple steps to secure your trip and ensure 24/7 protection.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
            {steps.map((step, i) => (
              <div key={step.title} style={{ background: '#ffffff', borderRadius: '12px', padding: '1.75rem', border: '1px solid #e2e8f0', position: 'relative', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                  <step.icon size={24} color="#10b981" />
                </div>
                <div style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', fontSize: '2.25rem', fontWeight: 900, color: '#cbd5e1', opacity: 0.6 }}>{i + 1}</div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>{step.title}</h3>
                <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.5 }}>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features Section */}
      <section id="features" style={{ padding: '5rem 1.5rem', backgroundColor: '#ffffff' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.75rem' }}>Key Features</h2>
            <p style={{ color: '#64748b', fontSize: '1.1rem' }}>Built for trust, safety, and rapid emergency response.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {features.map((f) => (
              <div key={f.title} style={{ padding: '1.75rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#ffffff' }}>
                <f.icon size={28} color="#10b981" style={{ marginBottom: '1rem' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>{f.title}</h3>
                <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.5 }}>{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '5rem 1.5rem', backgroundColor: '#ffffff' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a' }}>What People Say</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {testimonials.map((t) => (
              <div key={t.name} style={{ background: '#f8fafc', padding: '1.75rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <p style={{ fontSize: '0.95rem', color: '#475569', fontStyle: 'italic', marginBottom: '1.25rem', lineHeight: 1.6 }}>"{t.quote}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ecfdf5', color: '#10b981', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem' }}>
                    {t.avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>{t.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" style={{ padding: '5rem 1.5rem', backgroundColor: '#fafafa' }}>
        <div style={{ maxWidth: '750px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a' }}>Frequently Asked Questions</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {faqs.map((faq, i) => (
              <div key={i} style={{ background: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{ width: '100%', padding: '1.25rem', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 600, fontSize: '0.95rem', color: '#0f172a' }}
                >
                  <span>{faq.q}</span>
                  <ChevronDown size={18} color="#64748b" style={{ transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                </button>
                {openFaq === i && (
                  <div style={{ padding: '0 1.25rem 1.25rem', fontSize: '0.9rem', color: '#64748b', lineHeight: 1.6, borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem' }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Card Section */}
      <section style={{ padding: '5rem 1.5rem', backgroundColor: '#ffffff' }}>
        <div style={{ maxWidth: '750px', margin: '0 auto', background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', padding: '3.5rem 2rem', borderRadius: '20px', textAlign: 'center', border: '1px solid #a7f3d0' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 900, color: '#0f172a', marginBottom: '0.75rem' }}>Ready for safe & smart travel?</h2>
          <p style={{ color: '#475569', fontSize: '1.05rem', marginBottom: '2rem' }}>Join thousands of protected tourists and travel with total peace of mind.</p>
          <Link 
            href="/auth" 
            style={{ textDecoration: 'none', padding: '0.9rem 2rem', backgroundColor: '#10b981', color: '#ffffff', fontWeight: 700, borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)' }}
          >
            Get Started Free <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid #f1f5f9', padding: '2.5rem 1.5rem', backgroundColor: '#ffffff', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: '#0f172a' }}>
            <Shield size={20} color="#10b981" fill="#10b981" /> TOURGUARD
          </div>
          <div>© 2026 TourGuard. Smart Tourist Protection & Verified Identity Platform.</div>
          <div style={{ display: 'flex', gap: '1.5rem', fontWeight: 500 }}>
            <Link href="/auth" style={{ color: '#64748b', textDecoration: 'none' }}>Sign In</Link>
            <Link href="/auth" style={{ color: '#10b981', textDecoration: 'none', fontWeight: 700 }}>Get Started</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
