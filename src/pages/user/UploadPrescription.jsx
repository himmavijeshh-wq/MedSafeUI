import { useState, useEffect } from 'react';
import { UploadCloud, CheckCircle2, FileText, Sparkles, Eye, UserCheck, RefreshCw, X, Send, Plus } from 'lucide-react';
import { addPrescription, fetchPrescriptions, editPrescription } from '../../apis/prescriptionApi';
import { getUserName, getUserEmail } from '../../apis/auth';

export default function UploadPrescription() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [medicinesText, setMedicinesText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Table list & Pagination state
  const [userPrescriptions, setUserPrescriptions] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Modals state
  const [viewingItem, setViewingItem] = useState(null);
  const [submittingToAdvisorItem, setSubmittingToAdvisorItem] = useState(null);
  
  // Health Advisor Form state
  const [symptomsInput, setSymptomsInput] = useState('');
  const [advisorNotesInput, setAdvisorNotesInput] = useState('');
  const [submittingAdvisor, setSubmittingAdvisor] = useState(false);

  const userName = getUserName();
  const userEmail = getUserEmail();

  // Load prescription list for current user
  const loadMyPrescriptions = async () => {
    try {
      setLoadingList(true);
      const res = await fetchPrescriptions(userEmail);
      if (res && res.data && res.data.prescriptions) {
        // Filter ONLY uploaded prescription documents (exclude medicine safety check reports)
        const rxDocs = res.data.prescriptions.filter(item =>
          item.prescriptionId?.startsWith('RX-') ||
          (item.fileUrl && item.fileUrl.length > 0) ||
          item.fileName?.toLowerCase().includes('.pdf') ||
          item.fileName?.toLowerCase().includes('.png') ||
          item.fileName?.toLowerCase().includes('.jpg')
        );
        setUserPrescriptions(rxDocs);
        if (rxDocs.length > 0) {
          setShowUploadForm(false);
        } else {
          setShowUploadForm(true);
        }
      } else {
        setUserPrescriptions([]);
        setShowUploadForm(true);
      }
    } catch (err) {
      console.error('Failed to load user prescriptions:', err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadMyPrescriptions();
  }, []);

  const notify = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmitUpload = async (e) => {
    e.preventDefault();
    setError('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('userName', userName);
      formData.append('userEmail', userEmail);
      formData.append('extractedMedicines', medicinesText);
      formData.append('notes', 'Uploaded prescription for AI safety audit.');

      if (selectedFile) {
        formData.append('file', selectedFile);
        formData.append('fileName', selectedFile.name);
      } else {
        formData.append('fileName', 'prescription_document.pdf');
      }

      const res = await addPrescription(formData);

      notify('Prescription uploaded & analyzed by Gemini Flash AI! Saved to database.');
      setSelectedFile(null);
      setMedicinesText('');
      
      // Automatically remove upload form and show updated list
      setShowUploadForm(false);
      await loadMyPrescriptions();

      if (res?.data?.prescription) {
        setViewingItem(res.data.prescription);
      }
    } catch (err) {
      console.error('Prescription upload failed:', err);
      setError(err.response?.data?.message || 'Failed to upload prescription to server. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  // Submit report for Health Adviser review
  const handleOpenAdvisorModal = (item) => {
    setSubmittingToAdvisorItem(item);
    setSymptomsInput(item.patientSymptoms || '');
    setAdvisorNotesInput(item.advisorRequest || '');
  };

  const handleAdvisorSubmit = async (e) => {
    e.preventDefault();
    if (!submittingToAdvisorItem) return;

    try {
      setSubmittingAdvisor(true);
      const rxId = submittingToAdvisorItem.id || submittingToAdvisorItem._id;
      
      await editPrescription(rxId, {
        status: 'Submitted to Advisor',
        patientSymptoms: symptomsInput,
        advisorRequest: advisorNotesInput
      });

      notify(`Prescription ${submittingToAdvisorItem.prescriptionId} submitted to Admin Health Adviser!`);
      setSubmittingToAdvisorItem(null);
      loadMyPrescriptions();
    } catch (err) {
      console.error('Failed to submit to advisor:', err);
      alert(err.response?.data?.message || 'Failed to submit report to Health Adviser.');
    } finally {
      setSubmittingAdvisor(false);
    }
  };

  return (
    <div className="ms-card" style={{ minHeight: '60vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Prescriptions & Gemini AI Audit</h2>
            <span style={{ background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', color: 'white', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Sparkles size={13} /> Gemini 1.5 Flash AI
            </span>
          </div>
          <p style={{ color: 'var(--ms-text-muted)', fontSize: '13px', margin: '4px 0 0 0' }}>
            Stored prescription records, Gemini AI clinical findings, and Admin Health Adviser submissions.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="ms-btn"
            style={{ width: 'auto', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px', background: showUploadForm ? 'var(--ms-surface)' : 'var(--ms-primary)', color: showUploadForm ? 'var(--ms-text)' : 'white', border: showUploadForm ? '1px solid var(--ms-border)' : 'none' }}
          >
            {showUploadForm ? <X size={16} /> : <Plus size={16} />}
            {showUploadForm ? 'Close Upload Form' : 'Upload New Prescription'}
          </button>

          <button
            onClick={loadMyPrescriptions}
            title="Refresh list"
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}
          >
            <RefreshCw size={14} className={loadingList ? 'animate-spin' : ''} /> Refresh List
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div style={{ padding: '14px 16px', borderRadius: '8px', background: 'rgba(16,185,129,0.15)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', marginBottom: '20px', fontSize: '14px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={18} />
          {successMsg}
        </div>
      )}

      {error && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', marginBottom: '20px', fontSize: '14px' }}>
          {error}
        </div>
      )}

      {/* Upload Form - Collapsible when stored items exist */}
      {showUploadForm && (
        <div style={{ background: 'var(--ms-surface)', padding: '24px', borderRadius: '16px', border: '1px solid var(--ms-border)', marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Upload New Prescription</h3>
            {userPrescriptions.length > 0 && (
              <button onClick={() => setShowUploadForm(false)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitUpload} style={{ maxWidth: '680px', margin: '0 auto' }}>
            <div
              onClick={() => document.getElementById('file-upload-input').click()}
              style={{ 
                border: '2px dashed var(--ms-primary)', 
                borderRadius: '16px', 
                padding: '36px 24px', 
                textAlign: 'center', 
                background: selectedFile ? 'rgba(90, 75, 218, 0.05)' : 'rgba(90, 75, 218, 0.02)', 
                cursor: 'pointer',
                marginBottom: '20px',
                transition: 'all 0.2s'
              }}
            >
              <input
                id="file-upload-input"
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />

              <div style={{ display: 'inline-flex', background: 'var(--ms-primary)', color: 'white', padding: '14px', borderRadius: '50%', marginBottom: '12px' }}>
                {selectedFile ? <FileText size={28} /> : <UploadCloud size={28} />}
              </div>

              <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--ms-primary)', marginBottom: '4px' }}>
                {selectedFile ? selectedFile.name : 'Click or drag prescription file to upload to server'}
              </h3>
              <p style={{ fontSize: '12.5px', color: 'var(--ms-text-muted)', margin: 0 }}>
                {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB selected` : 'Supported formats: JPG, PNG, PDF (Max 10MB)'}
              </p>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Optional: List Medicine Names (comma separated)
              </label>
              <input
                type="text"
                placeholder="e.g. Atorvastatin, Metformin, Furosemide"
                value={medicinesText}
                onChange={(e) => setMedicinesText(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid var(--ms-border)',
                  background: 'var(--ms-surface)',
                  color: 'var(--ms-text)',
                  fontSize: '14px'
                }}
              />
            </div>

            <div style={{ background: 'rgba(90,75,218,0.04)', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--ms-border)', marginBottom: '20px', fontSize: '12.5px', color: 'var(--ms-text-muted)' }}>
              <div><strong>Patient Account:</strong> {userName} ({userEmail})</div>
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="ms-btn"
              style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Sparkles size={18} />
              {uploading ? 'Storing Image & Running Gemini Flash AI...' : 'Upload Image & Store in Database'}
            </button>
          </form>
        </div>
      )}

      {/* Uploaded Prescriptions List Section (Main View) */}
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Stored Prescriptions & AI Audits List</h3>
        <span style={{ fontSize: '12.5px', color: 'var(--ms-text-muted)' }}>Showing AI responses saved in MongoDB database</span>
      </div>

      {loadingList ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          Loading your stored prescription records...
        </div>
      ) : userPrescriptions.length === 0 ? (
        <div style={{ padding: '36px 20px', textAlign: 'center', background: 'var(--ms-surface)', borderRadius: '12px', border: '1px dashed var(--ms-border)', color: 'var(--ms-text-muted)' }}>
          <FileText size={40} style={{ opacity: 0.3, marginBottom: '8px' }} />
          <p style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px 0' }}>No stored prescriptions found</p>
          <p style={{ fontSize: '12.5px', margin: '0 0 16px 0' }}>Upload a prescription image above to store records in the database.</p>
          <button onClick={() => setShowUploadForm(true)} className="ms-btn" style={{ width: 'auto', padding: '8px 20px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={16} /> Upload Prescription Now
          </button>
        </div>
      ) : (
        <>
          {/* Pagination Calculations */}
          {(() => {
            const totalItems = userPrescriptions.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
            const validPage = Math.min(Math.max(currentPage, 1), totalPages);
            const startIndex = (validPage - 1) * itemsPerPage;
            const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
            const currentPrescriptions = userPrescriptions.slice(startIndex, endIndex);

            return (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '13.5px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                        <th style={{ padding: '14px 10px', fontWeight: '600' }}>Prescription ID</th>
                        <th style={{ padding: '14px 10px', fontWeight: '600' }}>File / Document</th>
                        <th style={{ padding: '14px 10px', fontWeight: '600' }}>✨ Gemini AI Clinical Findings</th>
                        <th style={{ padding: '14px 10px', fontWeight: '600' }}>Upload Date</th>
                        <th style={{ padding: '14px 10px', fontWeight: '600' }}>Status</th>
                        <th style={{ padding: '14px 10px', fontWeight: '600', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentPrescriptions.map((rx) => (
                        <tr key={rx.id || rx._id} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                          <td style={{ padding: '14px 10px', fontWeight: '700', color: 'var(--ms-primary)' }}>
                            {rx.prescriptionId}
                          </td>

                          <td style={{ padding: '14px 10px' }}>
                            {rx.fileUrl ? (
                              <a href={rx.fileUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ms-primary)', fontWeight: '500', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <FileText size={14} /> {rx.fileName || 'Prescription Image'}
                              </a>
                            ) : (
                              <span>{rx.fileName || 'prescription.pdf'}</span>
                            )}
                          </td>

                          <td style={{ padding: '14px 10px', maxWidth: '380px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '700', color: '#a855f7', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px', marginBottom: '4px' }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <Sparkles size={13} /> Gemini AI Flash Audit Details
                              </span>
                              <button
                                onClick={() => setViewingItem(rx)}
                                style={{ background: 'transparent', border: 'none', color: '#a855f7', cursor: 'pointer', fontSize: '11px', textDecoration: 'underline', fontWeight: '600' }}
                              >
                                Open Full Audit
                              </button>
                            </div>

                            <div style={{ fontSize: '12.5px', color: 'var(--ms-text)', lineHeight: '1.4', background: 'rgba(168,85,247,0.05)', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(168,85,247,0.2)' }}>
                              <div style={{ fontWeight: '600', color: 'var(--ms-primary)', marginBottom: '4px' }}>
                                💊 Medicines: {Array.isArray(rx.extractedMedicines) ? rx.extractedMedicines.join(', ') : rx.extractedMedicines}
                              </div>

                              <div style={{ fontSize: '12px', color: 'var(--ms-text)', whiteSpace: 'pre-wrap', maxHeight: '120px', overflowY: 'auto', background: 'var(--ms-surface)', padding: '8px', borderRadius: '6px', border: '1px solid var(--ms-border)' }}>
                                {rx.aiAnalysis || rx.notes || 'AI clinical analysis completed.'}
                              </div>
                            </div>
                          </td>

                          <td style={{ padding: '14px 10px', color: 'var(--ms-text-muted)' }}>
                            {new Date(rx.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>

                          <td style={{ padding: '14px 10px' }}>
                            {rx.status === 'Submitted to Advisor' ? (
                              <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', background: 'rgba(168,85,247,0.15)', color: '#a855f7' }}>
                                Submitted to Advisor
                              </span>
                            ) : rx.status === 'Processed' ? (
                              <span className="ms-badge success">Processed</span>
                            ) : (
                              <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>
                                {rx.status || 'Pending'}
                              </span>
                            )}
                          </td>

                          <td style={{ padding: '14px 10px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                              {/* View Action */}
                              <button
                                onClick={() => setViewingItem(rx)}
                                title="View Gemini AI Audit Details"
                                style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                              >
                                <Eye size={14} /> View
                              </button>

                              {/* Submit for Health Adviser Action */}
                              <button
                                onClick={() => handleOpenAdvisorModal(rx)}
                                title="Submit to Admin Health Adviser"
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  border: 'none',
                                  background: rx.status === 'Submitted to Advisor' ? 'rgba(16,185,129,0.12)' : 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                                  color: rx.status === 'Submitted to Advisor' ? '#10b981' : 'white',
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <UserCheck size={14} />
                                {rx.status === 'Submitted to Advisor' ? 'Submitted to Adviser' : 'Submit for Health Adviser'}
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

      {/* View Audit Modal */}
      {viewingItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '14px', width: '100%', maxWidth: '540px', padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Prescription Audit ({viewingItem.prescriptionId})</h3>
                <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Stored in database on {new Date(viewingItem.createdAt).toLocaleDateString()}</span>
              </div>
              <button onClick={() => setViewingItem(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13.5px' }}>
              {viewingItem.fileUrl && (
                <div>
                  <strong>Server Stored File:</strong>
                  <div style={{ marginTop: '4px' }}>
                    <a href={viewingItem.fileUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ms-primary)', fontWeight: '600', textDecoration: 'underline' }}>
                      View Uploaded Document ({viewingItem.fileName})
                    </a>
                  </div>
                </div>
              )}

              <div>
                <strong>Extracted Medicines:</strong>
                <div style={{ background: 'rgba(59,130,246,0.06)', padding: '10px', borderRadius: '6px', border: '1px solid rgba(59,130,246,0.15)', marginTop: '4px', fontWeight: '500' }}>
                  {Array.isArray(viewingItem.extractedMedicines) ? viewingItem.extractedMedicines.join(', ') : viewingItem.extractedMedicines}
                </div>
              </div>

              {viewingItem.aiAnalysis && (
                <div>
                  <strong style={{ color: '#a855f7', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Sparkles size={15} /> Gemini 1.5 Flash AI Clinical Audit Findings:
                  </strong>
                  <div style={{ background: 'rgba(168,85,247,0.05)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(168,85,247,0.2)', marginTop: '4px', whiteSpace: 'pre-wrap', maxHeight: '180px', overflowY: 'auto', lineHeight: '1.5' }}>
                    {viewingItem.aiAnalysis}
                  </div>
                </div>
              )}

              {viewingItem.patientSymptoms && (
                <div>
                  <strong style={{ color: '#10b981' }}>Submitted Health Details / Symptoms:</strong>
                  <p style={{ margin: '4px 0 0 0', color: 'var(--ms-text)', background: 'rgba(16,185,129,0.05)', padding: '10px', borderRadius: '6px' }}>
                    {viewingItem.patientSymptoms}
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button
                  onClick={() => { setViewingItem(null); handleOpenAdvisorModal(viewingItem); }}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}
                >
                  <UserCheck size={15} /> Submit for Health Adviser
                </button>
                <button onClick={() => setViewingItem(null)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-text)', cursor: 'pointer' }}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submit for Health Adviser Modal */}
      {submittingToAdvisorItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '14px', width: '100%', maxWidth: '520px', padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#a855f7', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <UserCheck size={20} /> Submit Report to Health Adviser
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Prescription ID: {submittingToAdvisorItem.prescriptionId}</span>
              </div>
              <button onClick={() => setSubmittingToAdvisorItem(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAdvisorSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ background: 'rgba(168,85,247,0.04)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(168,85,247,0.2)', fontSize: '13px' }}>
                <div><strong>Patient:</strong> {userName} ({userEmail})</div>
                <div><strong>Medicines:</strong> {Array.isArray(submittingToAdvisorItem.extractedMedicines) ? submittingToAdvisorItem.extractedMedicines.join(', ') : submittingToAdvisorItem.extractedMedicines}</div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                  Patient Symptoms & Health Details *
                </label>
                <textarea
                  required
                  rows="3"
                  placeholder="e.g. Mild kidney discomfort, blood pressure 130/80, occasional dizziness..."
                  value={symptomsInput}
                  onChange={(e) => setSymptomsInput(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13.5px', resize: 'vertical' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                  Specific Question or Request for Admin Health Adviser
                </label>
                <input
                  type="text"
                  placeholder="e.g. Please review interaction between Atorvastatin and Furosemide."
                  value={advisorNotesInput}
                  onChange={(e) => setAdvisorNotesInput(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13.5px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setSubmittingToAdvisorItem(null)} style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-text)', cursor: 'pointer', fontSize: '13px' }}>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAdvisor}
                  className="ms-btn"
                  style={{ width: 'auto', padding: '10px 20px', background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Send size={15} />
                  {submittingAdvisor ? 'Submitting...' : 'Submit to Admin Health Adviser'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
