import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, CheckCircle, Search, RefreshCw, X, Download } from 'lucide-react';
import { fetchInteractions, addInteraction, editInteraction, removeInteraction } from '../../apis/interactionApi';
import { fetchMedicines } from '../../apis/medicineApi';

export default function InteractionsManage() {
  const [interactions, setInteractions] = useState([]);
  const [medicinesList, setMedicinesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null for create
  const [formData, setFormData] = useState({
    medicine1: '',
    medicine2: '',
    severity: 'Major',
    description: '',
    recommendation: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Load interactions & medicine suggestions from DB
  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [resInteractions, resMeds] = await Promise.allSettled([
        fetchInteractions(searchQuery),
        fetchMedicines()
      ]);

      if (resInteractions.status === 'fulfilled' && resInteractions.value?.data?.interactions) {
        setInteractions(resInteractions.value.data.interactions);
      } else {
        setInteractions([]);
      }

      if (resMeds.status === 'fulfilled' && resMeds.value?.data?.medicines) {
        setMedicinesList(resMeds.value.data.medicines);
      }
    } catch (err) {
      console.error('Failed to fetch interactions data:', err);
      setError(err.response?.data?.message || 'Failed to connect to database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const notify = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Helper for severity color
  const getSeverityColor = (sev) => {
    switch (sev) {
      case 'Major': return '#ef4444';
      case 'Moderate': return '#f59e0b';
      case 'Minor': return '#3b82f6';
      case 'No Interaction': return '#10b981';
      default: return '#ef4444';
    }
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormData({
      medicine1: '',
      medicine2: '',
      severity: 'Major',
      description: '',
      recommendation: ''
    });
    setModalError('');
    setShowModal(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      medicine1: item.medicine1 || '',
      medicine2: item.medicine2 || '',
      severity: item.severity || 'Major',
      description: item.description || '',
      recommendation: item.recommendation || ''
    });
    setModalError('');
    setShowModal(true);
  };

  // Submit Form (Create or Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError('');

    try {
      if (formData.medicine1.trim().toLowerCase() === formData.medicine2.trim().toLowerCase()) {
        setModalError('Medicine 1 and Medicine 2 cannot be the exact same medicine.');
        setSubmitting(false);
        return;
      }

      if (editingItem) {
        const itemId = editingItem.id || editingItem._id;
        await editInteraction(itemId, formData);
        notify('Interaction updated successfully!');
        setShowModal(false);
        loadData();
      } else {
        await addInteraction(formData);
        notify('Interaction created successfully!');
        setShowModal(false);
        loadData();
      }
    } catch (err) {
      console.error('Submit error:', err);
      setModalError(err.response?.data?.message || 'Failed to save drug interaction.');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Interaction
  const handleDelete = async (item) => {
    const itemId = item.id || item._id;
    if (window.confirm(`Are you sure you want to delete interaction between "${item.medicine1}" and "${item.medicine2}"?`)) {
      try {
        await removeInteraction(itemId);
        setInteractions(interactions.filter(i => (i.id !== itemId && i._id !== itemId)));
        notify('Interaction deleted successfully!');
      } catch (err) {
        console.error('Delete error:', err);
        alert(err.response?.data?.message || 'Failed to delete interaction');
      }
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (interactions.length === 0) {
      alert('No interactions data to export.');
      return;
    }

    const headers = ['ID', 'Medicine 1', 'Medicine 2', 'Severity', 'Description', 'Recommendation'];
    const rows = interactions.map(item => [
      `"${item.id || item._id}"`,
      `"${item.medicine1}"`,
      `"${item.medicine2}"`,
      `"${item.severity}"`,
      `"${(item.description || '').replace(/"/g, '""')}"`,
      `"${(item.recommendation || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `medsafe_interactions_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter interactions by search query
  const filteredInteractions = interactions.filter(item =>
    item.medicine1?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.medicine2?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.severity?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description?.toLowerCase().includes(searchQuery.toLowerCase())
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
          <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Manage Interactions</h2>
          <span style={{ fontSize: '13px', color: 'var(--ms-text-muted)' }}>
            Total Drug Interactions: {interactions.length}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', width: '220px' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ms-text-muted)' }} />
            <input
              type="text"
              placeholder="Search interactions..."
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
            onClick={loadData}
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

          <button
            onClick={handleOpenCreate}
            className="ms-btn"
            style={{ padding: '8px 16px', width: 'auto', display: 'flex', gap: '8px', alignItems: 'center' }}
          >
            <Plus size={16} /> Add Interaction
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

      {/* Interactions Table */}
      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          Loading drug interactions from database...
        </div>
      ) : filteredInteractions.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          {searchQuery ? 'No interactions match your search.' : 'No interactions found in database. Click "+ Add Interaction" to add one.'}
        </div>
      ) : (
        <>
          {(() => {
            const totalItems = filteredInteractions.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
            const validPage = Math.min(Math.max(currentPage, 1), totalPages);
            const startIndex = (validPage - 1) * itemsPerPage;
            const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
            const currentInteractions = filteredInteractions.slice(startIndex, endIndex);

            return (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Medicine 1</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Medicine 2</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Severity</th>
                        <th style={{ padding: '16px 0', fontWeight: '500', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentInteractions.map(item => (
                        <tr key={item.id || item._id} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                          <td style={{ padding: '16px 0', fontWeight: '500' }}>{item.medicine1}</td>
                          <td style={{ padding: '16px 0', fontWeight: '500' }}>{item.medicine2}</td>
                          <td style={{ padding: '16px 0', color: getSeverityColor(item.severity), fontWeight: '600' }}>
                            {item.severity}
                          </td>
                          <td style={{ padding: '16px 0', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                              <button
                                onClick={() => handleOpenEdit(item)}
                                title="Edit Interaction"
                                style={{ background: 'transparent', color: '#3b82f6', border: 'none', cursor: 'pointer', padding: '4px' }}
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(item)}
                                title="Delete Interaction"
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

      {/* Add / Edit Interaction Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'var(--ms-surface)',
            border: '1px solid var(--ms-border)',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '520px',
            padding: '24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>
                {editingItem ? 'Edit Drug Interaction' : 'Add Drug Interaction'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div style={{
                padding: '10px',
                borderRadius: '6px',
                background: 'rgba(239,68,68,0.15)',
                color: '#ef4444',
                fontSize: '13px',
                marginBottom: '16px'
              }}>
                {modalError}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Medicine 1 *</label>
                <input
                  type="text"
                  required
                  list="med-list-1"
                  placeholder="e.g. Atorvastatin"
                  value={formData.medicine1}
                  onChange={(e) => setFormData({ ...formData, medicine1: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid var(--ms-border)',
                    background: 'var(--ms-surface)',
                    color: 'var(--ms-text)',
                    fontSize: '14px'
                  }}
                />
                <datalist id="med-list-1">
                  {medicinesList.map(m => (
                    <option key={m.id || m._id} value={m.genericName} />
                  ))}
                </datalist>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Medicine 2 *</label>
                <input
                  type="text"
                  required
                  list="med-list-2"
                  placeholder="e.g. Furosemide"
                  value={formData.medicine2}
                  onChange={(e) => setFormData({ ...formData, medicine2: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid var(--ms-border)',
                    background: 'var(--ms-surface)',
                    color: 'var(--ms-text)',
                    fontSize: '14px'
                  }}
                />
                <datalist id="med-list-2">
                  {medicinesList.map(m => (
                    <option key={m.id || m._id} value={m.genericName} />
                  ))}
                </datalist>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Severity Level *</label>
                <select
                  value={formData.severity}
                  onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid var(--ms-border)',
                    background: 'var(--ms-surface)',
                    color: 'var(--ms-text)',
                    fontSize: '14px'
                  }}
                >
                  <option value="Major">Major (High Risk)</option>
                  <option value="Moderate">Moderate (Medium Risk)</option>
                  <option value="Minor">Minor (Low Risk)</option>
                  <option value="No Interaction">No Interaction (Safe)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Description / Clinical Mechanism</label>
                <textarea
                  rows="3"
                  placeholder="Explain why these medicines interact..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid var(--ms-border)',
                    background: 'var(--ms-surface)',
                    color: 'var(--ms-text)',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Recommendation</label>
                <input
                  type="text"
                  placeholder="e.g. Avoid co-administration or monitor renal function"
                  value={formData.recommendation}
                  onChange={(e) => setFormData({ ...formData, recommendation: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid var(--ms-border)',
                    background: 'var(--ms-surface)',
                    color: 'var(--ms-text)',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    border: '1px solid var(--ms-border)',
                    background: 'transparent',
                    color: 'var(--ms-text)',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="ms-btn"
                  style={{ padding: '10px 20px', width: 'auto' }}
                >
                  {submitting ? 'Saving...' : editingItem ? 'Update Interaction' : 'Add Interaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
