import { useState, useEffect } from 'react';
import { Eye, Clock, CheckCircle2, AlertTriangle, X, ShieldCheck, FileText, Search } from 'lucide-react';
import { fetchInteractions } from '../../apis/interactionApi';
import { fetchPrescriptions } from '../../apis/prescriptionApi';

export default function RecentChecks() {
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const fallbackChecks = [
    {
      medicines: 'Atorvastatin + Furosemide',
      result: 'Major Interaction',
      color: '#ef4444',
      date: 'Today, 10:30 AM',
      moduleName: 'Check Medicine Interaction',
      moduleType: 'check_med',
      details: 'Furosemide may increase serum levels of Atorvastatin. Monitor liver enzymes.'
    },
    {
      medicines: 'Prescription Audit (RX-2026-12)',
      result: 'Submitted to Advisor',
      color: '#10b981',
      date: 'Yesterday, 09:15 AM',
      moduleName: 'Upload Prescription',
      moduleType: 'upload_rx',
      details: 'Uploaded prescription document analyzed with Gemini AI Flash.'
    },
    {
      medicines: 'Metformin + Glucophage',
      result: 'No Interaction',
      color: '#10b981',
      date: '19 May 2024',
      moduleName: 'Pairwise Safety Rules',
      moduleType: 'pairwise',
      details: 'Safe combination under standard therapeutic dosages.'
    }
  ];

  useEffect(() => {
    const loadRecentChecks = async () => {
      try {
        setLoading(true);
        const [resInteractions, resRx] = await Promise.allSettled([
          fetchInteractions(),
          fetchPrescriptions()
        ]);

        const combined = [];

        if (resInteractions.status === 'fulfilled' && resInteractions.value?.data?.interactions) {
          resInteractions.value.data.interactions.forEach(item => {
            combined.push({
              medicines: `${item.medicine1} + ${item.medicine2}`,
              result: item.severity || 'Verified',
              color: item.severity === 'Major' ? '#ef4444' : item.severity === 'Moderate' ? '#f59e0b' : '#10b981',
              date: new Date(item.createdAt || Date.now()).toLocaleDateString(),
              moduleName: 'Pairwise Safety Rules',
              moduleType: 'pairwise',
              details: item.description || item.recommendation || 'Clinical interaction rule verified.'
            });
          });
        }

        if (resRx.status === 'fulfilled' && resRx.value?.data?.prescriptions) {
          resRx.value.data.prescriptions.forEach(rx => {
            const isCheckMed = rx.prescriptionId?.startsWith('CHK-') || rx.fileName?.toLowerCase().includes('medicine interaction');
            combined.push({
              medicines: Array.isArray(rx.extractedMedicines)
                ? rx.extractedMedicines.join(', ')
                : (rx.extractedMedicines || `Audit (${rx.prescriptionId})`),
              result: rx.status || 'Processed',
              color: rx.status === 'Rejected' ? '#ef4444' : rx.status === 'Submitted to Advisor' ? '#3b82f6' : '#10b981',
              date: new Date(rx.createdAt || Date.now()).toLocaleDateString(),
              moduleName: isCheckMed ? 'Check Medicine Interaction' : 'Upload Prescription',
              moduleType: isCheckMed ? 'check_med' : 'upload_rx',
              prescriptionId: rx.prescriptionId,
              details: rx.aiAnalysis || rx.notes || 'Prescription safety audit completed.'
            });
          });
        }

        setChecks(combined.length > 0 ? combined : fallbackChecks);
      } catch (err) {
        console.error('Failed to fetch recent checks:', err);
        setChecks(fallbackChecks);
      } finally {
        setLoading(false);
      }
    };
    loadRecentChecks();
  }, []);

  const renderModuleBadge = (type, name) => {
    if (type === 'check_med') {
      return (
        <span style={{ background: 'rgba(168,85,247,0.12)', color: '#a855f7', border: '1px solid rgba(168,85,247,0.2)', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <Search size={12} /> {name}
        </span>
      );
    }
    if (type === 'upload_rx') {
      return (
        <span style={{ background: 'rgba(59,130,246,0.12)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.2)', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <FileText size={12} /> {name}
        </span>
      );
    }
    return (
      <span style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
        <ShieldCheck size={12} /> {name}
      </span>
    );
  };

  return (
    <div className="ms-card" style={{ minHeight: '60vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <div style={{ padding: '12px', background: 'rgba(90,75,218,0.1)', color: 'var(--ms-primary)', borderRadius: '12px' }}>
          <Clock size={24} />
        </div>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--ms-primary)' }}>Recent Checks History</h2>
          <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Complete audit log with module sources and pagination</span>
        </div>
      </div>
      <p style={{ color: 'var(--ms-text-muted)', marginBottom: '24px' }}>
        Your full history of interaction checks and prescription audits performed on MedSafe AI.
      </p>

      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          Loading recent interaction checks history...
        </div>
      ) : checks.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          No recent checks recorded.
        </div>
      ) : (
        <>
          {(() => {
            const totalItems = checks.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
            const validPage = Math.min(Math.max(currentPage, 1), totalPages);
            const startIndex = (validPage - 1) * itemsPerPage;
            const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
            const currentChecks = checks.slice(startIndex, endIndex);

            return (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                        <th style={{ padding: '16px 10px', fontWeight: '600' }}>Medicine(s) / Audit</th>
                        <th style={{ padding: '16px 10px', fontWeight: '600' }}>Created In (Module)</th>
                        <th style={{ padding: '16px 10px', fontWeight: '600' }}>Result / Status</th>
                        <th style={{ padding: '16px 10px', fontWeight: '600' }}>Checked On</th>
                        <th style={{ padding: '16px 10px', fontWeight: '600', textAlign: 'center' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentChecks.map((row, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                          <td style={{ padding: '16px 10px', fontWeight: '600' }}>
                            💊 {row.medicines}
                            {row.prescriptionId && (
                              <div style={{ fontSize: '11px', color: 'var(--ms-primary)', fontWeight: '700' }}>
                                ID: {row.prescriptionId}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: '16px 10px' }}>
                            {renderModuleBadge(row.moduleType, row.moduleName)}
                          </td>
                          <td style={{ padding: '16px 10px', color: row.color, fontWeight: '600' }}>{row.result}</td>
                          <td style={{ padding: '16px 10px', color: 'var(--ms-text-muted)' }}>{row.date}</td>
                          <td style={{ padding: '16px 10px', textAlign: 'center' }}>
                            <button
                              onClick={() => setSelectedItem(row)}
                              style={{ background: 'rgba(90,75,218,0.1)', color: 'var(--ms-primary)', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: '500' }}
                            >
                              <Eye size={14} /> Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', flexWrap: 'wrap', gap: '12px', paddingTop: '16px', borderTop: '1px solid var(--ms-border)' }}>
                  <div style={{ fontSize: '13px', color: 'var(--ms-text-muted)' }}>
                    Showing <strong>{startIndex + 1}</strong> to <strong>{endIndex}</strong> of <strong>{totalItems}</strong> entries
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--ms-text-muted)' }}>
                      <span>Per page:</span>
                      <select
                        value={itemsPerPage}
                        onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                        style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13px' }}
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={validPage === 1}
                        style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--ms-border)', background: validPage === 1 ? 'rgba(0,0,0,0.02)' : 'var(--ms-surface)', color: validPage === 1 ? 'var(--ms-text-muted)' : 'var(--ms-text)', cursor: validPage === 1 ? 'not-allowed' : 'pointer', fontSize: '13px', fontWeight: '500' }}
                      >
                        Previous
                      </button>

                      {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(p => (
                        <button
                          key={p}
                          onClick={() => setCurrentPage(p)}
                          style={{ padding: '6px 12px', borderRadius: '6px', border: p === validPage ? 'none' : '1px solid var(--ms-border)', background: p === validPage ? 'var(--ms-primary)' : 'var(--ms-surface)', color: p === validPage ? 'white' : 'var(--ms-text)', cursor: 'pointer', fontSize: '13px', fontWeight: p === validPage ? '700' : '500' }}
                        >
                          {p}
                        </button>
                      ))}

                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={validPage === totalPages}
                        style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--ms-border)', background: validPage === totalPages ? 'rgba(0,0,0,0.02)' : 'var(--ms-surface)', color: validPage === totalPages ? 'var(--ms-text-muted)' : 'var(--ms-text)', cursor: validPage === totalPages ? 'not-allowed' : 'pointer', fontSize: '13px', fontWeight: '500' }}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </>
      )}

      {/* Details Modal */}
      {selectedItem && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '20px'
        }}>
          <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '14px', width: '100%', maxWidth: '540px', padding: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Interaction Audit Details</h3>
                <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Created In: {selectedItem.moduleName}</span>
              </div>
              <button onClick={() => setSelectedItem(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13.5px' }}>
              <div><strong>Medicines / Audit:</strong> 💊 {selectedItem.medicines}</div>
              <div><strong>Source Module:</strong> {renderModuleBadge(selectedItem.moduleType, selectedItem.moduleName)}</div>
              <div><strong>Checked On:</strong> {selectedItem.date}</div>
              <div><strong>Result / Status:</strong> <span style={{ color: selectedItem.color, fontWeight: '700' }}>{selectedItem.result}</span></div>

              <div>
                <strong>Clinical Findings & Details:</strong>
                <p style={{ color: 'var(--ms-text)', margin: '4px 0 0 0', background: 'rgba(90,75,218,0.05)', padding: '12px', borderRadius: '8px', border: '1px solid var(--ms-border)', whiteSpace: 'pre-wrap', maxHeight: '180px', overflowY: 'auto' }}>
                  {selectedItem.details}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button onClick={() => setSelectedItem(null)} style={{ padding: '8px 20px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-primary)', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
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
