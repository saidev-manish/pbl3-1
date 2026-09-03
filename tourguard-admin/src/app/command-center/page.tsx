import { Search, Filter, Layers, Crosshair } from 'lucide-react';

export default function CommandCenter() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexShrink: 0 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Command Center</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative', width: '300px' }}>
            <Search size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
            <input type="text" className="input-field" placeholder="Search tourists, responders, incidents..." style={{ paddingLeft: '2.5rem' }} />
          </div>
          <button className="btn btn-outline"><Filter size={16} /> Filters</button>
          <button className="btn btn-outline"><Layers size={16} /> Map Layers</button>
        </div>
      </div>

      {/* Map Container */}
      <div style={{ flex: 1, backgroundColor: '#E5E7EB', borderRadius: '0.5rem', position: 'relative', overflow: 'hidden', border: '1px solid var(--border)' }}>
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '1.25rem', fontWeight: 500 }}>
          Interactive Map Integration Area
          <br/>
          (Requires Leaflet / Google Maps / Mapbox)
        </div>

        {/* Floating Legend/Controls */}
        <div className="card" style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', width: '250px', padding: '1rem' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '1rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Status Overview</h3>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem' }}>Tourist Clusters</span>
            <span className="badge" style={{ backgroundColor: '#DBEAFE', color: '#1D4ED8' }}>14</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem' }}>Active Incidents</span>
            <span className="badge badge-danger">3</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem' }}>Responders</span>
            <span className="badge badge-success">84</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.875rem' }}>Risk Zones</span>
            <span className="badge badge-warning">2</span>
          </div>
        </div>

        <button className="btn btn-surface" style={{ position: 'absolute', bottom: '1.5rem', right: '1.5rem', backgroundColor: 'white', border: '1px solid var(--border)', padding: '0.75rem', borderRadius: '0.5rem', boxShadow: 'var(--shadow-md)', cursor: 'pointer' }}>
          <Crosshair size={20} />
        </button>
      </div>
    </div>
  );
}
