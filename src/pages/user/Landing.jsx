import { useState, useEffect } from 'react';
import { 
  Search, UploadCloud, 
  ShieldCheck, AlertCircle, AlertTriangle, Clock, Calendar, Eye,
  Activity, HeartPulse, Leaf, Sparkles, X, Salad, CheckCircle2,
  BookOpen, UserCheck
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchPrescriptions } from '../../apis/prescriptionApi';
import { fetchArticles } from '../../apis/articleApi';
import { getUserEmail } from '../../apis/auth';

export default function UserLanding() {
  const navigate = useNavigate();
  const [medQuery, setMedQuery] = useState('');
  const [userReports, setUserReports] = useState([]);
  const [adminArticles, setAdminArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [selectedReportModal, setSelectedReportModal] = useState(null);
  const [selectedArticleModal, setSelectedArticleModal] = useState(null);
  const userEmail = getUserEmail();

  const loadUserStats = async () => {
    try {
      setLoading(true);
      const res = await fetchPrescriptions(userEmail);
      if (res && res.data && res.data.prescriptions) {
        setUserReports(res.data.prescriptions);
      } else {
        setUserReports([]);
      }
    } catch (err) {
      console.error('Failed to load user stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadAdminArticles = async () => {
    try {
      setLoadingArticles(true);
      const res = await fetchArticles();
      if (res && res.data && res.data.articles) {
        // Show published articles uploaded by admin
        const published = res.data.articles.filter(a => a.status === 'Published');
        setAdminArticles(published.length > 0 ? published : res.data.articles);
      } else {
        setAdminArticles([]);
      }
    } catch (err) {
      console.error('Failed to load admin articles:', err);
    } finally {
      setLoadingArticles(false);
    }
  };

  useEffect(() => {
    loadUserStats();
    loadAdminArticles();
  }, [userEmail]);

  const handleSearchCheck = (e) => {
    e.preventDefault();
    if (medQuery.trim()) {
      navigate('/check-medicine', { state: { initialMed: medQuery.trim() } });
    } else {
      navigate('/check-medicine');
    }
  };

  // Dynamic calculations from MongoDB user reports
  const totalAudits = userReports.length;

  const majorInteractionsCount = userReports.filter(r => 
    (r.notes && r.notes.toLowerCase().includes('major')) || 
    (r.aiAnalysis && r.aiAnalysis.toLowerCase().includes('major interaction'))
  ).length;

  const minorInteractionsCount = userReports.filter(r => 
    (r.notes && (r.notes.toLowerCase().includes('moderate') || r.notes.toLowerCase().includes('minor'))) || 
    (r.aiAnalysis && (r.aiAnalysis.toLowerCase().includes('moderate interaction') || r.aiAnalysis.toLowerCase().includes('minor interaction')))
  ).length;

  const noInteractionsCount = Math.max(0, totalAudits - majorInteractionsCount - minorInteractionsCount);

  // Dynamic Account Health Risk Level
  let healthRiskStatus = { label: 'Active & Low Risk', color: '#10b981', bg: 'rgba(16,185,129,0.1)' };
  if (majorInteractionsCount > 0) {
    healthRiskStatus = { label: 'High Risk (Consult Doctor)', color: '#ef4444', bg: 'rgba(239,68,68,0.1)' };
  } else if (minorInteractionsCount > 0) {
    healthRiskStatus = { label: 'Moderate Risk (Use Caution)', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' };
  }

  // Extract recent medicines searched across audits for dynamic food recommendation
  const allMedsStr = userReports.map(r => Array.isArray(r.extractedMedicines) ? r.extractedMedicines.join(' ') : (r.extractedMedicines || '')).join(' ').toLowerCase();
  
  let dynamicFoodRecs = [
    { name: 'Oats & Avocados', desc: 'Soluble fiber naturally lowers LDL cholesterol', icon: '🥑' },
    { name: 'Watermelon & Celery', desc: 'Natural hydrators support kidney clearance', icon: '🍉' },
    { name: 'Bitter Gourd & Cinnamon', desc: 'Natural glycemic & insulin regulators', icon: '🥒' }
  ];

  if (allMedsStr.includes('atorvastatin') || allMedsStr.includes('statin')) {
    dynamicFoodRecs[0] = { name: 'Oats, Avocados & Garlic', desc: 'Potent natural cholesterol & lipid lowering support', icon: '🧄' };
  }
  if (allMedsStr.includes('furosemide') || allMedsStr.includes('lasix')) {
    dynamicFoodRecs[1] = { name: 'Watermelon & Asparagus', desc: 'Gentle natural diuretic & renal fluid flushing', icon: '🍉' };
  }

  return (
    <>
      {/* Top Grid: Check Medicine & Health Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>
        
        {/* Check Interaction Block */}
        <div className="ms-card" style={{ display: 'flex', position: 'relative', overflow: 'hidden' }}>
          <div style={{ flex: 1, position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Check Medicine Interaction</h3>
              <span style={{ background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', color: 'white', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>
                Gemini 1.5 Flash AI
              </span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--ms-text-muted)', marginBottom: '20px' }}>Enter medicine name or upload prescription to analyze safety risks in real-time</p>
            
            <form onSubmit={handleSearchCheck} style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div className="ms-input-wrapper" style={{ flex: 1 }}>
                <Search size={18} className="ms-input-icon" />
                <input
                  type="text"
                  className="ms-input"
                  placeholder="Enter medicine name (e.g., Atorvastatin, Furosemide)"
                  value={medQuery}
                  onChange={(e) => setMedQuery(e.target.value)}
                />
              </div>
              <button type="submit" className="ms-btn" style={{ width: 'auto', padding: '0 24px' }}>Check Safety</button>
            </form>

            <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--ms-text-muted)', marginBottom: '16px' }}>OR</div>

            <div
              onClick={() => navigate('/upload-prescription')}
              style={{ border: '1px dashed var(--ms-primary)', borderRadius: '12px', padding: '20px', textAlign: 'center', background: 'rgba(90, 75, 218, 0.02)', cursor: 'pointer' }}
            >
              <div style={{ display: 'inline-flex', background: 'var(--ms-primary)', color: 'white', padding: '8px', borderRadius: '50%', marginBottom: '8px' }}>
                <UploadCloud size={18} />
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--ms-primary)', marginBottom: '2px' }}>Upload Prescription File</div>
              <div style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Supported formats: JPG, PNG, PDF (Stored in Server & Analyzed by AI)</div>
            </div>
          </div>
          
          {/* Illustration */}
          <div style={{ width: '200px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', width: '180px', height: '180px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(90,75,218,0.08) 0%, rgba(90,75,218,0) 70%)' }}></div>
            <img src="/doctorImage.png" style={{ width: '100%', objectFit: 'contain', zIndex: 1 }} alt="Doctor Illustration" />
          </div>
        </div>

        {/* Health Summary Block */}
        <div className="ms-card">
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--ms-primary)' }}>Your Health Summary</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', border: '1px solid var(--ms-border)', padding: '14px', borderRadius: '12px' }}>
              <div style={{ padding: '10px', background: 'rgba(90,75,218,0.1)', borderRadius: '8px', color: 'var(--ms-primary)' }}><Calendar size={20} /></div>
              <div>
                <div style={{ fontSize: '11.5px', color: 'var(--ms-text-muted)', marginBottom: '2px' }}>Last Checkup / Upload</div>
                <div style={{ fontSize: '13px', fontWeight: '700' }}>
                  {userReports.length > 0
                    ? new Date(userReports[0].createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                    : 'No Uploads Yet'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', border: '1px solid var(--ms-border)', padding: '14px', borderRadius: '12px' }}>
              <div style={{ padding: '10px', background: 'rgba(16,185,129,0.1)', borderRadius: '8px', color: '#10b981' }}><Activity size={20} /></div>
              <div>
                <div style={{ fontSize: '11.5px', color: 'var(--ms-text-muted)', marginBottom: '2px' }}>Total Reports & Audits</div>
                <div style={{ fontSize: '16px', fontWeight: '800', color: '#10b981' }}>{totalAudits} DB Records</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', border: '1px solid var(--ms-border)', padding: '14px', borderRadius: '12px' }}>
              <div style={{ padding: '10px', background: healthRiskStatus.bg, borderRadius: '8px', color: healthRiskStatus.color }}><AlertTriangle size={20} /></div>
              <div>
                <div style={{ fontSize: '11.5px', color: 'var(--ms-text-muted)', marginBottom: '2px' }}>Kidney & Heart Risk Profile</div>
                <div style={{ fontSize: '12.5px', fontWeight: '700', color: healthRiskStatus.color }}>{healthRiskStatus.label}</div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="ms-stat-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '24px' }}>
        <div className="ms-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#f0fdf4' }}>
          <div style={{ padding: '12px', borderRadius: '50%', background: '#10b981', color: 'white' }}><ShieldCheck size={24} /></div>
          <div>
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#10b981' }}>{noInteractionsCount}</div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b' }}>No Interactions</div>
            <div style={{ fontSize: '11px', color: 'var(--ms-text-muted)' }}>Safe Combinations</div>
          </div>
        </div>

        <div className="ms-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#fffbeb' }}>
          <div style={{ padding: '12px', borderRadius: '50%', background: '#f59e0b', color: 'white' }}><AlertCircle size={24} /></div>
          <div>
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#f59e0b' }}>{minorInteractionsCount}</div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b' }}>Minor Warnings</div>
            <div style={{ fontSize: '11px', color: 'var(--ms-text-muted)' }}>Use with Caution</div>
          </div>
        </div>

        <div className="ms-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#fef2f2' }}>
          <div style={{ padding: '12px', borderRadius: '50%', background: '#ef4444', color: 'white' }}><AlertTriangle size={24} /></div>
          <div>
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#ef4444' }}>{majorInteractionsCount}</div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b' }}>Major Risks</div>
            <div style={{ fontSize: '11px', color: 'var(--ms-text-muted)' }}>Consult Doctor</div>
          </div>
        </div>

        <div className="ms-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#eff6ff' }}>
          <div style={{ padding: '12px', borderRadius: '50%', background: '#3b82f6', color: 'white' }}><Clock size={24} /></div>
          <div>
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#3b82f6' }}>{totalAudits}</div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b' }}>Total Audits</div>
            <div style={{ fontSize: '11px', color: 'var(--ms-text-muted)' }}>In Database</div>
          </div>
        </div>
      </div>

      {/* NEW SECTION: Published Articles & Admin Health Content */}
      <div className="ms-card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ padding: '8px', background: 'rgba(90,75,218,0.1)', color: 'var(--ms-primary)', borderRadius: '8px' }}>
              <BookOpen size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Published Articles & Admin Health Content</h3>
              <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Official health guides & articles published by Dr. Smith & Admin Team</span>
            </div>
          </div>
          <span style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '700' }}>
            {adminArticles.length} Articles Available
          </span>
        </div>

        {loadingArticles ? (
          <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>Loading admin health articles...</div>
        ) : adminArticles.length === 0 ? (
          <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--ms-text-muted)', fontSize: '13px' }}>No admin articles published yet.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {adminArticles.map((art) => (
              <div key={art.id || art._id} style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '12px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11px', fontWeight: '700', padding: '2px 8px', borderRadius: '8px', background: 'rgba(90,75,218,0.1)', color: 'var(--ms-primary)' }}>
                      {art.category || 'Health & Wellness'}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--ms-text-muted)' }}>
                      {new Date(art.createdAt || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--ms-primary)', margin: '0 0 6px 0', lineHeight: '1.4' }}>
                    {art.title}
                  </h4>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--ms-text-muted)', marginBottom: '10px' }}>
                    <UserCheck size={13} /> Author: <strong>{art.author || 'Dr. Smith'}</strong>
                  </div>

                  <p style={{ fontSize: '12.5px', color: 'var(--ms-text)', lineHeight: '1.5', margin: '0 0 14px 0', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {art.excerpt || art.content || 'Official health advice and clinical guidelines published by medical advisor.'}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedArticleModal(art)}
                  style={{ width: '100%', padding: '8px 14px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', color: 'white', fontWeight: '600', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <Eye size={14} /> Read Full Article
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Three Columns */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '24px' }}>
        
        {/* Recent Checks Table */}
        <div className="ms-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Recent Prescription & Interaction Audits</h3>
              <span style={{ fontSize: '11.5px', color: 'var(--ms-text-muted)' }}>Live MongoDB Database Feed</span>
            </div>
            <Link to="/recent-checks" style={{ fontSize: '12px', color: 'var(--ms-primary)', fontWeight: '700' }}>View All ({totalAudits})</Link>
          </div>

          {loading ? (
            <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>Loading recent audits...</div>
          ) : userReports.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--ms-text-muted)', fontSize: '13px' }}>No audit records found in MongoDB yet.</div>
          ) : (
            <table style={{ width: '100%', fontSize: '12.5px', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                  <th style={{ padding: '10px 0', fontWeight: '600' }}>Report ID</th>
                  <th style={{ padding: '10px 0', fontWeight: '600' }}>Type</th>
                  <th style={{ padding: '10px 0', fontWeight: '600' }}>Status</th>
                  <th style={{ padding: '10px 0', fontWeight: '600' }}>Date</th>
                  <th style={{ padding: '10px 0', fontWeight: '600', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {userReports.slice(0, 4).map((row, i) => {
                  const isCheck = row.prescriptionId?.startsWith('CHK-');
                  return (
                    <tr key={row.id || row._id || i} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                      <td style={{ padding: '12px 0', fontWeight: '700', color: 'var(--ms-primary)' }}>{row.prescriptionId}</td>
                      <td style={{ padding: '12px 0' }}>
                        <span style={{ fontSize: '10.5px', fontWeight: '700', padding: '2px 6px', borderRadius: '8px', background: isCheck ? 'rgba(168,85,247,0.12)' : 'rgba(59,130,246,0.12)', color: isCheck ? '#a855f7' : '#3b82f6' }}>
                          {isCheck ? 'Check Med' : 'Upload Rx'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 0' }}>
                        <span className={`ms-badge ${row.status === 'Rejected' ? 'danger' : 'success'}`}>
                          {row.status || 'Processed'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 0', color: 'var(--ms-text-muted)' }}>
                        {new Date(row.createdAt || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                      </td>
                      <td style={{ padding: '12px 0', textAlign: 'center' }}>
                        <button
                          onClick={() => setSelectedReportModal(row)}
                          style={{ display: 'inline-flex', padding: '5px 10px', background: 'rgba(90,75,218,0.1)', color: 'var(--ms-primary)', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11.5px', fontWeight: '600' }}
                        >
                          <Eye size={13} style={{ marginRight: '3px' }} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Health Guides */}
        <div className="ms-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Health Guides</h3>
            <Link to="/diet-nutrition" style={{ fontSize: '12px', color: 'var(--ms-primary)', fontWeight: '600' }}>View All</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Link to="/kidney-care" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', textDecoration: 'none', color: 'inherit' }}>
              <div style={{ padding: '10px', background: 'rgba(90,75,218,0.1)', color: 'var(--ms-primary)', borderRadius: '8px' }}><HeartPulse size={16} /></div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '2px' }}>Kidney Care Guide</div>
                <div style={{ fontSize: '11px', color: 'var(--ms-text-muted)' }}>Tips to protect renal clearance</div>
              </div>
            </Link>

            <Link to="/heart-care" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', textDecoration: 'none', color: 'inherit' }}>
              <div style={{ padding: '10px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: '8px' }}><Activity size={16} /></div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '2px' }}>Heart Care Guide</div>
                <div style={{ fontSize: '11px', color: 'var(--ms-text-muted)' }}>Cardiovascular safety advice</div>
              </div>
            </Link>

            <Link to="/diet-nutrition" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', textDecoration: 'none', color: 'inherit' }}>
              <div style={{ padding: '10px', background: 'rgba(16,185,129,0.1)', color: '#10b981', borderRadius: '8px' }}><Leaf size={16} /></div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '2px' }}>Diet & Nutrition</div>
                <div style={{ fontSize: '11px', color: 'var(--ms-text-muted)' }}>Personalized nutrition plans</div>
              </div>
            </Link>
          </div>
        </div>

        {/* Dynamic Recommended Foods for User */}
        <div className="ms-card">
          <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--ms-primary)', marginBottom: '16px' }}>Recommended for You</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {dynamicFoodRecs.map((item, idx) => (
              <Link key={idx} to="/safe-foods" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', textDecoration: 'none', color: 'inherit' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>
                  {item.icon}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '2px' }}>{item.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--ms-text-muted)' }}>{item.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>

      {/* Pop-up Article Details Modal */}
      {selectedArticleModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '16px', width: '100%', maxWidth: '680px', maxHeight: '85vh', overflowY: 'auto', padding: '28px', boxShadow: '0 12px 32px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: '700', padding: '2px 8px', borderRadius: '8px', background: 'rgba(90,75,218,0.1)', color: 'var(--ms-primary)' }}>
                  {selectedArticleModal.category || 'Health & Wellness'}
                </span>
                <h3 style={{ fontSize: '19px', fontWeight: '700', color: 'var(--ms-primary)', margin: '4px 0 0 0' }}>
                  {selectedArticleModal.title}
                </h3>
              </div>
              <button onClick={() => setSelectedArticleModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={22} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12.5px', color: 'var(--ms-text-muted)', marginBottom: '16px' }}>
              <span>✍️ Author: <strong>{selectedArticleModal.author || 'Dr. Smith'}</strong></span>
              <span>•</span>
              <span>📅 Published: {new Date(selectedArticleModal.createdAt || Date.now()).toLocaleDateString()}</span>
            </div>

            <div style={{ background: 'rgba(90,75,218,0.04)', border: '1px solid var(--ms-border)', padding: '18px', borderRadius: '12px', fontSize: '13.5px', color: 'var(--ms-text)', lineHeight: '1.6', whiteSpace: 'pre-wrap', maxHeight: '360px', overflowY: 'auto', marginBottom: '20px' }}>
              {selectedArticleModal.content || selectedArticleModal.excerpt || 'Official health advice and clinical guidelines published by medical advisor.'}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedArticleModal(null)} style={{ padding: '8px 24px', borderRadius: '8px', background: 'var(--ms-primary)', color: 'white', border: 'none', fontWeight: '600', cursor: 'pointer', fontSize: '13.5px' }}>
                Close Article
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pop-up Details Modal for Dashboard Audits */}
      {selectedReportModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '16px', width: '100%', maxWidth: '640px', maxHeight: '85vh', overflowY: 'auto', padding: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>
                  Audit Details ({selectedReportModal.prescriptionId})
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>
                  Checked on {new Date(selectedReportModal.createdAt).toLocaleDateString()}
                </span>
              </div>
              <button onClick={() => setSelectedReportModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13.5px' }}>
              <div>
                <strong>Medicines Analyzed:</strong>
                <div style={{ background: 'rgba(90,75,218,0.05)', padding: '10px', borderRadius: '8px', marginTop: '4px', fontWeight: '600' }}>
                  💊 {Array.isArray(selectedReportModal.extractedMedicines) ? selectedReportModal.extractedMedicines.join(', ') : selectedReportModal.extractedMedicines}
                </div>
              </div>

              <div>
                <strong style={{ color: '#a855f7', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Sparkles size={15} /> ✨ Gemini 1.5 Flash AI Clinical Audit Findings:
                </strong>
                <div style={{ background: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.2)', padding: '14px', borderRadius: '8px', marginTop: '6px', whiteSpace: 'pre-wrap', maxHeight: '200px', overflowY: 'auto' }}>
                  {selectedReportModal.aiAnalysis || selectedReportModal.notes || 'Prescription safety check completed.'}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '12px', borderTop: '1px solid var(--ms-border)' }}>
                <button onClick={() => setSelectedReportModal(null)} style={{ padding: '8px 20px', borderRadius: '8px', background: 'var(--ms-primary)', color: 'white', border: 'none', fontWeight: '600', cursor: 'pointer' }}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
