import { Search, Filter, AlertTriangle, MessageSquare, Clock, UserCheck } from 'lucide-react';

export default function Incidents() {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Incident Management</h1>
        <button className="btn btn-primary">New Manual Incident</button>
      </div>

      <div className="grid-cols-4" style={{ gridTemplateColumns: '1fr 3fr' }}>
        {/* Incident Queue Sidebar */}
        <div className="card" style={{ padding: '1rem', height: 'calc(100vh - 150px)', overflowY: 'auto' }}>
          <div style={{ position: 'relative', marginBottom: '1rem' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
            <input type="text" className="input-field" placeholder="Search queue..." style={{ paddingLeft: '2rem' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {/* Active Incident Item */}
            <div style={{ padding: '1rem', border: '1px solid var(--primary)', borderRadius: '0.5rem', backgroundColor: '#EFF6FF', cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>TG-INC-000241</span>
                <span className="badge badge-danger">Critical</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Medical Emergency</div>
              <div style={{ fontSize: '0.75rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Clock size={12} /> 2m ago
              </div>
            </div>

            {/* Resolved Incident Item */}
            <div style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: '0.5rem', cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>TG-INC-000240</span>
                <span className="badge badge-warning">Elevated</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Lost Tourist</div>
              <div style={{ fontSize: '0.75rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Clock size={12} /> 45m ago
              </div>
            </div>
          </div>
        </div>

        {/* Incident Details Pane */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 150px)' }}>
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Incident TG-INC-000241</h2>
                <span className="badge badge-danger">Critical</span>
                <span className="badge badge-warning">Unassigned</span>
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Reported: 22 Jul 2026, 14:38 IST • Tourist ID: TOUR-IND-2026-8X92K</div>
            </div>
            <button className="btn btn-primary"><UserCheck size={16} /> Assign to Team</button>
          </div>

          <div className="grid-cols-2" style={{ flex: 1, overflowY: 'auto' }}>
            {/* Left Column */}
            <div>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>Details</h3>
              <div style={{ marginBottom: '1.5rem' }}>
                <div className="info-label">Type</div>
                <div className="info-value">Medical Emergency</div>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <div className="info-label">Last Known Location</div>
                <div className="info-value">Lat: 26.1445, Lng: 91.7362 (Guwahati)</div>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <div className="info-label">Tourist Contact</div>
                <div className="info-value">+91 98765 43210</div>
              </div>

              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem', marginTop: '2rem' }}>Timeline</h3>
              <div style={{ borderLeft: '2px solid var(--border)', paddingLeft: '1rem', marginLeft: '0.5rem' }}>
                <div style={{ marginBottom: '1rem', position: 'relative' }}>
                  <div style={{ width: '10px', height: '10px', backgroundColor: 'var(--primary)', borderRadius: '50%', position: 'absolute', left: '-1.35rem', top: '0.25rem' }}></div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>SOS Activated by Tourist</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>14:38 IST</div>
                </div>
              </div>
            </div>

            {/* Right Column: Internal Notes */}
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>Internal Notes</h3>
              <div style={{ flex: 1, backgroundColor: '#F9FAFB', border: '1px solid var(--border)', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1rem', overflowY: 'auto' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', marginTop: '2rem' }}>No internal notes yet.</div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input type="text" className="input-field" placeholder="Add internal note..." />
                <button className="btn btn-primary"><MessageSquare size={16} /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
