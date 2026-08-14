import {
  Users, Pill, RefreshCcw, FileText, Calendar, ChevronDown, AlertTriangle
} from 'lucide-react';

export default function AdminLanding() {
  return (
    <>
      {/* Date Filter */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--ms-surface)', padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', fontSize: '13px', fontWeight: '500' }}>
          <Calendar size={16} color="var(--ms-text-muted)" />
          May 14, 2024 - May 20, 2024
          <ChevronDown size={14} color="var(--ms-text-muted)" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="ms-stat-grid">
        <div className="ms-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(90,75,218,0.1)' }}>
              <Users size={20} color="var(--ms-primary)" />
            </div>
            <span style={{ fontSize: '13px', color: 'var(--ms-text-muted)', fontWeight: '500' }}>Total Users</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>1,248</div>
          <div className="ms-badge success">↑ 12.5% from last week</div>
        </div>

        <div className="ms-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(16,185,129,0.1)' }}>
              <Pill size={20} color="#10b981" />
            </div>
            <span style={{ fontSize: '13px', color: 'var(--ms-text-muted)', fontWeight: '500' }}>Total Medicines</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>2,145</div>
          <div className="ms-badge success">↑ 8.7% from last week</div>
        </div>

        <div className="ms-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(245,158,11,0.1)' }}>
              <RefreshCcw size={20} color="#f59e0b" />
            </div>
            <span style={{ fontSize: '13px', color: 'var(--ms-text-muted)', fontWeight: '500' }}>Total Interactions</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>3,568</div>
          <div className="ms-badge success">↑ 15.3% from last week</div>
        </div>

        <div className="ms-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)' }}>
              <AlertTriangle size={20} color="#ef4444" />
            </div>
            <span style={{ fontSize: '13px', color: 'var(--ms-text-muted)', fontWeight: '500' }}>Major Interactions</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#ef4444', marginBottom: '8px' }}>892</div>
          <div className="ms-badge danger">↑ 6.4% from last week</div>
        </div>

        <div className="ms-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(59,130,246,0.1)' }}>
              <FileText size={20} color="#3b82f6" />
            </div>
            <span style={{ fontSize: '13px', color: 'var(--ms-text-muted)', fontWeight: '500' }}>Reports Generated</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>1,025</div>
          <div className="ms-badge success">↑ 9.2% from last week</div>
        </div>
      </div>

      {/* Middle Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        {/* Chart Placeholder */}
        <div className="ms-card" style={{ gridColumn: 'span 1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600' }}>Interaction Overview</h3>
            <div style={{ fontSize: '12px', color: 'var(--ms-text-muted)', border: '1px solid var(--ms-border)', padding: '2px 8px', borderRadius: '4px' }}>This Week v</div>
          </div>
          {/* Mock chart area */}
          <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '8px', paddingBottom: '20px', position: 'relative', borderBottom: '1px solid var(--ms-border)', borderLeft: '1px solid var(--ms-border)' }}>
            <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, background: 'linear-gradient(to top, rgba(16,185,129,0.1), transparent)' }}></div>
            {[40, 60, 45, 70, 50, 80, 60].map((h, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
                <div style={{ width: '4px', height: `${h}%`, background: '#10b981', borderRadius: '2px', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '-4px', left: '-3px', width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Table Placeholder */}
        <div className="ms-card" style={{ gridColumn: 'span 1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600' }}>Recent Interactions</h3>
            <a href="#" style={{ fontSize: '12px', color: 'var(--ms-primary)' }}>View All</a>
          </div>
          <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                <th style={{ padding: '8px 0', fontWeight: '500' }}>Medicine 1 + Medicine 2</th>
                <th style={{ padding: '8px 0', fontWeight: '500' }}>Severity</th>
              </tr>
            </thead>
            <tbody>
              {[
                { m: 'Atorvastatin + Furosemide', s: 'Major', c: '#ef4444' },
                { m: 'Ramipril + Spironolactone', s: 'Major', c: '#ef4444' },
                { m: 'Metformin + Furosemide', s: 'Minor', c: '#f59e0b' },
                { m: 'Aspirin + Clopidogrel', s: 'No Interaction', c: '#10b981' },
              ].map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                  <td style={{ padding: '12px 0', fontWeight: '500' }}>{row.m}</td>
                  <td style={{ padding: '12px 0', color: row.c, fontWeight: '500' }}>{row.s}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Top Medicines */}
        <div className="ms-card" style={{ gridColumn: 'span 1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600' }}>Top Medicines</h3>
            <a href="#" style={{ fontSize: '12px', color: 'var(--ms-primary)' }}>View All</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { n: '1', m: 'Furosemide', i: '456', bg: 'var(--ms-primary)' },
              { n: '2', m: 'Atorvastatin', i: '389', bg: '#10b981' },
              { n: '3', m: 'Ramipril', i: '298', bg: '#f59e0b' },
              { n: '4', m: 'Spironolactone', i: '276', bg: '#3b82f6' },
            ].map(item => (
              <div key={item.n} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '4px', background: item.bg, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '600' }}>{item.n}</div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '600' }}>{item.m}</div>
                  <div style={{ fontSize: '11px', color: 'var(--ms-text-muted)' }}>Interactions: {item.i}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Content Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
        <div className="ms-card">
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '16px' }}>User Registrations</h3>
          <div style={{ height: '120px', display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
            {[30, 50, 40, 80, 60, 100, 70].map((h, i) => (
              <div key={i} style={{ flex: 1, background: 'rgba(90,75,218,0.5)', height: `${h}%`, borderRadius: '4px 4px 0 0' }}></div>
            ))}
          </div>
        </div>
        <div className="ms-card">
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '16px' }}>Interaction Severity</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div style={{ width: '100px', height: '100px', borderRadius: '50%', border: '16px solid', borderColor: '#10b981 #10b981 #f59e0b #ef4444' }}></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></div> No Interaction (65.2%)</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }}></div> Minor Interaction (23.1%)</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }}></div> Major Interaction (11.7%)</div>
            </div>
          </div>
        </div>
        <div className="ms-card">
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '16px' }}>System Overview</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--ms-text-muted)' }}><Users size={16} /> Active Users (Today)</div>
              <div style={{ fontWeight: '600' }}>342</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--ms-text-muted)' }}><RefreshCcw size={16} /> Interactions Checked (Today)</div>
              <div style={{ fontWeight: '600' }}>1,254</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--ms-text-muted)' }}><Activity size={16} /> Average Response Time</div>
              <div style={{ fontWeight: '600' }}>1.2s</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const Activity = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
  </svg>
);
