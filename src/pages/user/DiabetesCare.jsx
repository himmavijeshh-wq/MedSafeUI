import { useState, useEffect } from 'react';
import { Activity, Eye, Download, X, AlertCircle } from 'lucide-react';
import { fetchDietNutrition } from '../../apis/dietNutritionApi';

export default function DiabetesCare() {
  const [dbItems, setDbItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Diabetes');
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    const loadDiabetesCare = async () => {
      try {
        setLoading(true);
        const res = await fetchDietNutrition('', selectedCategory);
        if (res && res.data && res.data.items) {
          setDbItems(res.data.items);
        } else {
          setDbItems([]);
        }
      } catch (err) {
        console.error('Failed to fetch diabetes care guidelines:', err);
        setDbItems([]);
      } finally {
        setLoading(false);
      }
    };
    loadDiabetesCare();
  }, [selectedCategory]);

  const handleDownloadGuideline = (item) => {
    const headers = ['Title', 'Category', 'Description', 'Allowed Foods', 'Restricted Foods'];
    const row = [
      `"${item.title}"`,
      `"${item.category || selectedCategory}"`,
      `"${(item.description || '').replace(/"/g, '""')}"`,
      `"${(item.allowedFoods || '').replace(/"/g, '""')}"`,
      `"${(item.restrictedFoods || '').replace(/"/g, '""')}"`
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), row.join(',')].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `diabetes_care_${item.title.toLowerCase().replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="ms-card" style={{ minHeight: '60vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '12px', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', borderRadius: '12px' }}>
            <Activity size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--ms-primary)' }}>Diabetes Care Guide</h2>
            <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Showing guidelines for: <strong>{selectedCategory}</strong></span>
          </div>
        </div>

        {/* Category Switcher Dropdown */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            border: '1px solid var(--ms-border)',
            background: 'var(--ms-surface)',
            color: 'var(--ms-text)',
            fontSize: '13px',
            fontWeight: '600'
          }}
        >
          <option value="Diabetes">Diabetes</option>
          <option value="Kidney Care">Kidney Care</option>
          <option value="Heart Care">Heart Care</option>
          <option value="Safe Foods">Safe Foods</option>
          <option value="Unsafe Foods">Unsafe Foods</option>
          <option value="General Health">General Health</option>
        </select>
      </div>

      <p style={{ color: 'var(--ms-text-muted)', marginBottom: '32px' }}>
        Essential dietary guidelines, glycemic management tips, and blood sugar recommendations.
      </p>

      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          Loading Diabetes Care database...
        </div>
      ) : dbItems.length === 0 ? (
        <div style={{ padding: '48px 24px', textAlign: 'center', background: 'var(--ms-surface)', borderRadius: '12px', border: '1px dashed var(--ms-border)' }}>
          <AlertCircle size={40} color="var(--ms-text-muted)" style={{ marginBottom: '12px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>No guidelines found for {selectedCategory}</h3>
          <p style={{ fontSize: '13px', color: 'var(--ms-text-muted)' }}>
            Guideline items will appear here once created in the Admin Panel under category "{selectedCategory}".
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {dbItems.map((item, i) => (
            <div
              key={item.id || item._id || i}
              style={{
                padding: '24px',
                border: '1px solid var(--ms-border)',
                borderRadius: '12px',
                background: 'rgba(59,130,246,0.02)',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between'
              }}
            >
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '10px', color: '#3b82f6' }}>{item.title}</h3>
                <p style={{ fontSize: '13.5px', color: 'var(--ms-text-muted)', marginBottom: '16px', lineHeight: '1.5' }}>
                  {item.description}
                </p>

                {item.allowedFoods && (
                  <div style={{ fontSize: '12px', color: '#10b981', background: 'rgba(16,185,129,0.08)', padding: '6px 10px', borderRadius: '6px', marginBottom: '8px' }}>
                    <strong>Diabetic Friendly:</strong> {item.allowedFoods}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                <button
                  onClick={() => setSelectedItem(item)}
                  style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-primary)', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                >
                  <Eye size={14} /> Full Guide
                </button>
                <button
                  onClick={() => handleDownloadGuideline(item)}
                  style={{ flex: 1, padding: '8px', borderRadius: '6px', border: 'none', background: 'rgba(59,130,246,0.15)', color: '#3b82f6', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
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
          <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '12px', width: '100%', maxWidth: '500px', padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#3b82f6' }}>{selectedItem.title}</h3>
              <button onClick={() => setSelectedItem(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
              <p style={{ color: 'var(--ms-text)', margin: 0, lineHeight: '1.5' }}>{selectedItem.description}</p>

              {selectedItem.allowedFoods && (
                <div style={{ padding: '10px 12px', borderRadius: '8px', background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>
                  <strong>Diabetic Friendly Foods:</strong> {selectedItem.allowedFoods}
                </div>
              )}

              {selectedItem.restrictedFoods && (
                <div style={{ padding: '10px 12px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>
                  <strong>Foods to Limit:</strong> {selectedItem.restrictedFoods}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button onClick={() => handleDownloadGuideline(selectedItem)} className="ms-btn" style={{ padding: '8px 16px', width: 'auto', background: '#3b82f6', display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <Download size={14} /> Download Guide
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
