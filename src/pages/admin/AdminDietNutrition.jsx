import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, CheckCircle, Search, RefreshCw, X, Download } from 'lucide-react';
import { fetchDietNutrition, addDietNutrition, editDietNutrition, removeDietNutrition } from '../../apis/dietNutritionApi';

export default function AdminDietNutrition() {
  const [guidelines, setGuidelines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null for create
  const [formData, setFormData] = useState({
    title: '',
    category: 'Heart Care',
    status: 'Published',
    description: '',
    allowedFoods: '',
    restrictedFoods: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Fetch guidelines from DB
  const loadGuidelines = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetchDietNutrition(searchQuery, categoryFilter);
      if (res && res.data && res.data.items) {
        setGuidelines(res.data.items);
      } else {
        setGuidelines([]);
      }
    } catch (err) {
      console.error('Failed to load guidelines:', err);
      setError(err.response?.data?.message || 'Failed to fetch guidelines from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGuidelines();
  }, [categoryFilter]);

  const notify = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      category: 'Heart Care',
      status: 'Published',
      description: '',
      allowedFoods: '',
      restrictedFoods: ''
    });
    setModalError('');
    setShowModal(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      category: item.category || 'Heart Care',
      status: item.status || 'Published',
      description: item.description || '',
      allowedFoods: item.allowedFoods || '',
      restrictedFoods: item.restrictedFoods || ''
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
      if (editingItem) {
        const itemId = editingItem.id || editingItem._id;
        await editDietNutrition(itemId, formData);
        notify('Diet guideline updated successfully!');
        setShowModal(false);
        loadGuidelines();
      } else {
        await addDietNutrition(formData);
        notify('Diet guideline created successfully!');
        setShowModal(false);
        loadGuidelines();
      }
    } catch (err) {
      console.error('Submit guideline error:', err);
      setModalError(err.response?.data?.message || 'Failed to save guideline.');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Guideline
  const handleDelete = async (item) => {
    const itemId = item.id || item._id;
    if (window.confirm(`Are you sure you want to delete guideline "${item.title}"?`)) {
      try {
        await removeDietNutrition(itemId);
        setGuidelines(guidelines.filter(g => (g.id !== itemId && g._id !== itemId)));
        notify('Guideline deleted successfully!');
      } catch (err) {
        console.error('Delete error:', err);
        alert(err.response?.data?.message || 'Failed to delete guideline');
      }
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (guidelines.length === 0) {
      alert('No guidelines data to export.');
      return;
    }

    const headers = ['ID', 'Title', 'Category', 'Status', 'Description', 'Allowed Foods', 'Restricted Foods'];
    const rows = guidelines.map(g => [
      `"${g.id || g._id}"`,
      `"${g.title}"`,
      `"${g.category}"`,
      `"${g.status}"`,
      `"${(g.description || '').replace(/"/g, '""')}"`,
      `"${(g.allowedFoods || '').replace(/"/g, '""')}"`,
      `"${(g.restrictedFoods || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `medsafe_diet_nutrition_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter guidelines by search query
  const filteredGuidelines = guidelines.filter(g =>
    g.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    g.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    g.status?.toLowerCase().includes(searchQuery.toLowerCase())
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
          <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Diet & Nutrition Guidelines</h2>
          <span style={{ fontSize: '13px', color: 'var(--ms-text-muted)' }}>
            Total Guidelines: {guidelines.length}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Category Dropdown Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid var(--ms-border)',
              background: 'var(--ms-surface)',
              color: 'var(--ms-text)',
              fontSize: '13px'
            }}
          >
            <option value="">All Categories</option>
            <option value="Heart Care">Heart Care</option>
            <option value="Kidney Care">Kidney Care</option>
            <option value="Diabetes">Diabetes</option>
            <option value="Safe Foods">Safe Foods</option>
            <option value="Unsafe Foods">Unsafe Foods</option>
            <option value="General Health">General Health</option>
          </select>

          {/* Search Input */}
          <div style={{ position: 'relative', width: '200px' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ms-text-muted)' }} />
            <input
              type="text"
              placeholder="Search guidelines..."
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
            onClick={loadGuidelines}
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
            <Plus size={16} /> Add Guideline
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

      {/* Guidelines Table */}
      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          Loading guidelines from database...
        </div>
      ) : filteredGuidelines.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          {searchQuery || categoryFilter ? 'No guidelines match your filter.' : 'No guidelines found in database. Click "+ Add Guideline" to create one.'}
        </div>
      ) : (
        <>
          {(() => {
            const totalItems = filteredGuidelines.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
            const validPage = Math.min(Math.max(currentPage, 1), totalPages);
            const startIndex = (validPage - 1) * itemsPerPage;
            const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
            const currentGuidelines = filteredGuidelines.slice(startIndex, endIndex);

            return (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Title</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Category</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Status</th>
                        <th style={{ padding: '16px 0', fontWeight: '500', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentGuidelines.map(g => (
                        <tr key={g.id || g._id} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                          <td style={{ padding: '16px 0', fontWeight: '600' }}>{g.title}</td>
                          <td style={{ padding: '16px 0' }}>
                            <span style={{
                              padding: '4px 10px',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: '600',
                              background: 'rgba(90,75,218,0.12)',
                              color: 'var(--ms-primary)'
                            }}>
                              {g.category}
                            </span>
                          </td>
                          <td style={{ padding: '16px 0' }}>
                            <span className={`ms-badge ${g.status === 'Draft' ? 'warning' : 'success'}`}>
                              {g.status || 'Published'}
                            </span>
                          </td>
                          <td style={{ padding: '16px 0', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                              <button
                                onClick={() => handleOpenEdit(g)}
                                title="Edit Guideline"
                                style={{ background: 'transparent', color: '#3b82f6', border: 'none', cursor: 'pointer', padding: '4px' }}
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(g)}
                                title="Delete Guideline"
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

      {/* Modal Form for Add/Edit Guideline */}
      {showModal && (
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
            borderRadius: '12px', width: '100%', maxWidth: '540px',
            padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>
                {editingItem ? 'Edit Guideline' : 'Add Diet & Nutrition Guideline'}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div style={{ padding: '10px', borderRadius: '6px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontSize: '13px', marginBottom: '16px' }}>
                {modalError}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Title *</label>
                <input
                  type="text" required placeholder="e.g. Low Sodium Diet for Hypertension"
                  value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Category *</label>
                  <select
                    value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                  >
                    <option value="Heart Care">Heart Care</option>
                    <option value="Kidney Care">Kidney Care</option>
                    <option value="Diabetes">Diabetes</option>
                    <option value="Safe Foods">Safe Foods</option>
                    <option value="Unsafe Foods">Unsafe Foods</option>
                    <option value="General Health">General Health</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Status *</label>
                  <select
                    value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Guideline Description</label>
                <textarea
                  rows="3" placeholder="Provide detailed dietary guidelines and instructions..."
                  value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px', resize: 'vertical' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Allowed / Recommended Foods</label>
                <input
                  type="text" placeholder="e.g. Leafy greens, Oats, Berries, Fresh fish"
                  value={formData.allowedFoods} onChange={(e) => setFormData({ ...formData, allowedFoods: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Restricted / Unsafe Foods</label>
                <input
                  type="text" placeholder="e.g. Salt, Processed meats, Canned foods, Soda"
                  value={formData.restrictedFoods} onChange={(e) => setFormData({ ...formData, restrictedFoods: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-text)', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={submitting} className="ms-btn" style={{ padding: '10px 20px', width: 'auto' }}>
                  {submitting ? 'Saving...' : editingItem ? 'Update Guideline' : 'Add Guideline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
