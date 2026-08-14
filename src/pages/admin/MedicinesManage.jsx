import { useState, useEffect } from 'react';
import { Pill, Plus, Edit, Trash2, CheckCircle, Search, RefreshCw, X, Download } from 'lucide-react';
import { fetchMedicines, addMedicine, editMedicine, removeMedicine } from '../../apis/medicineApi';

export default function MedicinesManage() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingMed, setEditingMed] = useState(null); // null for create
  const [formData, setFormData] = useState({
    genericName: '',
    brandNames: '',
    category: '',
    dosageForm: 'Tablet',
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Load medicines from DB
  const loadMedicines = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetchMedicines(searchQuery);
      if (res && res.data && res.data.medicines) {
        setMedicines(res.data.medicines);
      } else {
        setMedicines([]);
      }
    } catch (err) {
      console.error('Failed to fetch medicines:', err);
      setError(err.response?.data?.message || 'Failed to connect to database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedicines();
  }, []);

  const notify = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingMed(null);
    setFormData({
      genericName: '',
      brandNames: '',
      category: '',
      dosageForm: 'Tablet',
      description: ''
    });
    setModalError('');
    setShowModal(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (med) => {
    setEditingMed(med);
    setFormData({
      genericName: med.genericName || '',
      brandNames: med.brandNames || '',
      category: med.category || '',
      dosageForm: med.dosageForm || 'Tablet',
      description: med.description || ''
    });
    setModalError('');
    setShowModal(true);
  };

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError('');

    try {
      if (editingMed) {
        // Edit existing
        const medId = editingMed.id || editingMed._id;
        await editMedicine(medId, formData);
        notify('Medicine updated successfully!');
        setShowModal(false);
        loadMedicines();
      } else {
        // Create new
        await addMedicine(formData);
        notify('Medicine added successfully!');
        setShowModal(false);
        loadMedicines();
      }
    } catch (err) {
      console.error('Submit medicine error:', err);
      setModalError(err.response?.data?.message || 'Failed to save medicine.');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Medicine
  const handleDelete = async (med) => {
    const medId = med.id || med._id;
    if (window.confirm(`Are you sure you want to delete "${med.genericName}"?`)) {
      try {
        await removeMedicine(medId);
        setMedicines(medicines.filter(m => (m.id !== medId && m._id !== medId)));
        notify('Medicine deleted successfully!');
      } catch (err) {
        console.error('Delete error:', err);
        alert(err.response?.data?.message || 'Failed to delete medicine');
      }
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (medicines.length === 0) {
      alert('No medicines to export.');
      return;
    }
    const headers = ['ID', 'Generic Name', 'Brand Names', 'Category', 'Dosage Form', 'Description'];
    const rows = medicines.map(m => [
      `"${m.id || m._id}"`,
      `"${m.genericName}"`,
      `"${m.brandNames}"`,
      `"${m.category}"`,
      `"${m.dosageForm || 'Tablet'}"`,
      `"${(m.description || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `medsafe_medicines_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter medicines by search input
  const filteredMedicines = medicines.filter(m =>
    m.genericName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.brandNames?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="ms-card" style={{ minHeight: '60vh', position: 'relative' }}>
      {/* Banner Messages */}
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
          <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Manage Medicines</h2>
          <span style={{ fontSize: '13px', color: 'var(--ms-text-muted)' }}>
            Total Medicines in Database: {medicines.length}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', width: '220px' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ms-text-muted)' }} />
            <input
              type="text"
              placeholder="Search medicines..."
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
            onClick={loadMedicines}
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
            style={{ padding: '8px 16px', width: 'auto', display: 'flex', gap: '8px', alignItems: 'center' }}
          >
            <Plus size={16} /> Add Medicine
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

      {/* Medicines Table */}
      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          Loading medicines from database...
        </div>
      ) : filteredMedicines.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          {searchQuery ? 'No medicines match your search.' : 'No medicines found in database. Click "+ Add Medicine" to create one.'}
        </div>
      ) : (
        <>
          {(() => {
            const totalItems = filteredMedicines.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
            const validPage = Math.min(Math.max(currentPage, 1), totalPages);
            const startIndex = (validPage - 1) * itemsPerPage;
            const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
            const currentMedicines = filteredMedicines.slice(startIndex, endIndex);

            return (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Generic Name</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Brand Names</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Category</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Dosage Form</th>
                        <th style={{ padding: '16px 0', fontWeight: '500', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentMedicines.map(med => (
                        <tr key={med.id || med._id} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                          <td style={{ padding: '16px 0', fontWeight: '600' }}>{med.genericName}</td>
                          <td style={{ padding: '16px 0', color: 'var(--ms-text-muted)' }}>{med.brandNames}</td>
                          <td style={{ padding: '16px 0' }}>
                            <span style={{
                              padding: '4px 10px',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: '600',
                              background: 'rgba(90,75,218,0.12)',
                              color: 'var(--ms-primary)'
                            }}>
                              {med.category}
                            </span>
                          </td>
                          <td style={{ padding: '16px 0', fontSize: '13px', color: 'var(--ms-text-muted)' }}>
                            {med.dosageForm || 'Tablet'}
                          </td>
                          <td style={{ padding: '16px 0', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                              <button
                                onClick={() => handleOpenEdit(med)}
                                title="Edit Medicine"
                                style={{ background: 'transparent', color: '#3b82f6', border: 'none', cursor: 'pointer', padding: '4px' }}
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(med)}
                                title="Delete Medicine"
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

      {/* Modal Form for Add/Edit Medicine */}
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
                {editingMed ? 'Edit Medicine' : 'Add New Medicine'}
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
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Generic Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Atorvastatin"
                  value={formData.genericName}
                  onChange={(e) => setFormData({ ...formData, genericName: e.target.value })}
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

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Brand Names *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lipitor, Atorvalan"
                  value={formData.brandNames}
                  onChange={(e) => setFormData({ ...formData, brandNames: e.target.value })}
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Category *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Statins"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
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

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Dosage Form</label>
                  <select
                    value={formData.dosageForm}
                    onChange={(e) => setFormData({ ...formData, dosageForm: e.target.value })}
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
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Syrup / Liquid">Syrup / Liquid</option>
                    <option value="Injection">Injection</option>
                    <option value="Ointment / Cream">Ointment / Cream</option>
                    <option value="Inhaler">Inhaler</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Description (Optional)</label>
                <textarea
                  rows="3"
                  placeholder="Additional medical notes or description..."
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
                  {submitting ? 'Saving...' : editingMed ? 'Update Medicine' : 'Add Medicine'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
