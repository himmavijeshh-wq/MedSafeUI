import { useState, useEffect } from 'react';
import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { getUserName, getUserEmail, getUserImage, logout, setUserName, setUserImage } from '../../apis/auth';
import { fetchDietNutrition } from '../../apis/dietNutritionApi';
import { fetchNotifications, replyToNotificationApi, markNotificationRead } from '../../apis/notificationApi';
import { fetchProfile } from '../../apis/userApi';
import { 
  HeartPulse, LayoutDashboard, Search, UploadCloud, Bell, User, ChevronDown,
  Clock, Activity, Leaf, Apple, XCircle, LogOut, Send, X, MessageSquare,
  ChevronLeft, ChevronRight
} from 'lucide-react';

export default function UserLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeCategories, setActiveCategories] = useState([]);
  
  // Notification State
  const [notifications, setNotifications] = useState([]);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);

  // User Drawer Pagination State (Last Come First Serve)
  const [drawerPage, setDrawerPage] = useState(1);
  const drawerItemsPerPage = 5;

  const [userName, setUserNameState] = useState(getUserName());
  const [userEmail, setUserEmailState] = useState(getUserEmail());
  const [userImage, setUserImageState] = useState(getUserImage());

  const syncProfileData = async () => {
    setUserNameState(getUserName());
    setUserEmailState(getUserEmail());
    setUserImageState(getUserImage());

    try {
      const res = await fetchProfile();
      if (res && res.data && res.data.user) {
        const u = res.data.user;
        if (u.name) {
          setUserNameState(u.name);
          setUserName(u.name);
        }
        if (u.profileImage) {
          const imgFull = u.profileImage.startsWith('http') ? u.profileImage : `http://localhost:5000${u.profileImage}`;
          setUserImageState(imgFull);
          setUserImage(imgFull);
        }
      }
    } catch (err) {
      console.error('Failed to sync profile in UserLayout:', err);
    }
  };

  const loadNotifications = async () => {
    try {
      const res = await fetchNotifications(userEmail);
      if (res && res.data && res.data.notifications) {
        // Guarantee Last Come First Serve (Newest First)
        const sorted = [...res.data.notifications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setNotifications(sorted);
      } else {
        setNotifications([]);
      }
    } catch (err) {
      console.error('Failed to fetch user notifications:', err);
    }
  };

  useEffect(() => {
    syncProfileData();
    loadNotifications();

    const handleProfileUpdated = () => {
      syncProfileData();
    };

    window.addEventListener('profileUpdated', handleProfileUpdated);
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdated);
    };
  }, [location.pathname]);

  useEffect(() => {
    // Fetch diet nutrition guidelines from DB to check which categories exist
    const loadCategories = async () => {
      try {
        const res = await fetchDietNutrition();
        if (res && res.data && res.data.items) {
          const categories = [...new Set(res.data.items.map(item => item.category?.trim()))].filter(Boolean);
          setActiveCategories(categories);
        }
      } catch (err) {
        console.error('Failed to fetch categories for sidebar:', err);
      }
    };
    loadCategories();
  }, [location.pathname]);

  const isActive = (path) => {
    if (path === '/' && location.pathname !== '/') return false;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return location.pathname === path;
  };

  const hasCategory = (catName) => {
    if (activeCategories.length === 0) return true;
    return activeCategories.some(c => c.toLowerCase() === catName.toLowerCase());
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleOpenNotifModal = async (notif) => {
    setSelectedNotif(notif);
    if (!notif.isRead) {
      try {
        await markNotificationRead(notif.id || notif._id);
        await loadNotifications();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedNotif) return;

    setReplying(true);
    try {
      const res = await replyToNotificationApi(selectedNotif.id || selectedNotif._id, {
        replyBy: userName,
        replyRole: 'user',
        message: replyText.trim()
      });

      setReplyText('');
      if (res && res.data && res.data.notification) {
        setSelectedNotif(res.data.notification);
      }
      await loadNotifications();
    } catch (err) {
      console.error('Failed to post reply:', err);
      alert('Failed to send reply.');
    } finally {
      setReplying(false);
    }
  };

  return (
    <div className="ms-admin-layout">
      {/* Sidebar */}
      <aside className="ms-sidebar-light">
        <div className="ms-brand">
          <HeartPulse color="var(--ms-primary)" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span>MedSafe AI</span>
            <span style={{ fontSize: '10px', color: 'var(--ms-text-muted)', fontWeight: '500' }}>For Kidney & Heart Health</span>
          </div>
        </div>
        
        <div style={{ overflowY: 'auto', flex: 1, paddingBottom: '24px' }}>
          <nav className="ms-nav-menu">
            <Link to="/" className={`ms-nav-item ${isActive('/') ? 'active' : ''}`}><LayoutDashboard size={18} /> Dashboard</Link>
            
            <div className="ms-nav-heading">Check & Analyze</div>
            <Link to="/check-medicine" className={`ms-nav-item ${isActive('/check-medicine') ? 'active' : ''}`}><Search size={18} /> Check Medicine Interaction</Link>
            <Link to="/upload-prescription" className={`ms-nav-item ${isActive('/upload-prescription') ? 'active' : ''}`}><UploadCloud size={18} /> Upload Prescription</Link>
            <Link to="/my-reports" className={`ms-nav-item ${isActive('/my-reports') ? 'active' : ''}`}><Activity size={18} /> My Reports</Link>
            <Link to="/recent-checks" className={`ms-nav-item ${isActive('/recent-checks') ? 'active' : ''}`}><Clock size={18} /> Recent Checks</Link>
            
            <div className="ms-nav-heading">Health Guide</div>

            {hasCategory('Kidney Care') && (
              <Link to="/kidney-care" className={`ms-nav-item ${isActive('/kidney-care') ? 'active' : ''}`}><HeartPulse size={18} /> Kidney Care</Link>
            )}

            {hasCategory('Heart Care') && (
              <Link to="/heart-care" className={`ms-nav-item ${isActive('/heart-care') ? 'active' : ''}`}><Activity size={18} /> Heart Care</Link>
            )}

            {hasCategory('Diabetes') && (
              <Link to="/diabetes" className={`ms-nav-item ${isActive('/diabetes') ? 'active' : ''}`}><Activity size={18} /> Diabetes Care</Link>
            )}

            {(hasCategory('General Health') || hasCategory('Diet & Nutrition')) && (
              <Link to="/diet-nutrition" className={`ms-nav-item ${isActive('/diet-nutrition') ? 'active' : ''}`}><Leaf size={18} /> Diet & Nutrition</Link>
            )}

            {hasCategory('Safe Foods') && (
              <Link to="/safe-foods" className={`ms-nav-item ${isActive('/safe-foods') ? 'active' : ''}`}><Apple size={18} /> Safe Foods</Link>
            )}

            {hasCategory('Unsafe Foods') && (
              <Link to="/unsafe-foods" className={`ms-nav-item ${isActive('/unsafe-foods') ? 'active' : ''}`}><XCircle size={18} /> Unsafe Foods</Link>
            )}

            <div className="ms-nav-heading">Account</div>
            <Link to="/profile" className={`ms-nav-item ${isActive('/profile') ? 'active' : ''}`}><User size={18} /> My Profile</Link>
            <a href="#" onClick={(e) => { e.preventDefault(); logout(); navigate('/login'); }} className="ms-nav-item"><LogOut size={18} /> Logout</a>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ms-main">
        {/* Header */}
        <header className="ms-header" style={{ marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>Hello, {userName}! 👋</h1>
            <p style={{ color: 'var(--ms-text-muted)', fontSize: '14px' }}>Take care of your kidney & heart health with smart choices.</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Interactive Bell Icon & Notification Drawer Toggle */}
            <div
              onClick={() => { setDrawerPage(1); setShowNotifDrawer(true); }}
              style={{ position: 'relative', cursor: 'pointer', padding: '8px', borderRadius: '50%', background: 'rgba(90, 75, 218, 0.06)' }}
              title="Open Notifications & Admin Messages"
            >
              <Bell size={20} color="var(--ms-primary)" />
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: '2px', right: '2px', background: '#ef4444', color: 'white', minWidth: '16px', height: '16px', borderRadius: '50%', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', padding: '2px' }}>
                  {unreadCount}
                </span>
              )}
            </div>

            {/* Profile Avatar & Info Button */}
            <div
              onClick={() => navigate('/profile')}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 12px', borderRadius: '24px', cursor: 'pointer', background: 'var(--ms-surface)', border: '1px solid var(--ms-border)' }}
              title="View & Edit Profile"
            >
              <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(90, 75, 218, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ms-primary)', overflow: 'hidden', border: '2px solid var(--ms-primary)' }}>
                {userImage ? (
                  <img src={userImage} alt={userName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <User size={18} />
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--ms-text)' }}>{userName}</span>
                <span style={{ fontSize: '11px', color: 'var(--ms-text-muted)' }}>{userEmail}</span>
              </div>
              <ChevronDown size={14} color="var(--ms-text-muted)" />
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <Outlet />

        {/* Notification Center Pop-up Drawer Modal with Pagination */}
        {showNotifDrawer && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', zIndex: 1100, padding: '20px' }}>
            <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '16px', width: '100%', maxWidth: '480px', height: '90vh', overflowY: 'auto', padding: '24px', boxShadow: '0 12px 32px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Bell size={20} color="var(--ms-primary)" />
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Notification Center (Latest First)</h3>
                </div>
                <button onClick={() => setShowNotifDrawer(false)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                  <X size={22} />
                </button>
              </div>

              {/* Paginated Items (Last Come First Serve) */}
              {(() => {
                const totalItems = notifications.length;
                const totalPages = Math.ceil(totalItems / drawerItemsPerPage) || 1;
                const validPage = Math.min(Math.max(drawerPage, 1), totalPages);
                const startIndex = (validPage - 1) * drawerItemsPerPage;
                const endIndex = Math.min(startIndex + drawerItemsPerPage, totalItems);
                const paginatedNotifs = notifications.slice(startIndex, endIndex);

                return (
                  <>
                    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {notifications.length === 0 ? (
                        <div style={{ textAlign: 'center', color: 'var(--ms-text-muted)', padding: '40px 0', fontSize: '13.5px' }}>
                          No notifications or admin messages yet.
                        </div>
                      ) : (
                        paginatedNotifs.map((n) => (
                          <div
                            key={n.id || n._id}
                            onClick={() => handleOpenNotifModal(n)}
                            style={{
                              padding: '14px',
                              borderRadius: '12px',
                              border: '1px solid var(--ms-border)',
                              background: n.isRead ? 'var(--ms-surface)' : 'rgba(90, 75, 218, 0.05)',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                              <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>{n.title}</h4>
                              {!n.isRead && (
                                <span style={{ background: '#ef4444', color: 'white', padding: '2px 6px', borderRadius: '10px', fontSize: '10px', fontWeight: '700' }}>NEW</span>
                              )}
                            </div>

                            <p style={{ fontSize: '12.5px', color: 'var(--ms-text)', margin: '4px 0 8px 0', lineHeight: '1.4', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              {n.message}
                            </p>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: 'var(--ms-text-muted)' }}>
                              <span>👨‍⚕️ {n.sender || 'Admin Health Advisor'}</span>
                              <span style={{ color: 'var(--ms-primary)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                <MessageSquare size={12} /> {n.replies ? n.replies.length : 0} Replies
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* User Drawer Pagination Bar */}
                    {totalItems > 0 && (
                      <div style={{ borderTop: '1px solid var(--ms-border)', paddingTop: '12px', marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                        <span style={{ color: 'var(--ms-text-muted)' }}>
                          Showing <strong>{startIndex + 1}</strong>-<strong>{endIndex}</strong> of <strong>{totalItems}</strong>
                        </span>

                        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                          <button
                            onClick={() => setDrawerPage(prev => Math.max(prev - 1, 1))}
                            disabled={validPage === 1}
                            style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--ms-border)', background: validPage === 1 ? 'transparent' : 'var(--ms-surface)', color: validPage === 1 ? 'var(--ms-text-muted)' : 'var(--ms-text)', cursor: validPage === 1 ? 'not-allowed' : 'pointer' }}
                          >
                            <ChevronLeft size={14} />
                          </button>

                          <span style={{ padding: '0 6px', fontWeight: '700', color: 'var(--ms-primary)' }}>
                            Page {validPage} of {totalPages}
                          </span>

                          <button
                            onClick={() => setDrawerPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={validPage === totalPages}
                            style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--ms-border)', background: validPage === totalPages ? 'transparent' : 'var(--ms-surface)', color: validPage === totalPages ? 'var(--ms-text-muted)' : 'var(--ms-text)', cursor: validPage === totalPages ? 'not-allowed' : 'pointer' }}
                          >
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* Selected Notification Thread & Reply Modal */}
        {selectedNotif && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '20px' }}>
            <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '16px', width: '100%', maxWidth: '560px', maxHeight: '85vh', overflowY: 'auto', padding: '24px', boxShadow: '0 12px 32px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>{selectedNotif.title}</h3>
                  <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>From: {selectedNotif.sender || 'Admin Health Advisor'}</span>
                </div>
                <button onClick={() => setSelectedNotif(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                  <X size={22} />
                </button>
              </div>

              {/* Admin Original Message */}
              <div style={{ background: 'rgba(90, 75, 218, 0.06)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(90, 75, 218, 0.15)' }}>
                <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--ms-primary)', marginBottom: '4px' }}>
                  👨‍⚕️ Admin Advisory Message:
                </div>
                <div style={{ fontSize: '13px', color: 'var(--ms-text)', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
                  {selectedNotif.message}
                </div>
              </div>

              {/* Discussion Thread */}
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--ms-primary)', marginBottom: '8px' }}>
                  💬 Replies & Discussion ({selectedNotif.replies ? selectedNotif.replies.length : 0})
                </h4>

                {(!selectedNotif.replies || selectedNotif.replies.length === 0) ? (
                  <div style={{ fontSize: '12.5px', color: 'var(--ms-text-muted)', fontStyle: 'italic', padding: '6px' }}>
                    No replies yet. Type a message below to reply to admin.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                    {selectedNotif.replies.map((r, idx) => (
                      <div key={idx} style={{ padding: '10px 12px', borderRadius: '8px', background: r.replyRole === 'admin' ? 'rgba(90,75,218,0.08)' : 'rgba(16,185,129,0.08)', border: '1px solid var(--ms-border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', fontWeight: '700', marginBottom: '2px', color: r.replyRole === 'admin' ? 'var(--ms-primary)' : '#10b981' }}>
                          <span>{r.replyRole === 'admin' ? '👨‍⚕️ Admin Advisor' : `👤 You (${r.replyBy})`}</span>
                          <span style={{ color: 'var(--ms-text-muted)', fontWeight: '400' }}>{new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--ms-text)' }}>{r.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* User Reply Form */}
              {selectedNotif.status !== 'closed' ? (
                <form onSubmit={handleSendReply} style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                  <input
                    type="text"
                    required
                    placeholder="Type your reply to admin..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    style={{ flex: 1, padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13px' }}
                  />
                  <button
                    type="submit"
                    disabled={replying}
                    className="ms-btn"
                    style={{ width: 'auto', padding: '10px 18px', display: 'flex', gap: '4px', alignItems: 'center', fontSize: '13px' }}
                  >
                    <Send size={14} /> {replying ? 'Sending...' : 'Reply'}
                  </button>
                </form>
              ) : (
                <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(239,68,68,0.08)', color: '#ef4444', fontSize: '12.5px', textAlign: 'center', fontWeight: '600' }}>
                  🔒 This conversation thread has been closed by Admin Advisor.
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '10px', borderTop: '1px solid var(--ms-border)' }}>
                <button onClick={() => setSelectedNotif(null)} style={{ padding: '8px 20px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-primary)', color: 'white', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>
                  Close Thread
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
