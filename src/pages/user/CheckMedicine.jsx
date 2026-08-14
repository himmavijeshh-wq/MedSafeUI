import { useState, useEffect } from 'react';
import { Search, Plus, Trash2, ShieldAlert, CheckCircle2, AlertTriangle, Info, RefreshCw, Sparkles, Database, CheckCircle, XCircle, Pill, Salad, Eye, FileText, X } from 'lucide-react';
import { fetchMedicines } from '../../apis/medicineApi';
import { checkInteractions } from '../../apis/interactionApi';
import { fetchPrescriptions } from '../../apis/prescriptionApi';
import { getUserEmail, getUserName } from '../../apis/auth';

export default function CheckMedicine() {
  const [medicineInputs, setMedicineInputs] = useState(['Atorvastatin', 'Furosemide']);
  const [medicinesList, setMedicinesList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  // Stored History & Modal State
  const [historyList, setHistoryList] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [viewingReportModal, setViewingReportModal] = useState(null);

  const userName = getUserName();
  const userEmail = getUserEmail();

  // Fetch stored safety check records from MongoDB
  const loadStoredHistory = async () => {
    try {
      setLoadingHistory(true);
      // Call with no search param — backend uses auth token to scope by user email
      const res = await fetchPrescriptions();
      if (res && res.data && res.data.prescriptions) {
        // Show only medicine interaction safety check records (CHK- prefix)
        const medReports = res.data.prescriptions.filter(item =>
          item.prescriptionId?.startsWith('CHK-')
        );
        setHistoryList(medReports);
      } else {
        setHistoryList([]);
      }
    } catch (err) {
      console.error('Failed to load stored checks history:', err);
      setHistoryList([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    const loadMeds = async () => {
      try {
        const res = await fetchMedicines();
        if (res && res.data && res.data.medicines) {
          setMedicinesList(res.data.medicines);
        }
      } catch (err) {
        console.error('Failed to load medicines list:', err);
      }
    };
    loadMeds();
    loadStoredHistory();
  }, []);

  const handleInputChange = (index, value) => {
    const newInputs = [...medicineInputs];
    newInputs[index] = value;
    setMedicineInputs(newInputs);
  };

  const handleAddInput = () => {
    setMedicineInputs([...medicineInputs, '']);
  };

  const handleRemoveInput = (index) => {
    if (medicineInputs.length <= 2) {
      alert('You must provide at least 2 medicines to check interactions.');
      return;
    }
    const newInputs = medicineInputs.filter((_, i) => i !== index);
    setMedicineInputs(newInputs);
  };

  const handleCheck = async (e) => {
    if (e) e.preventDefault();
    setError('');
    const validInputs = medicineInputs.map(m => m.trim()).filter(Boolean);

    if (validInputs.length < 2) {
      setError('Please enter at least 2 medicine names to perform interaction check.');
      return;
    }

    setLoading(true);
    try {
      const res = await checkInteractions(validInputs, userEmail, userName);
      if (res && res.data) {
        setResults(res.data);
      } else {
        setResults({ totalFound: 0, interactions: [] });
      }
      // Refresh history list so newly stored DB record appears immediately
      await loadStoredHistory();
    } catch (err) {
      console.error('Interaction check failed:', err);
      setError(err.response?.data?.message || 'Failed to analyze medicine interactions.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReportModal = (item) => {
    setViewingReportModal(item);
  };

  const getSeverityBadge = (sev) => {
    switch (sev) {
      case 'Major':
        return <span style={{ padding: '4px 12px', borderRadius: '6px', fontSize: '13px', fontWeight: '700', background: 'rgba(239,68,68,0.15)', color: '#ef4444', display: 'inline-flex', alignItems: 'center', gap: '4px' }}><AlertTriangle size={14} /> Major Interaction (High Risk)</span>;
      case 'Moderate':
        return <span style={{ padding: '4px 12px', borderRadius: '6px', fontSize: '13px', fontWeight: '700', background: 'rgba(245,158,11,0.15)', color: '#f59e0b', display: 'inline-flex', alignItems: 'center', gap: '4px' }}><AlertTriangle size={14} /> Moderate Interaction</span>;
      case 'Minor':
        return <span style={{ padding: '4px 12px', borderRadius: '6px', fontSize: '13px', fontWeight: '700', background: 'rgba(59,130,246,0.15)', color: '#3b82f6', display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Info size={14} /> Minor Interaction</span>;
      case 'No Interaction':
      default:
        return <span style={{ padding: '4px 12px', borderRadius: '6px', fontSize: '13px', fontWeight: '700', background: 'rgba(16,185,129,0.15)', color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: '4px' }}><CheckCircle2 size={14} /> Safe Combination</span>;
    }
  };

  const renderMedicineProfile = (medName) => {
    const name = medName.trim();
    if (!name) return null;
    const lower = name.toLowerCase();

    let pros = "Efficient therapeutic benefit for designated cardiovascular & metabolic management.";
    let cons = "Requires routine clinical oversight, blood pressure checks, and doctor consultation.";
    let dosage = "Take exact dosage prescribed by certified healthcare professional.";
    let naturalAlternatives = "Leafy greens, berries, garlic, apples, and citrus fruits (rich in antioxidants & soluble fiber).";

    if (lower.includes('atorvastatin') || lower.includes('statin')) {
      pros = "Lowers LDL (bad) cholesterol & triglycerides, stabilizes vascular plaques, significantly reduces risks of heart attack, stroke, and cardiovascular events.";
      cons = "May cause muscle pain (myalgia), elevated liver enzymes, digestive upset. Avoid excessive grapefruit consumption.";
      dosage = "10 mg to 80 mg orally once daily, preferably in the evening or at bedtime.";
      naturalAlternatives = "Oats, Avocados, Garlic, Apples, Blueberries, Spinach, Extra Virgin Olive Oil & Walnuts (rich in soluble fiber, phytosterols & omega-3 fatty acids).";
    } else if (lower.includes('furosemide') || lower.includes('lasix')) {
      pros = "Powerful loop diuretic that rapidly flushes fluid buildup (edema), lowers blood pressure, and relieves congestive heart and kidney workload.";
      cons = "Risk of hypokalemia (potassium loss), dehydration, dizziness, electrolyte imbalance, elevated uric acid. Requires serum electrolyte checks.";
      dosage = "20 mg to 80 mg once daily in the morning with a full glass of water.";
      naturalAlternatives = "Watermelon, Cucumbers, Celery, Asparagus, Cranberries, Lemons, Dandelion greens (natural hydrators with gentle natural diuretic and renal flushing power).";
    } else if (lower.includes('metformin')) {
      pros = "Lowers hepatic glucose production, improves peripheral insulin sensitivity, supports weight management & cardiovascular longevity.";
      cons = "Initial GI upset (nausea, bloating, loose stools), risk of Vitamin B12 depletion over long-term therapy.";
      dosage = "500 mg to 2000 mg daily in divided doses, taken with meals to minimize stomach upset.";
      naturalAlternatives = "Bitter Gourd (Karela), Cinnamon, Broccoli, Spinach, Fenugreek seeds & Berries (naturally regulate blood glucose and enhance insulin sensitivity).";
    } else if (lower.includes('amlodipine')) {
      pros = "Relaxes vascular smooth muscles, dilates coronary arteries, effectively lowers blood pressure, and prevents angina chest pain.";
      cons = "Peripheral edema (swollen ankles/legs), flushing, headache, postural dizziness.";
      dosage = "2.5 mg to 10 mg once daily orally.";
      naturalAlternatives = "Pomegranates, Beetroot, Bananas, Garlic, Tomatoes & Dark Leafy Greens (rich in dietary nitrates, potassium & lycopene for arterial vasodilation).";
    } else if (lower.includes('lisinopril')) {
      pros = "ACE inhibitor that relaxes blood vessels, protects kidney microvasculature in diabetic nephropathy, and improves survival in heart failure.";
      cons = "Persistent dry cough, elevated serum potassium (hyperkalemia), postural dizziness.";
      dosage = "5 mg to 40 mg once daily.";
      naturalAlternatives = "Beetroot juice, Spinach, Kale, Hibiscus tea, Garlic & Flaxseeds (natural nitric oxide precursors for endothelial relaxation).";
    }

    return (
      <div key={name} style={{ background: 'var(--ms-surface)', borderRadius: '14px', border: '1px solid var(--ms-border)', padding: '20px', marginBottom: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
          <span style={{ fontSize: '20px' }}>💊</span>
          <h4 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Searched Medicine Breakdown: {name}</h4>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
          {/* 1. Pros */}
          <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.25)', padding: '14px', borderRadius: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700', color: '#10b981', fontSize: '13.5px', marginBottom: '6px' }}>
              <CheckCircle size={16} /> 1. Pros (Clinical Benefits)
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--ms-text)', margin: 0, lineHeight: '1.5' }}>{pros}</p>
          </div>

          {/* 2. Cons */}
          <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.25)', padding: '14px', borderRadius: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700', color: '#ef4444', fontSize: '13.5px', marginBottom: '6px' }}>
              <XCircle size={16} /> 2. Cons (Side Effects & Risks)
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--ms-text)', margin: 0, lineHeight: '1.5' }}>{cons}</p>
          </div>

          {/* 3. Dosage */}
          <div style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.25)', padding: '14px', borderRadius: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700', color: '#3b82f6', fontSize: '13.5px', marginBottom: '6px' }}>
              <Pill size={16} /> 3. How Much to Use (Dosage)
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--ms-text)', margin: 0, lineHeight: '1.5' }}>{dosage}</p>
          </div>

          {/* 4. Natural Fruits & Veg */}
          <div style={{ background: 'rgba(168,85,247,0.06)', border: '1px solid rgba(168,85,247,0.25)', padding: '14px', borderRadius: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700', color: '#a855f7', fontSize: '13.5px', marginBottom: '6px' }}>
              <Salad size={16} /> 4. Fruits & Veggies (Same Natural Power)
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--ms-text)', margin: 0, lineHeight: '1.5' }}>{naturalAlternatives}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="ms-card" style={{ minHeight: '60vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Check Medicine Interaction & Natural Power</h2>
            <span style={{ background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', color: 'white', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Sparkles size={13} /> Gemini 1.5 Flash AI
            </span>
          </div>
          <p style={{ color: 'var(--ms-text-muted)', fontSize: '13px', margin: '4px 0 0 0' }}>
            Select medicines to analyze Pros, Cons, Dosage, Natural Fruits & Veggie Equivalents, and Gemini AI Safety Audits.
          </p>
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', marginBottom: '20px', fontSize: '14px' }}>
          {error}
        </div>
      )}

      {/* Safety Check Form */}
      <form onSubmit={handleCheck} style={{ maxWidth: '640px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
          {medicineInputs.map((med, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div className="ms-input-wrapper" style={{ flex: 1 }}>
                <Search size={18} className="ms-input-icon" />
                <input
                  type="text"
                  required
                  list="meds-autocomplete"
                  value={med}
                  onChange={(e) => handleInputChange(idx, e.target.value)}
                  className="ms-input"
                  placeholder={`Medicine #${idx + 1} (e.g. Atorvastatin)`}
                />
              </div>

              {medicineInputs.length > 2 && (
                <button
                  type="button"
                  onClick={() => handleRemoveInput(idx)}
                  style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '8px' }}
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          ))}

          <datalist id="meds-autocomplete">
            {medicinesList.map(m => (
              <option key={m.id || m._id} value={m.genericName} />
            ))}
          </datalist>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleAddInput}
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              border: '1px solid var(--ms-border)',
              background: 'var(--ms-surface)',
              color: 'var(--ms-text)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              fontWeight: '500'
            }}
          >
            <Plus size={16} /> Add Another Medicine
          </button>

          <button
            type="submit"
            disabled={loading}
            className="ms-btn"
            style={{ width: 'auto', padding: '10px 32px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            {loading ? <RefreshCw size={16} className="animate-spin" /> : <ShieldAlert size={16} />}
            {loading ? 'Feeding to Gemini AI & Saving to DB...' : 'Run Safety Check'}
          </button>
        </div>
      </form>

      {/* Interactive Active Analysis Results View */}
      {results && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px' }}>
          {/* Individual Medicine Breakdown (Pros, Cons, Dosage, Natural Fruits/Veg) */}
          {medicineInputs.filter(Boolean).map(renderMedicineProfile)}

          {/* Gemini AI Clinical Safety Analysis Card */}
          <div style={{ background: 'var(--ms-surface)', borderRadius: '14px', border: '1px solid rgba(168,85,247,0.3)', padding: '24px', boxShadow: '0 4px 20px rgba(168,85,247,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', color: 'white', padding: '8px', borderRadius: '8px' }}>
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>✨ Gemini AI Flash Clinical Safety Analysis</h3>
                  <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Engine: {results.modelUsed || 'Gemini 1.5 Flash AI'}</span>
                </div>
              </div>

              {results.savedRecord && (
                <div style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid rgba(16,185,129,0.2)' }}>
                  <Database size={14} /> Stored in MongoDB ({results.savedRecord.prescriptionId})
                </div>
              )}
            </div>

            {/* Analyzed Medicines Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ms-text-muted)' }}>Medicines Analyzed:</span>
              {medicineInputs.filter(Boolean).map((m, idx) => (
                <span key={idx} style={{ background: 'rgba(90,75,218,0.1)', color: 'var(--ms-primary)', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                  💊 {m}
                </span>
              ))}
            </div>

            {/* AI Analysis Text Content */}
            <div style={{ fontSize: '13.5px', color: 'var(--ms-text)', lineHeight: '1.6', background: 'rgba(168,85,247,0.04)', padding: '16px 18px', borderRadius: '10px', border: '1px solid rgba(168,85,247,0.15)', whiteSpace: 'pre-wrap' }}>
              {results.aiAnalysis || 'Gemini AI safety analysis complete.'}
            </div>
          </div>
        </div>
      )}

      <hr style={{ border: 'none', borderTop: '1px solid var(--ms-border)', margin: '32px 0' }} />

      {/* Stored Safety Checks History List Section (Persistent across refresh) */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Stored Medicine Safety Check Reports</h3>
            <span style={{ fontSize: '12.5px', color: 'var(--ms-text-muted)' }}>Persisted medicine interaction reports loaded from MongoDB database</span>
          </div>

          <button
            onClick={loadStoredHistory}
            title="Refresh stored list"
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}
          >
            <RefreshCw size={14} className={loadingHistory ? 'animate-spin' : ''} /> Refresh Stored List
          </button>
        </div>

        {loadingHistory ? (
          <div style={{ padding: '30px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
            Loading stored safety check records from database...
          </div>
        ) : historyList.length === 0 ? (
          <div style={{ padding: '32px 20px', textAlign: 'center', background: 'var(--ms-surface)', borderRadius: '12px', border: '1px dashed var(--ms-border)', color: 'var(--ms-text-muted)' }}>
            <FileText size={36} style={{ opacity: 0.3, marginBottom: '8px' }} />
            <p style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px 0' }}>No stored safety checks found</p>
            <p style={{ fontSize: '12.5px', margin: 0 }}>Run a medicine safety check above to store audit records in MongoDB.</p>
          </div>
        ) : (
          <>
            {(() => {
              const totalItems = historyList.length;
              const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
              const validPage = Math.min(Math.max(currentPage, 1), totalPages);
              const startIndex = (validPage - 1) * itemsPerPage;
              const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
              const currentHistory = historyList.slice(startIndex, endIndex);

              return (
                <>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', fontSize: '13.5px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                          <th style={{ padding: '14px 10px', fontWeight: '600' }}>Audit ID</th>
                          <th style={{ padding: '14px 10px', fontWeight: '600' }}>Medicines Checked</th>
                          <th style={{ padding: '14px 10px', fontWeight: '600' }}>✨ Gemini AI Audit Summary</th>
                          <th style={{ padding: '14px 10px', fontWeight: '600' }}>Date Checked</th>
                          <th style={{ padding: '14px 10px', fontWeight: '600', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentHistory.map((item) => (
                          <tr key={item.id || item._id} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                            <td style={{ padding: '14px 10px', fontWeight: '700', color: 'var(--ms-primary)' }}>
                              {item.prescriptionId}
                            </td>

                            <td style={{ padding: '14px 10px', fontWeight: '600' }}>
                              💊 {Array.isArray(item.extractedMedicines) ? item.extractedMedicines.join(', ') : item.extractedMedicines}
                            </td>

                            <td style={{ padding: '14px 10px', maxWidth: '360px' }}>
                              <div style={{ fontSize: '12px', color: 'var(--ms-text)', whiteSpace: 'pre-wrap', maxHeight: '90px', overflowY: 'auto', background: 'rgba(168,85,247,0.05)', padding: '8px 10px', borderRadius: '6px', border: '1px solid rgba(168,85,247,0.2)' }}>
                                {item.aiAnalysis || item.notes || 'Gemini AI safety check completed.'}
                              </div>
                            </td>

                            <td style={{ padding: '14px 10px', color: 'var(--ms-text-muted)' }}>
                              {new Date(item.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </td>

                            <td style={{ padding: '14px 10px', textAlign: 'center' }}>
                              <button
                                onClick={() => handleOpenReportModal(item)}
                                title="View Gemini AI Audit & Breakdown in Pop-up"
                                style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', color: 'white', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                              >
                                <Eye size={14} /> View Report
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
      </div>

      {/* View Report Pop-up Modal */}
      {viewingReportModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '16px', width: '100%', maxWidth: '720px', maxHeight: '90vh', overflowY: 'auto', padding: '28px', boxShadow: '0 12px 32px rgba(0,0,0,0.25)' }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '14px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ fontSize: '19px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>
                    Medicine Safety Check Report ({viewingReportModal.prescriptionId})
                  </h3>
                  <span style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>
                    MongoDB Stored
                  </span>
                </div>
                <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>
                  Checked on {new Date(viewingReportModal.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>

              <button onClick={() => setViewingReportModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer', padding: '4px' }}>
                <X size={22} />
              </button>
            </div>

            {/* Medicines List Pill Bar */}
            <div style={{ background: 'rgba(90,75,218,0.05)', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--ms-border)', marginBottom: '20px' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--ms-primary)', marginBottom: '6px' }}>
                💊 Medicines Analyzed:
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {(Array.isArray(viewingReportModal.extractedMedicines)
                  ? viewingReportModal.extractedMedicines
                  : (viewingReportModal.extractedMedicines ? viewingReportModal.extractedMedicines.split(',') : [])
                ).map((med, idx) => (
                  <span key={idx} style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', color: 'var(--ms-text)', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                    💊 {med.trim()}
                  </span>
                ))}
              </div>
            </div>

            {/* 4-Point Breakdown per medicine */}
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--ms-primary)', marginBottom: '12px' }}>
                📋 Searched Medicine Breakdown (Pros, Cons, Dosage, Natural Power)
              </h4>
              {(Array.isArray(viewingReportModal.extractedMedicines)
                ? viewingReportModal.extractedMedicines
                : (viewingReportModal.extractedMedicines ? viewingReportModal.extractedMedicines.split(',') : [])
              ).map(renderMedicineProfile)}
            </div>

            {/* Gemini AI Clinical Audit Findings */}
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#a855f7', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={16} /> ✨ Gemini AI Flash Clinical Audit Findings
              </h4>
              <div style={{ background: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.2)', padding: '16px', borderRadius: '10px', fontSize: '13px', color: 'var(--ms-text)', lineHeight: '1.6', whiteSpace: 'pre-wrap', maxHeight: '240px', overflowY: 'auto' }}>
                {viewingReportModal.aiAnalysis || viewingReportModal.notes || 'AI clinical audit completed.'}
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid var(--ms-border)' }}>
              <button
                onClick={() => setViewingReportModal(null)}
                style={{ padding: '8px 24px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-primary)', color: 'white', fontWeight: '600', cursor: 'pointer', fontSize: '13.5px' }}
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
