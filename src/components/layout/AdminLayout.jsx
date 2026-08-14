import { useState, useEffect } from 'react';
import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { logout } from '../../apis/auth';
import { fetchNotifications, replyToNotificationApi, toggleNotificationStatusApi } from '../../apis/notificationApi';
import {
  HeartPulse, LayoutDashboard, Users, Pill, RefreshCcw, FileText,
  Utensils, BarChart2, FileEdit, Bell, Settings, LogOut, ChevronDown, User,
  X, MessageSquare, Send, CheckCircle2, Lock, Unlock, ChevronLeft, ChevronRight
} from 'lucide-react';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  // Notification Drawer & Thread Modal State
  const [notifications, setNotifications] = useState([]);
  const [showAdminNotifDrawer, setShowAdminNotifDrawer] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);

  // Drawer Pagination State (Last Come First Serve)
  const [drawerPage, setDrawerPage] = useState(1);
  const drawerItemsPerPage = 5;

  const loadNotifications = async () => {
    try {
      const res = await fetchNotifications();
      if (res && res.data && res.data.notifications) {
        // Guarantee Last Come First Serve (Newest First)
        const sorted = [...res.data.notifications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setNotifications(sorted);
      } else {
        setNotifications([]);
      }
    } catch (err) {
      console.error('Failed to fetch admin notifications:', err);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [location.pathname]);

  const isActive = (path) => {
    if (path === '/admin' && location.pathname !== '/admin') return false;
    if (path !== '/admin' && location.pathname.startsWith(path)) return true;
    return location.pathname === path;
  };

  const unreadCount = notifications.filter(n => !n.isRead || (n.replies && n.replies.length > 0 && n.status !== 'closed')).length;

  const handleAdminReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedNotif) return;

    setReplying(true);
    try {
      const res = await replyToNotificationApi(selectedNotif.id || selectedNotif._id, {
        replyBy: 'Admin Health Advisor',
        replyRole: 'admin',
        message: replyText.trim()
      });

      setReplyText('');
      if (res && res.data && res.data.notification) {
        setSelectedNotif(res.data.notification);
      }
      await loadNotifications();
    } catch (err) {
      console.error('Failed to send admin reply:', err);
      alert('Failed to send reply.');
    } finally {
      setReplying(false);
    }
  };

  const handleToggleThreadStatus = async (notifId) => {
    try {
      const res = await toggleNotificationStatusApi(notifId);
      if (res && res.data && res.data.notification) {
        setSelectedNotif(res.data.notification);
      }
      await loadNotifications();
    } catch (err) {
      console.error('Failed to toggle thread status:', err);
    }
  };

  return (
    <div className="ms-admin-layout">
      {/* Sidebar */}
      <aside className="ms-sidebar">
        <div className="ms-brand">
          <HeartPulse color="#a78bfa" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span>MedSafe AI</span>
            <span style={{ fontSize: '10px', color: '#8b8a9e', fontWeight: '400' }}>Admin Panel</span>
          </div>
        </div>

        <nav className="ms-nav-menu">
          <Link to="/admin" className={`ms-nav-item ${isActive('/admin') ? 'active' : ''}`}><LayoutDashboard size={18} /> Dashboard</Link>
          <Link to="/admin/users" className={`ms-nav-item ${isActive('/admin/users') ? 'active' : ''}`}><Users size={18} /> Users</Link>
          <Link to="/admin/medicines" className={`ms-nav-item ${isActive('/admin/medicines') ? 'active' : ''}`}><Pill size={18} /> Medicines</Link>
          <Link to="/admin/interactions" className={`ms-nav-item ${isActive('/admin/interactions') ? 'active' : ''}`}><RefreshCcw size={18} /> Interactions</Link>
          <Link to="/admin/prescriptions" className={`ms-nav-item ${isActive('/admin/prescriptions') ? 'active' : ''}`}><FileText size={18} /> Prescriptions</Link>
          <Link to="/admin/diet-nutrition" className={`ms-nav-item ${isActive('/admin/diet-nutrition') ? 'active' : ''}`}><Utensils size={18} /> Diet & Nutrition</Link>
          <Link to="/admin/reports" className={`ms-nav-item ${isActive('/admin/reports') ? 'active' : ''}`}><BarChart2 size={18} /> Reports</Link>
          <Link to="/admin/content" className={`ms-nav-item ${isActive('/admin/content') ? 'active' : ''}`}><FileEdit size={18} /> Content Management</Link>
          <Link to="/admin/notifications" className={`ms-nav-item ${isActive('/admin/notifications') ? 'active' : ''}`}><Bell size={18} /> Notifications</Link>
          <Link to="/admin/settings" className={`ms-nav-item ${isActive('/admin/settings') ? 'active' : ''}`}><Settings size={18} /> Settings</Link>
        </nav>

        <div style={{ marginTop: 'auto', padding: '16px' }}>
          <a href="#" onClick={(e) => { e.preventDefault(); logout(); navigate('/admin/login'); }} className="ms-nav-item" style={{ color: 'white' }}>
            <LogOut size={18} /> Logout
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ms-main">
        {/* Header */}
        <header className="ms-header">
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>Welcome, Admin 👋</h1>
            <p style={{ color: 'var(--ms-text-muted)', fontSize: '14px' }}>Here's what's happening with MedSafe AI today.</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Interactive Admin Bell Icon */}
            <div
              onClick={() => { setDrawerPage(1); setShowAdminNotifDrawer(true); }}
              style={{ position: 'relative', cursor: 'pointer', padding: '8px', borderRadius: '50%', background: 'rgba(90, 75, 218, 0.08)' }}
              title="Open System Notifications & User Replies"
            >
              <Bell size={20} color="var(--ms-primary)" />
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: '2px', right: '2px', background: '#ef4444', color: 'white', minWidth: '16px', height: '16px', borderRadius: '50%', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', padding: '2px' }}>
                  {unreadCount}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--ms-surface)', padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--ms-border)' }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--ms-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                <User size={14} />
              </div>
              <span style={{ fontSize: '14px', fontWeight: '500' }}>Admin</span>
              <ChevronDown size={14} color="var(--ms-text-muted)" />
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <Outlet />

        {/* Admin Notification Center Pop-up Drawer with Pagination */}
        {showAdminNotifDrawer && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', zIndex: 1100, padding: '20px' }}>
            <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '16px', width: '100%', maxWidth: '480px', height: '90vh', overflowY: 'auto', padding: '24px', boxShadow: '0 12px 32px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Bell size={20} color="var(--ms-primary)" />
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Admin Notifications (Latest First)</h3>
                </div>
                <button onClick={() => setShowAdminNotifDrawer(false)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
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
                          No notifications sent yet.
                        </div>
                      ) : (
                        paginatedNotifs.map((n) => (
                          <div
                            key={n.id || n._id}
                            onClick={() => setSelectedNotif(n)}
                            style={{
                              padding: '14px',
                              borderRadius: '12px',
                              border: '1px solid var(--ms-border)',
                              background: n.status === 'closed' ? 'rgba(0,0,0,0.02)' : 'rgba(90, 75, 218, 0.05)',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                              <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>{n.title}</h4>
                              <span style={{ padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: '700', background: n.status === 'closed' ? 'rgba(100,116,139,0.15)' : 'rgba(16,185,129,0.15)', color: n.status === 'closed' ? '#64748b' : '#10b981' }}>
                                {n.status === 'closed' ? 'CLOSED' : 'OPEN'}
                              </span>
                            </div>

                            <p style={{ fontSize: '12.5px', color: 'var(--ms-text)', margin: '4px 0 8px 0', lineHeight: '1.4', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              {n.message}
                            </p>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: 'var(--ms-text-muted)' }}>
                              <span>Target: {n.targetType === 'All' ? 'All Users' : n.targetUserEmail}</span>
                              <span style={{ color: '#a855f7', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                <MessageSquare size={12} /> {n.replies ? n.replies.length : 0} Replies
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Admin Drawer Pagination Bar */}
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

        {/* Thread View & Action Modal (Continue Thread & Close Thread) */}
        {selectedNotif && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '20px' }}>
            <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '16px', width: '100%', maxWidth: '600px', maxHeight: '85vh', overflowY: 'auto', padding: '24px', boxShadow: '0 12px 32px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>{selectedNotif.title}</h3>
                    <span style={{ padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: '700', background: selectedNotif.status === 'closed' ? 'rgba(239,68,68,0.12)' : 'rgba(16,185,129,0.12)', color: selectedNotif.status === 'closed' ? '#ef4444' : '#10b981' }}>
                      {selectedNotif.status === 'closed' ? 'CLOSED' : 'OPEN THREAD'}
                    </span>
                  </div>
                  <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Target: {selectedNotif.targetType === 'All' ? 'All Users' : selectedNotif.targetUserEmail}</span>
                </div>
                <button onClick={() => setSelectedNotif(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                  <X size={22} />
                </button>
              </div>

              {/* Original Message */}
              <div style={{ background: 'rgba(90, 75, 218, 0.06)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(90, 75, 218, 0.15)' }}>
                <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--ms-primary)', marginBottom: '4px' }}>
                  👨‍⚕️ Admin Sent Message:
                </div>
                <div style={{ fontSize: '13px', color: 'var(--ms-text)', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
                  {selectedNotif.message}
                </div>
              </div>

              {/* Conversation Thread */}
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--ms-primary)', marginBottom: '8px' }}>
                  💬 Thread Conversation ({selectedNotif.replies ? selectedNotif.replies.length : 0})
                </h4>

                {(!selectedNotif.replies || selectedNotif.replies.length === 0) ? (
                  <div style={{ fontSize: '12.5px', color: 'var(--ms-text-muted)', fontStyle: 'italic', padding: '6px' }}>
                    No user replies yet.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                    {selectedNotif.replies.map((r, idx) => (
                      <div key={idx} style={{ padding: '10px 12px', borderRadius: '8px', background: r.replyRole === 'admin' ? 'rgba(90,75,218,0.08)' : 'rgba(16,185,129,0.08)', border: '1px solid var(--ms-border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', fontWeight: '700', marginBottom: '2px', color: r.replyRole === 'admin' ? 'var(--ms-primary)' : '#10b981' }}>
                          <span>{r.replyRole === 'admin' ? '👨‍⚕️ Admin Advisor' : `👤 User (${r.replyBy})`}</span>
                          <span style={{ color: 'var(--ms-text-muted)', fontWeight: '400' }}>{new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--ms-text)' }}>{r.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Continue Conversation Form */}
              {selectedNotif.status !== 'closed' ? (
                <form onSubmit={handleAdminReply} style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                  <input
                    type="text"
                    required
                    placeholder="Continue conversation with user..."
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
                    <Send size={14} /> {replying ? 'Sending...' : 'Send'}
                  </button>
                </form>
              ) : (
                <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(239,68,68,0.08)', color: '#ef4444', fontSize: '12.5px', textAlign: 'center', fontWeight: '600' }}>
                  🔒 This thread is closed. Re-open thread below to continue sending messages.
                </div>
              )}

              {/* Actions Row: Toggle Thread Open/Close & Dismiss */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--ms-border)' }}>
                <button
                  type="button"
                  onClick={() => handleToggleThreadStatus(selectedNotif.id || selectedNotif._id)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: selectedNotif.status === 'closed' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                    color: selectedNotif.status === 'closed' ? '#10b981' : '#ef4444',
                    fontWeight: '600',
                    cursor: 'pointer',
                    fontSize: '12.5px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {selectedNotif.status === 'closed' ? <Unlock size={14} /> : <Lock size={14} />}
                  {selectedNotif.status === 'closed' ? 'Re-open Thread' : 'Close Thread'}
                </button>

                <button
                  onClick={() => setSelectedNotif(null)}
                  style={{ padding: '8px 20px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-primary)', color: 'white', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}
                >
                  Close Modal
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
