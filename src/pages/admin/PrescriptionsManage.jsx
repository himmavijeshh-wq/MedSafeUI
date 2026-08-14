import { useState, useEffect } from 'react';
import { FileText, Eye, Download, Plus, Trash2, CheckCircle, Search, RefreshCw, X } from 'lucide-react';
import { fetchPrescriptions, addPrescription, editPrescription, removePrescription } from '../../apis/prescriptionApi';

export default function PrescriptionsManage() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null); // for View/Edit modal
  const [formData, setFormData] = useState({
    userName: '',
    userEmail: '',
    fileName: 'prescription_document.pdf',
    status: 'Pending',
    extractedMedicines: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Fetch prescriptions on mount
  const loadPrescriptions = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetchPrescriptions(searchQuery);
      if (res && res.data && res.data.prescriptions) {
        setPrescriptions(res.data.prescriptions);
      } else {
        setPrescriptions([]);
      }
    } catch (err) {
      console.error('Failed to load prescriptions:', err);
      setError(err.response?.data?.message || 'Failed to fetch prescriptions from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const notify = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setFormData({
      userName: '',
      userEmail: '',
      fileName: 'prescription_document.pdf',
      status: 'Pending',
      extractedMedicines: '',
      notes: ''
    });
    setModalError('');
    setShowCreateModal(true);
  };

  // Open View/Edit Audit Modal
  const handleOpenView = (rx) => {
    setSelectedPrescription(rx);
    setFormData({
      userName: rx.userName || '',
      userEmail: rx.userEmail || '',
      fileName: rx.fileName || 'prescription_document.pdf',
      status: rx.status || 'Pending',
      extractedMedicines: Array.isArray(rx.extractedMedicines) ? rx.extractedMedicines.join(', ') : (rx.extractedMedicines || ''),
      notes: rx.notes || ''
    });
    setModalError('');
  };

  // Submit Create Prescription
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError('');

    try {
      await addPrescription(formData);
      notify('Prescription record created successfully!');
      setShowCreateModal(false);
      loadPrescriptions();
    } catch (err) {
      console.error('Create prescription error:', err);
      setModalError(err.response?.data?.message || 'Failed to create prescription.');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Update Audit Status
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError('');

    try {
      const rxId = selectedPrescription.id || selectedPrescription._id;
      await editPrescription(rxId, formData);
      notify('Prescription audit updated successfully!');
      setSelectedPrescription(null);
      loadPrescriptions();
    } catch (err) {
      console.error('Update prescription error:', err);
      setModalError(err.response?.data?.message || 'Failed to update prescription audit.');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Prescription
  const handleDelete = async (rx) => {
    const rxId = rx.id || rx._id;
    if (window.confirm(`Are you sure you want to delete prescription record "${rx.prescriptionId}"?`)) {
      try {
        await removePrescription(rxId);
        setPrescriptions(prescriptions.filter(p => (p.id !== rxId && p._id !== rxId)));
        notify('Prescription record deleted successfully!');
      } catch (err) {
        console.error('Delete error:', err);
        alert(err.response?.data?.message || 'Failed to delete prescription');
      }
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (prescriptions.length === 0) {
      alert('No prescription records to export.');
      return;
    }

    const headers = ['Prescription ID', 'User Name', 'User Email', 'File Name', 'Uploaded Date', 'Status', 'Extracted Medicines'];
    const rows = prescriptions.map(p => [
      `"${p.prescriptionId}"`,
      `"${p.userName}"`,
      `"${p.userEmail}"`,
      `"${p.fileName || 'prescription_document.pdf'}"`,
      `"${new Date(p.createdAt).toLocaleDateString()}"`,
      `"${p.status}"`,
      `"${(Array.isArray(p.extractedMedicines) ? p.extractedMedicines.join('; ') : '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `medsafe_prescriptions_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Status Badge Class / Style
  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Submitted to Advisor':
        return <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', background: 'rgba(168,85,247,0.15)', color: '#a855f7' }}>Submitted to Advisor</span>;
      case 'Processed':
        return <span className="ms-badge success">Processed</span>;
      case 'Processing':
        return <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>Processing</span>;
      case 'Rejected':
        return <span className="ms-badge danger">Rejected</span>;
      case 'Pending':
      default:
        return <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>Pending</span>;
    }
  };

  // Filter prescriptions
  const filteredPrescriptions = prescriptions.filter(p =>
    p.prescriptionId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.userEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.status?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="ms-card" style={{ minHeight: '60vh', position: 'relative' }}>
      {/* Banner Notifications */}
      {successMsg && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '8px',
          background: 'rgba(16,185,129,0.15)',
          color: '#10b981',
          border: '1px solid rgba(16,185,129,0.3)',
          marginBottom: '16px',
          fontSize: '14px',
          fontWeight: '500',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle size={18} />
          {successMsg}
        </div>
      )}

      {error && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '8px',
          background: 'rgba(239,68,68,0.15)',
          color: '#ef4444',
          border: '1px solid rgba(239,68,68,0.3)',
          marginBottom: '16px',
          fontSize: '14px',
          fontWeight: '500'
        }}>
          {error}
        </div>
      )}

      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Prescriptions Audit</h2>
          <span style={{ fontSize: '13px', color: 'var(--ms-text-muted)' }}>
            Total Audit Records: {prescriptions.length}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', width: '220px' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ms-text-muted)' }} />
            <input
              type="text"
              placeholder="Search prescriptions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px 8px 34px',
                borderRadius: '8px',
                border: '1px solid var(--ms-border)',
                background: 'var(--ms-surface)',
                color: 'var(--ms-text)',
                fontSize: '13px'
              }}
            />
          </div>

          <button
            onClick={loadPrescriptions}
            title="Refresh List"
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

          <button
            onClick={handleOpenCreate}
            className="ms-btn"
            style={{ padding: '8px 16px', width: 'auto', display: 'flex', gap: '6px', alignItems: 'center' }}
          >
            <Plus size={16} /> Add Prescription
          </button>

          <button
            onClick={handleExportCSV}
            className="ms-btn"
            style={{ padding: '8px 16px', width: 'auto', background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', color: 'var(--ms-text)', display: 'flex', gap: '6px', alignItems: 'center' }}
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {/* Table View */}
      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          Loading prescriptions audit records from database...
        </div>
      ) : filteredPrescriptions.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          {searchQuery ? 'No prescriptions match your search.' : 'No prescription records found in database. Click "+ Add Prescription" to create one.'}
        </div>
      ) : (
        <>
          {(() => {
            const totalItems = filteredPrescriptions.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
            const validPage = Math.min(Math.max(currentPage, 1), totalPages);
            const startIndex = (validPage - 1) * itemsPerPage;
            const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
            const currentPrescriptions = filteredPrescriptions.slice(startIndex, endIndex);

            return (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>ID</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>User</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Uploaded On</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Status</th>
                        <th style={{ padding: '16px 0', fontWeight: '500', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentPrescriptions.map(rx => (
                        <tr key={rx.id || rx._id} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                          <td style={{ padding: '16px 0', fontWeight: '600' }}>{rx.prescriptionId}</td>
                          <td style={{ padding: '16px 0' }}>
                            <div style={{ fontWeight: '500' }}>{rx.userName}</div>
                            <div style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>{rx.userEmail}</div>
                          </td>
                          <td style={{ padding: '16px 0', color: 'var(--ms-text-muted)' }}>
                            {new Date(rx.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                          <td style={{ padding: '16px 0' }}>
                            {renderStatusBadge(rx.status)}
                          </td>
                          <td style={{ padding: '16px 0', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                              <button
                                onClick={() => handleOpenView(rx)}
                                title="View / Audit Prescription"
                                style={{ background: 'transparent', color: '#3b82f6', border: 'none', cursor: 'pointer', padding: '4px' }}
                              >
                                <Eye size={16} />
                              </button>
                              <button
                                onClick={handleExportCSV}
                                title="Download Data"
                                style={{ background: 'transparent', color: '#10b981', border: 'none', cursor: 'pointer', padding: '4px' }}
                              >
                                <Download size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(rx)}
                                title="Delete Prescription"
                                style={{ background: 'transparent', color: '#ef4444', border: 'none', cursor: 'pointer', padding: '4px' }}
                              >
                                <Trash2 size={16} />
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

      {/* Create Prescription Modal */}
      {showCreateModal && (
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
            borderRadius: '12px', width: '100%', maxWidth: '500px',
            padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Add Prescription Record</h3>
              <button onClick={() => setShowCreateModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div style={{ padding: '10px', borderRadius: '6px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontSize: '13px', marginBottom: '16px' }}>
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>User Name *</label>
                <input
                  type="text" required placeholder="e.g. John Doe"
                  value={formData.userName} onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>User Email *</label>
                <input
                  type="email" required placeholder="e.g. john@example.com"
                  value={formData.userEmail} onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>File Name</label>
                  <input
                    type="text" value={formData.fileName} onChange={(e) => setFormData({ ...formData, fileName: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Status</label>
                  <select
                    value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Processed">Processed</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Extracted Medicines (comma separated)</label>
                <input
                  type="text" placeholder="e.g. Atorvastatin, Furosemide"
                  value={formData.extractedMedicines} onChange={(e) => setFormData({ ...formData, extractedMedicines: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-text)', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={submitting} className="ms-btn" style={{ padding: '10px 20px', width: 'auto' }}>
                  {submitting ? 'Creating...' : 'Create Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View / Edit Audit Modal */}
      {selectedPrescription && (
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Prescription Details ({selectedPrescription.prescriptionId})</h3>
                <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Audit Record</span>
              </div>
              <button onClick={() => setSelectedPrescription(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div style={{ padding: '10px', borderRadius: '6px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontSize: '13px', marginBottom: '16px' }}>
                {modalError}
              </div>
            )}

            <form onSubmit={handleUpdateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ background: 'rgba(90,75,218,0.05)', padding: '12px', borderRadius: '8px', border: '1px solid var(--ms-border)', fontSize: '13px' }}>
                <div><strong>User:</strong> {formData.userName} ({formData.userEmail})</div>
                <div><strong>File:</strong> {formData.fileName}</div>
                {selectedPrescription.fileUrl && (
                  <div style={{ marginTop: '4px' }}>
                    <strong>Server File: </strong>
                    <a href={selectedPrescription.fileUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ms-primary)', fontWeight: '600', textDecoration: 'underline' }}>
                      View Uploaded Prescription Image
                    </a>
                  </div>
                )}
              </div>

              {selectedPrescription.aiAnalysis && (
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#a855f7' }}>
                    ✨ Gemini 1.5 Flash AI Clinical Audit:
                  </label>
                  <div style={{ background: 'rgba(168,85,247,0.06)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(168,85,247,0.2)', fontSize: '13px', whiteSpace: 'pre-wrap', maxHeight: '180px', overflowY: 'auto' }}>
                    {selectedPrescription.aiAnalysis}
                  </div>
                </div>
              )}

              {selectedPrescription.patientSymptoms && (
                <div style={{ background: 'rgba(16,185,129,0.06)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.2)', fontSize: '13px' }}>
                  <strong style={{ color: '#10b981' }}>Submitted Patient Symptoms & Health Details:</strong>
                  <p style={{ margin: '4px 0 0 0', color: 'var(--ms-text)' }}>{selectedPrescription.patientSymptoms}</p>
                  {selectedPrescription.advisorRequest && (
                    <div style={{ marginTop: '6px', color: 'var(--ms-text-muted)' }}>
                      <strong>Question for Advisor:</strong> {selectedPrescription.advisorRequest}
                    </div>
                  )}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Audit Status</label>
                <select
                  value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Submitted to Advisor">Submitted to Advisor</option>
                  <option value="Processed">Processed</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Extracted Medicines</label>
                <input
                  type="text" placeholder="e.g. Atorvastatin, Metformin"
                  value={formData.extractedMedicines} onChange={(e) => setFormData({ ...formData, extractedMedicines: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Audit Notes</label>
                <textarea
                  rows="3" placeholder="Enter notes or extraction details..."
                  value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setSelectedPrescription(null)} style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-text)', cursor: 'pointer' }}>Close</button>
                <button type="submit" disabled={submitting} className="ms-btn" style={{ padding: '10px 20px', width: 'auto' }}>
                  {submitting ? 'Saving...' : 'Save Audit Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
