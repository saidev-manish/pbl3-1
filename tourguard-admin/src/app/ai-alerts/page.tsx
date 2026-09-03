import { BrainCircuit, Check, X, AlertTriangle } from 'lucide-react';

export default function AIAlerts() {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>AI Risk Alerts</h1>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BrainCircuit size={20} color="var(--warning)" /> Pending Human Review
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ border: '1px solid var(--warning)', borderRadius: '0.5rem', overflow: 'hidden' }}>
            <div style={{ backgroundColor: 'var(--warning-light)', padding: '1rem', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--warning)' }}>
              <div style={{ fontWeight: 700, color: 'var(--warning)' }}>HIGH RISK TOURIST ALERT</div>
              <div style={{ fontWeight: 700 }}>Risk Score: 82/100</div>
            </div>
            <div style={{ padding: '1.5rem', display: 'flex', gap: '2rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ marginBottom: '1rem' }}>
                  <div className="info-label">Tourist ID</div>
                  <div className="info-value">TOUR-IND-2026-8X92K</div>
                </div>
                <div>
                  <div className="info-label">AI Risk Factors Identified</div>
                  <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                    <li style={{ marginBottom: '0.25rem' }}>Significant route deviation (3km off planned itinerary)</li>
                    <li style={{ marginBottom: '0.25rem' }}>Prolonged inactivity in isolated area (2 hours)</li>
                    <li>Entering caution zone (Zone Beta) without prior notification</li>
                  </ul>
                </div>
              </div>
              
              <div style={{ width: '250px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <button className="btn btn-primary" style={{ justifyContent: 'center' }}><AlertTriangle size={16} /> Create Incident</button>
                <button className="btn btn-outline" style={{ justifyContent: 'center' }}>Contact Tourist</button>
                <button className="btn btn-outline" style={{ justifyContent: 'center' }}><Check size={16} /> Mark as Safe (Dismiss)</button>
              </div>
            </div>
          </div>

          <div style={{ border: '1px solid var(--border)', borderRadius: '0.5rem', overflow: 'hidden' }}>
            <div style={{ backgroundColor: '#F9FAFB', padding: '1rem', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, color: 'var(--text-muted)' }}>ELEVATED RISK ALERT</div>
              <div style={{ fontWeight: 700 }}>Risk Score: 65/100</div>
            </div>
            <div style={{ padding: '1.5rem', display: 'flex', gap: '2rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ marginBottom: '1rem' }}>
                  <div className="info-label">Tourist ID</div>
                  <div className="info-value">TOUR-IND-2026-9N22P</div>
                </div>
                <div>
                  <div className="info-label">AI Risk Factors Identified</div>
                  <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                    <li>Battery level critically low (5%) in remote area</li>
                  </ul>
                </div>
              </div>
              
              <div style={{ width: '250px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <button className="btn btn-outline" style={{ justifyContent: 'center' }}>Contact Tourist</button>
                <button className="btn btn-outline" style={{ justifyContent: 'center' }}><Check size={16} /> Dismiss</button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
