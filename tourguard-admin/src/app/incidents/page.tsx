 'use client';

import { Search, MessageSquare, Clock, UserCheck } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Incident {
  id: number;
  incident_code: string;
  user_email: string;
  user_name?: string;
  type: string;
  severity: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  status: string;
  assigned_to?: string;
  created_at: string;
}

export default function Incidents() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  const fetchIncidents = async () => {
    const response = await fetch('/api/incidents');
    const data = await response.json();
    if (data.success) {
      setIncidents(data.incidents);
      setSelectedId((current) => current ?? data.incidents[0]?.id ?? null);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const filteredIncidents = incidents.filter((incident) => {
    const query = search.toLowerCase();
    return !query || `${incident.incident_code} ${incident.type} ${incident.user_email}`.toLowerCase().includes(query);
  });
  const selectedIncident = incidents.find((incident) => incident.id === selectedId) || filteredIncidents[0];

  const updateIncident = async (updates: { status?: string; assigned_to?: string }) => {
    if (!selectedIncident) return;
    await fetch('/api/incidents', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: selectedIncident.id, ...updates }),
    });
    await fetchIncidents();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Incident Management</h1>
        <button className="btn btn-primary" onClick={fetchIncidents}>Refresh Incidents</button>
      </div>

      <div className="grid-cols-4" style={{ gridTemplateColumns: '1fr 3fr' }}>
        {/* Incident Queue Sidebar */}
        <div className="card" style={{ padding: '1rem', height: 'calc(100vh - 150px)', overflowY: 'auto' }}>
          <div style={{ position: 'relative', marginBottom: '1rem' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
            <input type="text" className="input-field" placeholder="Search queue..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ paddingLeft: '2rem' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {filteredIncidents.length === 0 ? (
              <div style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No incident reports yet.</div>
            ) : filteredIncidents.map((incident) => (
              <button key={incident.id} type="button" onClick={() => setSelectedId(incident.id)} style={{ textAlign: 'left', padding: '1rem', border: incident.id === selectedId ? '1px solid var(--primary)' : '1px solid var(--border)', borderRadius: '0.5rem', backgroundColor: incident.id === selectedId ? '#EFF6FF' : 'white', cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{incident.incident_code}</span>
                  <span className={incident.severity === 'Critical' || incident.severity === 'High' ? 'badge badge-danger' : 'badge badge-warning'}>{incident.severity}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{incident.type}</div>
                <div style={{ fontSize: '0.75rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={12} /> {new Date(incident.created_at).toLocaleString()}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Incident Details Pane */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 150px)' }}>
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Incident {selectedIncident?.incident_code || '—'}</h2>
                <span className="badge badge-danger">{selectedIncident?.severity || '—'}</span>
                <span className="badge badge-warning">{selectedIncident?.status || '—'}</span>
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Reported: {selectedIncident ? new Date(selectedIncident.created_at).toLocaleString() : '—'} • Tourist: {selectedIncident?.user_email || '—'}</div>
            </div>
            <button className="btn btn-primary" onClick={() => updateIncident({ assigned_to: 'Authority Response Team', status: 'Assigned' })}><UserCheck size={16} /> Assign to Team</button>
          </div>

          <div className="grid-cols-2" style={{ flex: 1, overflowY: 'auto' }}>
            {/* Left Column */}
            <div>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>Details</h3>
              <div style={{ marginBottom: '1.5rem' }}>
                <div className="info-label">Type</div>
                <div className="info-value">{selectedIncident?.type || '—'}</div>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <div className="info-label">Last Known Location</div>
                <div className="info-value">{selectedIncident?.latitude != null ? `Lat: ${selectedIncident.latitude}, Lng: ${selectedIncident.longitude}` : 'Location unavailable'}</div>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <div className="info-label">Tourist Contact</div>
                <div className="info-value">{selectedIncident?.user_name || selectedIncident?.user_email || '—'}</div>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <div className="info-label">Description</div>
                <div className="info-value">{selectedIncident?.description || 'No description provided.'}</div>
              </div>

              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem', marginTop: '2rem' }}>Timeline</h3>
              <div style={{ borderLeft: '2px solid var(--border)', paddingLeft: '1rem', marginLeft: '0.5rem' }}>
                <div style={{ marginBottom: '1rem', position: 'relative' }}>
                  <div style={{ width: '10px', height: '10px', backgroundColor: 'var(--primary)', borderRadius: '50%', position: 'absolute', left: '-1.35rem', top: '0.25rem' }}></div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>Incident reported by tourist</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{selectedIncident ? new Date(selectedIncident.created_at).toLocaleString() : '—'}</div>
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
              <button className="btn btn-outline" style={{ alignSelf: 'flex-start', marginTop: '1rem' }} onClick={() => updateIncident({ status: 'Resolved' })}>Mark Resolved</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
