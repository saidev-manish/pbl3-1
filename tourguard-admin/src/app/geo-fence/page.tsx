import { MapPin, Plus, Edit2, Trash2 } from 'lucide-react';

export default function GeoFence() {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Geo-Fence Management</h1>
        <button className="btn btn-primary"><Plus size={16} /> Create New Zone</button>
      </div>

      <div className="grid-cols-2">
        <div className="card" style={{ height: 'calc(100vh - 180px)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, backgroundColor: '#E5E7EB', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            Map Interface for Polygon Drawing
          </div>
        </div>

        <div className="card" style={{ height: 'calc(100vh - 180px)', overflowY: 'auto' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.5rem' }}>Active Zones</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ border: '1px solid var(--border)', borderRadius: '0.5rem', padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Kaziranga North Sector</div>
                  <div className="badge badge-danger" style={{ marginTop: '0.25rem' }}>High Risk</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-outline" style={{ padding: '0.25rem' }}><Edit2 size={14} /></button>
                  <button className="btn btn-outline" style={{ padding: '0.25rem', color: 'var(--danger)' }}><Trash2 size={14} /></button>
                </div>
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Radius: 5km • Created: 20 Jul 2026</div>
              <div style={{ fontSize: '0.875rem', backgroundColor: '#F9FAFB', padding: '0.5rem', borderRadius: '0.25rem' }}>
                <strong>Instruction:</strong> Avoid area due to flash flood warnings.
              </div>
            </div>

            <div style={{ border: '1px solid var(--border)', borderRadius: '0.5rem', padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Shillong Peak Trail</div>
                  <div className="badge badge-warning" style={{ marginTop: '0.25rem' }}>Caution</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-outline" style={{ padding: '0.25rem' }}><Edit2 size={14} /></button>
                  <button className="btn btn-outline" style={{ padding: '0.25rem', color: 'var(--danger)' }}><Trash2 size={14} /></button>
                </div>
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Polygon • Created: 21 Jul 2026</div>
              <div style={{ fontSize: '0.875rem', backgroundColor: '#F9FAFB', padding: '0.5rem', borderRadius: '0.25rem' }}>
                <strong>Instruction:</strong> Low visibility. Stay on marked paths.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
