import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, CheckCircle, Search, RefreshCw, X, Download } from 'lucide-react';
import { fetchArticles, addArticle, editArticle, removeArticle } from '../../apis/articleApi';

export default function ContentManagement() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null for create
  const [formData, setFormData] = useState({
    title: '',
    author: 'Dr. Smith',
    category: 'Health & Wellness',
    status: 'Published',
    excerpt: '',
    content: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Load articles from DB
  const loadArticles = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetchArticles(searchQuery);
      if (res && res.data && res.data.articles) {
        setArticles(res.data.articles);
      } else {
        setArticles([]);
      }
    } catch (err) {
      console.error('Failed to load articles:', err);
      setError(err.response?.data?.message || 'Failed to fetch content articles from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const notify = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      author: 'Dr. Smith',
      category: 'Health & Wellness',
      status: 'Published',
      excerpt: '',
      content: ''
    });
    setModalError('');
    setShowModal(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (art) => {
    setEditingItem(art);
    setFormData({
      title: art.title || '',
      author: art.author || 'Dr. Smith',
      category: art.category || 'Health & Wellness',
      status: art.status || 'Published',
      excerpt: art.excerpt || '',
      content: art.content || ''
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
        const artId = editingItem.id || editingItem._id;
        await editArticle(artId, formData);
        notify('Article updated successfully!');
        setShowModal(false);
        loadArticles();
      } else {
        await addArticle(formData);
        notify('Article published successfully!');
        setShowModal(false);
        loadArticles();
      }
    } catch (err) {
      console.error('Submit article error:', err);
      setModalError(err.response?.data?.message || 'Failed to save article.');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Article
  const handleDelete = async (art) => {
    const artId = art.id || art._id;
    if (window.confirm(`Are you sure you want to delete article "${art.title}"?`)) {
      try {
        await removeArticle(artId);
        setArticles(articles.filter(a => (a.id !== artId && a._id !== artId)));
        notify('Article deleted successfully!');
      } catch (err) {
        console.error('Delete error:', err);
        alert(err.response?.data?.message || 'Failed to delete article');
      }
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (articles.length === 0) {
      alert('No content articles to export.');
      return;
    }

    const headers = ['ID', 'Title', 'Author', 'Category', 'Status', 'Excerpt', 'Created At'];
    const rows = articles.map(a => [
      `"${a.id || a._id}"`,
      `"${a.title}"`,
      `"${a.author || 'Dr. Smith'}"`,
      `"${a.category || 'Health & Wellness'}"`,
      `"${a.status || 'Published'}"`,
      `"${(a.excerpt || '').replace(/"/g, '""')}"`,
      `"${new Date(a.createdAt).toLocaleDateString()}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `medsafe_articles_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter articles by search query
  const filteredArticles = articles.filter(a =>
    a.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.status?.toLowerCase().includes(searchQuery.toLowerCase())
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
          <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Content Management</h2>
          <span style={{ fontSize: '13px', color: 'var(--ms-text-muted)' }}>
            Published Articles & Media: {articles.length}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', width: '220px' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ms-text-muted)' }} />
            <input
              type="text"
              placeholder="Search articles..."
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
            onClick={loadArticles}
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
            <Plus size={16} /> New Article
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

      {/* Articles Table */}
      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          Loading content articles from database...
        </div>
      ) : filteredArticles.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          {searchQuery ? 'No articles match your search.' : 'No articles found in database. Click "+ New Article" to write one.'}
        </div>
      ) : (
        <>
          {(() => {
            const totalItems = filteredArticles.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
            const validPage = Math.min(Math.max(currentPage, 1), totalPages);
            const startIndex = (validPage - 1) * itemsPerPage;
            const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
            const currentArticles = filteredArticles.slice(startIndex, endIndex);

            return (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Title</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Author</th>
                        <th style={{ padding: '16px 0', fontWeight: '500' }}>Status</th>
                        <th style={{ padding: '16px 0', fontWeight: '500', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentArticles.map(art => (
                        <tr key={art.id || art._id} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                          <td style={{ padding: '16px 0', fontWeight: '600' }}>{art.title}</td>
                          <td style={{ padding: '16px 0', color: 'var(--ms-text-muted)' }}>{art.author || 'Dr. Smith'}</td>
                          <td style={{ padding: '16px 0' }}>
                            <span className={`ms-badge ${art.status === 'Draft' ? 'warning' : 'success'}`}>
                              {art.status || 'Published'}
                            </span>
                          </td>
                          <td style={{ padding: '16px 0', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                              <button
                                onClick={() => handleOpenEdit(art)}
                                title="Edit Article"
                                style={{ background: 'transparent', color: '#3b82f6', border: 'none', cursor: 'pointer', padding: '4px' }}
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(art)}
                                title="Delete Article"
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

      {/* Add / Edit Article Modal */}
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
                {editingItem ? 'Edit Article' : 'Create New Article'}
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
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Article Title *</label>
                <input
                  type="text" required placeholder="e.g. Understanding Medication Side Effects"
                  value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Author Name</label>
                  <input
                    type="text" placeholder="e.g. Dr. Smith"
                    value={formData.author} onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                  />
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
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Summary / Excerpt</label>
                <input
                  type="text" placeholder="Short description for article list preview..."
                  value={formData.excerpt} onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Full Article Body</label>
                <textarea
                  rows="4" placeholder="Write full article content here..."
                  value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '14px', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-text)', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={submitting} className="ms-btn" style={{ padding: '10px 20px', width: 'auto' }}>
                  {submitting ? 'Saving...' : editingItem ? 'Update Article' : 'Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
