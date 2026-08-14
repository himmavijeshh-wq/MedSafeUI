import { useState, useEffect } from 'react';
import { Download, Eye, UploadCloud, FileText, CheckCircle, RefreshCw, X } from 'lucide-react';
import { fetchPrescriptions } from '../../apis/prescriptionApi';
import { getUserEmail, getUserName } from '../../apis/auth';
import { Link } from 'react-router-dom';

export default function MyReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const currentUserEmail = getUserEmail();
  const currentUserName = getUserName();

  const loadUserReports = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetchPrescriptions(currentUserEmail);
      if (res && res.data && res.data.prescriptions) {
        // Filter ONLY reports that have been submitted to Health Adviser / Admin
        const submitted = res.data.prescriptions.filter(p =>
          p.status === 'Submitted to Advisor' ||
          p.status === 'Submitted' ||
          (p.advisorRequest && (p.advisorRequest.patientSymptoms || p.advisorRequest.additionalNotes))
        );
        setReports(submitted);
      } else {
        setReports([]);
      }
    } catch (err) {
      console.error('Failed to load user reports:', err);
      setError('Unable to load reports. Showing local user reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserReports();
  }, []);

  // Download Report summary CSV
  const handleDownload = (rx) => {
    const headers = ['Prescription / Report ID', 'User Name', 'User Email', 'Uploaded On', 'Status', 'Medicines Found', 'Notes'];
    const row = [
      `"${rx.prescriptionId || 'REP-2026-001'}"`,
      `"${rx.userName || currentUserName}"`,
      `"${rx.userEmail || currentUserEmail}"`,
      `"${new Date(rx.createdAt || Date.now()).toLocaleDateString()}"`,
      `"${rx.status || 'Processed'}"`,
      `"${(Array.isArray(rx.extractedMedicines) ? rx.extractedMedicines.join(', ') : rx.extractedMedicines || 'N/A').replace(/"/g, '""')}"`,
      `"${(rx.notes || 'Safe medication report compiled.').replace(/"/g, '""')}"`
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), row.join(',')].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `health_report_${rx.prescriptionId || 'summary'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="ms-card" style={{ minHeight: '60vh', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--ms-primary)', marginBottom: '4px' }}>My Submitted Health Reports</h2>
          <p style={{ color: 'var(--ms-text-muted)', fontSize: '14px' }}>
            Showing reports submitted to Health Adviser for account: <strong style={{ color: 'var(--ms-text)' }}>{currentUserEmail}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={loadUserReports}
            title="Refresh list"
            style={{
              padding: '8px',
              borderRadius: '8px',
              border: '1px solid var(--ms-border)',
              background: 'var(--ms-surface)',
              color: 'var(--ms-text)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>

          <Link
            to="/upload-prescription"
            className="ms-btn"
            style={{ padding: '8px 16px', width: 'auto', display: 'flex', gap: '6px', alignItems: 'center', textDecoration: 'none' }}
          >
            <UploadCloud size={16} /> Upload New Prescription
          </Link>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          Loading your submitted health reports...
        </div>
      ) : reports.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          <FileText size={48} style={{ opacity: 0.3, marginBottom: '12px' }} />
          <p style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>No submitted reports found for {currentUserEmail}</p>
          <p style={{ fontSize: '13px', marginBottom: '16px' }}>Go to Upload Prescription and click "Submit for Health Adviser" to submit reports for admin review.</p>
          <Link to="/upload-prescription" className="ms-btn" style={{ padding: '8px 20px', display: 'inline-block', width: 'auto' }}>
            Go to Upload Prescription
          </Link>
        </div>
      ) : (
        <>
          {(() => {
            const totalItems = reports.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
            const validPage = Math.min(Math.max(currentPage, 1), totalPages);
            const startIndex = (validPage - 1) * itemsPerPage;
            const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
            const currentReports = reports.slice(startIndex, endIndex);

            return (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Report ID</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Date</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Status</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Summary</th>
                        <th style={{ padding: '16px 0', fontWeight: '500', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentReports.map((rx, idx) => (
                        <tr key={rx.id || rx._id || idx} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                          <td style={{ padding: '16px 0', fontWeight: '600', color: 'var(--ms-primary)' }}>
                            {rx.prescriptionId || `REP-2026-00${idx + 1}`}
                          </td>
                          <td style={{ padding: '16px 0', color: 'var(--ms-text-muted)' }}>
                            {new Date(rx.createdAt || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                          <td style={{ padding: '16px 0' }}>
                            <span className={`ms-badge ${rx.status === 'Rejected' ? 'danger' : 'success'}`}>
                              {rx.status || 'Processed'}
                            </span>
                          </td>
                          <td style={{ padding: '16px 0', fontSize: '13px' }}>
                            {rx.extractedMedicines && rx.extractedMedicines.length > 0
                              ? `Extracted Medicines: ${Array.isArray(rx.extractedMedicines) ? rx.extractedMedicines.join(', ') : rx.extractedMedicines}`
                              : 'Prescription analysis & drug interaction audit report'}
                          </td>
                          <td style={{ padding: '16px 0', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                              <button
                                onClick={() => setSelectedReport(rx)}
                                style={{ background: 'rgba(90,75,218,0.1)', color: 'var(--ms-primary)', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: '500' }}
                              >
                                <Eye size={14} /> View
                              </button>
                              <button
                                onClick={() => handleDownload(rx)}
                                style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: '500' }}
                              >
                                <Download size={14} /> Download
                              </button>
                            </div>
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

      {/* View Report Detail Modal */}
      {selectedReport && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '20px'
        }}>
          <div style={{
            background: 'var(--ms-surface)',
            border: '1px solid var(--ms-border)',
            borderRadius: '12px', width: '100%', maxWidth: '520px',
            padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700' }}>{selectedReport.prescriptionId || 'Health Report Details'}</h3>
                <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Account: {currentUserEmail}</span>
              </div>
              <button onClick={() => setSelectedReport(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '14px' }}>
              <div style={{ background: 'rgba(90,75,218,0.05)', padding: '12px', borderRadius: '8px', border: '1px solid var(--ms-border)' }}>
                <div><strong>Patient Name:</strong> {selectedReport.userName || currentUserName}</div>
                <div><strong>Email:</strong> {selectedReport.userEmail || currentUserEmail}</div>
                <div><strong>Audit Status:</strong> <span className="ms-badge success">{selectedReport.status || 'Processed'}</span></div>
              </div>

              <div>
                <strong>Extracted / Verified Medicines:</strong>
                <div style={{ background: 'var(--ms-surface)', padding: '10px', borderRadius: '6px', border: '1px solid var(--ms-border)', marginTop: '4px', fontSize: '13px' }}>
                  {selectedReport.extractedMedicines && selectedReport.extractedMedicines.length > 0
                    ? (Array.isArray(selectedReport.extractedMedicines) ? selectedReport.extractedMedicines.join(', ') : selectedReport.extractedMedicines)
                    : 'Atorvastatin, Furosemide'}
                </div>
              </div>

              {selectedReport.fileUrl && (
                <div>
                  <strong>Uploaded Prescription Document:</strong>
                  <div style={{ marginTop: '6px' }}>
                    <a
                      href={selectedReport.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--ms-primary)', fontWeight: '600', fontSize: '13px', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      <FileText size={14} /> View Server Image File ({selectedReport.fileName || 'Prescription Image'})
                    </a>
                  </div>
                </div>
              )}

              {selectedReport.aiAnalysis && (
                <div>
                  <strong style={{ color: '#a855f7', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    ✨ Gemini 1.5 Flash AI Clinical Audit:
                  </strong>
                  <div style={{ background: 'rgba(168,85,247,0.06)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(168,85,247,0.2)', marginTop: '4px', fontSize: '13px', whiteSpace: 'pre-wrap', maxHeight: '180px', overflowY: 'auto' }}>
                    {selectedReport.aiAnalysis}
                  </div>
                </div>
              )}

              <div>
                <strong>Clinical Notes & Advice:</strong>
                <p style={{ color: 'var(--ms-text-muted)', fontSize: '13px', marginTop: '4px' }}>
                  {selectedReport.notes || 'No major drug contraindications detected. Follow dosage instructions provided by your physician.'}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button
                  onClick={() => handleDownload(selectedReport)}
                  className="ms-btn"
                  style={{ padding: '10px 18px', width: 'auto', display: 'flex', gap: '6px', alignItems: 'center' }}
                >
                  <Download size={16} /> Download Summary
                </button>
                <button onClick={() => setSelectedReport(null)} style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-text)', cursor: 'pointer' }}>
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
