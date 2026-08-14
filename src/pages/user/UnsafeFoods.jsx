import { useState, useEffect } from 'react';
import { XCircle, Eye, Download, X, AlertCircle } from 'lucide-react';
import { fetchDietNutrition } from '../../apis/dietNutritionApi';

export default function UnsafeFoods() {
  const [dbItems, setDbItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    const loadUnsafeFoods = async () => {
      try {
        setLoading(true);
        const res = await fetchDietNutrition('', 'Unsafe Foods');
        if (res && res.data && res.data.items) {
          setDbItems(res.data.items);
        } else {
          setDbItems([]);
        }
      } catch (err) {
        console.error('Failed to fetch unsafe foods:', err);
        setDbItems([]);
      } finally {
        setLoading(false);
      }
    };
    loadUnsafeFoods();
  }, []);

  const handleDownloadGuideline = (item) => {
    const headers = ['Title', 'Category', 'Restricted Foods to Avoid', 'Description'];
    const row = [
      `"${item.title}"`,
      '"Unsafe Foods"',
      `"${(item.restrictedFoods || item.title).replace(/"/g, '""')}"`,
      `"${(item.description || '').replace(/"/g, '""')}"`
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), row.join(',')].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `unsafe_foods_warning_${item.title.toLowerCase().replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="ms-card" style={{ minHeight: '60vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <div style={{ padding: '12px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: '12px' }}>
          <XCircle size={24} />
        </div>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--ms-primary)' }}>Unsafe Foods Warnings</h2>
          <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Dynamically managed by clinical nutrition database</span>
        </div>
      </div>
      <p style={{ color: 'var(--ms-text-muted)', marginBottom: '32px' }}>
        Foods to avoid or strictly limit to protect your kidney and heart health.
      </p>

      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          Loading unsafe foods database...
        </div>
      ) : dbItems.length === 0 ? (
        <div style={{ padding: '48px 24px', textAlign: 'center', background: 'var(--ms-surface)', borderRadius: '12px', border: '1px dashed var(--ms-border)' }}>
          <AlertCircle size={40} color="var(--ms-text-muted)" style={{ marginBottom: '12px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>No Unsafe Foods warnings found</h3>
          <p style={{ fontSize: '13px', color: 'var(--ms-text-muted)' }}>
            Warning items will appear here once added in the Admin Panel under category "Unsafe Foods".
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
          {dbItems.map((food, i) => (
            <div
              key={food.id || food._id || i}
              style={{
                padding: '24px 20px',
                border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: '12px',
                textAlign: 'center',
                background: 'rgba(239,68,68,0.03)',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between'
              }}
            >
              <div>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>⚠️</div>
                <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px', color: '#ef4444' }}>{food.title}</h3>
                <p style={{ fontSize: '13px', color: 'var(--ms-text-muted)', marginBottom: '16px', lineHeight: '1.4' }}>
                  {food.description}
                </p>
                {food.restrictedFoods && (
                  <div style={{ fontSize: '12px', color: '#ef4444', background: 'rgba(239,68,68,0.08)', padding: '6px 10px', borderRadius: '6px', marginBottom: '16px', fontWeight: '500' }}>
                    <strong>Avoid:</strong> {food.restrictedFoods}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                <button
                  onClick={() => setSelectedItem(food)}
                  style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-primary)', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                >
                  <Eye size={14} /> Details
                </button>
                <button
                  onClick={() => handleDownloadGuideline(food)}
                  style={{ flex: 1, padding: '8px', borderRadius: '6px', border: 'none', background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                >
                  <Download size={14} /> Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selectedItem && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '20px'
        }}>
          <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '12px', width: '100%', maxWidth: '480px', padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#ef4444' }}>{selectedItem.title} Warning</h3>
              <button onClick={() => setSelectedItem(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
              <p style={{ color: 'var(--ms-text-muted)', margin: 0 }}>{selectedItem.description}</p>

              {selectedItem.restrictedFoods && (
                <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <strong>Restricted / Dangerous Foods:</strong>
                  <p style={{ margin: '4px 0 0 0', color: 'var(--ms-text)' }}>{selectedItem.restrictedFoods}</p>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button onClick={() => handleDownloadGuideline(selectedItem)} className="ms-btn" style={{ padding: '8px 16px', width: 'auto', background: '#ef4444', display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <Download size={14} /> Download Warning
                </button>
                <button onClick={() => setSelectedItem(null)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-text)', cursor: 'pointer' }}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
