import { useState, useEffect } from 'react';
import { Bell, Plus, Trash2, Send, MessageSquare, User, RefreshCw, X, CheckCircle2, CheckCircle, AlertCircle } from 'lucide-react';
import { fetchNotifications, sendNotification, replyToNotificationApi, removeNotification } from '../../apis/notificationApi';
import { fetchUsers } from '../../apis/userApi';

export default function NotificationsManage() {
  const [notifications, setNotifications] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedNotifModal, setSelectedNotifModal] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Form State
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetType, setTargetType] = useState('All');
  const [targetUserEmail, setTargetUserEmail] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [replyText, setReplyText] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [resNotifs, resUsers] = await Promise.allSettled([
        fetchNotifications(),
        fetchUsers()
      ]);

      if (resNotifs.status === 'fulfilled' && resNotifs.value?.data?.notifications) {
        setNotifications(resNotifs.value.data.notifications);
      } else {
        setNotifications([]);
      }

      if (resUsers.status === 'fulfilled' && resUsers.value?.data?.users) {
        setUsersList(resUsers.value.data.users);
      } else {
        setUsersList([]);
      }
    } catch (err) {
      console.error('Failed to load notifications data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setFormLoading(true);
    try {
      await sendNotification({
        title: title.trim(),
        message: message.trim(),
        targetType,
        targetUserEmail: targetType === 'User' ? targetUserEmail : ''
      });

      setTitle('');
      setMessage('');
      setTargetType('All');
      setTargetUserEmail('');
      setShowSendModal(false);
      await loadData();
    } catch (err) {
      console.error('Failed to send notification:', err);
      alert('Failed to send notification.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notification?')) return;
    try {
      await removeNotification(id);
      await loadData();
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const handleAdminReply = async (notifId) => {
    if (!replyText.trim()) return;
    try {
      const res = await replyToNotificationApi(notifId, {
        replyBy: 'Admin Health Advisor',
        replyRole: 'admin',
        message: replyText.trim()
      });
      setReplyText('');
      if (res && res.data && res.data.notification) {
        setSelectedNotifModal(res.data.notification);
      }
      await loadData();
    } catch (err) {
      console.error('Failed to post reply:', err);
    }
  };

  return (
    <div className="ms-card" style={{ minHeight: '60vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>System & Direct User Notifications</h2>
          <span style={{ fontSize: '12.5px', color: 'var(--ms-text-muted)' }}>Send notifications to all users or specific selected users with Read/Unread tracking</span>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={loadData}
            title="Refresh list"
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>

          <button
            onClick={() => setShowSendModal(true)}
            className="ms-btn"
            style={{ padding: '8px 18px', width: 'auto', display: 'flex', gap: '8px', alignItems: 'center' }}
          >
            <Plus size={16} /> Send Notification
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          Loading system notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--ms-text-muted)' }}>
          No notifications sent yet. Click "+ Send Notification" above.
        </div>
      ) : (
        <>
          {(() => {
            const totalItems = notifications.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
            const validPage = Math.min(Math.max(currentPage, 1), totalPages);
            const startIndex = (validPage - 1) * itemsPerPage;
            const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
            const currentNotifs = notifications.slice(startIndex, endIndex);

            return (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '13.5px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ color: 'var(--ms-text-muted)', borderBottom: '1px solid var(--ms-border)' }}>
                        <th style={{ padding: '14px 10px', fontWeight: '600' }}>Title & Message</th>
                        <th style={{ padding: '14px 10px', fontWeight: '600' }}>Target Audience</th>
                        <th style={{ padding: '14px 10px', fontWeight: '600' }}>Read Status</th>
                        <th style={{ padding: '14px 10px', fontWeight: '600' }}>User Replies</th>
                        <th style={{ padding: '14px 10px', fontWeight: '600' }}>Sent On</th>
                        <th style={{ padding: '14px 10px', fontWeight: '600', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentNotifs.map((n) => (
                        <tr key={n.id || n._id} style={{ borderBottom: '1px solid var(--ms-border)' }}>
                          <td style={{ padding: '14px 10px', maxWidth: '300px' }}>
                            <div style={{ fontWeight: '700', color: 'var(--ms-primary)', marginBottom: '2px' }}>{n.title}</div>
                            <div style={{ fontSize: '12px', color: 'var(--ms-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {n.message}
                            </div>
                          </td>

                          <td style={{ padding: '14px 10px' }}>
                            {n.targetType === 'All' ? (
                              <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>
                                All Users
                              </span>
                            ) : (
                              <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', background: 'rgba(90,75,218,0.12)', color: 'var(--ms-primary)' }}>
                                👤 {n.targetUserEmail}
                              </span>
                            )}
                          </td>

                          <td style={{ padding: '14px 10px' }}>
                            {n.isRead ? (
                              <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', background: 'rgba(16,185,129,0.12)', color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <CheckCircle size={12} /> Read
                              </span>
                            ) : (
                              <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', background: 'rgba(239,68,68,0.12)', color: '#ef4444', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <AlertCircle size={12} /> Unread
                              </span>
                            )}
                          </td>

                          <td style={{ padding: '14px 10px' }}>
                            <span style={{ padding: '3px 8px', borderRadius: '10px', fontSize: '11.5px', fontWeight: '700', background: 'rgba(168,85,247,0.12)', color: '#a855f7', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <MessageSquare size={12} /> {n.replies ? n.replies.length : 0} Replies
                            </span>
                          </td>

                          <td style={{ padding: '14px 10px', color: 'var(--ms-text-muted)' }}>
                            {new Date(n.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>

                          <td style={{ padding: '14px 10px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                              <button
                                onClick={() => setSelectedNotifModal(n)}
                                style={{ padding: '5px 12px', borderRadius: '6px', border: 'none', background: 'rgba(90,75,218,0.1)', color: 'var(--ms-primary)', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                              >
                                <MessageSquare size={13} /> View Thread
                              </button>

                              <button
                                onClick={() => handleDelete(n.id || n._id)}
                                title="Delete notification"
                                style={{ padding: '5px 8px', borderRadius: '6px', border: 'none', background: 'rgba(239,68,68,0.1)', color: '#ef4444', cursor: 'pointer' }}
                              >
                                <Trash2 size={14} />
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

      {/* Send Notification Modal */}
      {showSendModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '16px', width: '100%', maxWidth: '520px', padding: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>Send System Notification</h3>
              <button onClick={() => setShowSendModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSendNotification} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Target Audience:</label>
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13.5px' }}
                >
                  <option value="All">All Users</option>
                  <option value="User">Specific Selected User</option>
                </select>
              </div>

              {targetType === 'User' && (
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Select Target User:</label>
                  <select
                    required
                    value={targetUserEmail}
                    onChange={(e) => setTargetUserEmail(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13.5px' }}
                  >
                    <option value="">-- Choose User Account --</option>
                    {usersList.map(u => (
                      <option key={u.id || u._id} value={u.email}>
                        {u.name || 'User'} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Notification Title / Subject:</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Kidney Health Review Update"
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13.5px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Message Body:</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter detailed clinical advisory message or system alert..."
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13.5px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowSendModal(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-text)', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={formLoading} className="ms-btn" style={{ padding: '8px 24px', width: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {formLoading ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                  {formLoading ? 'Sending...' : 'Send Notification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Thread & Reply Modal for Admin */}
      {selectedNotifModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', borderRadius: '16px', width: '100%', maxWidth: '600px', maxHeight: '85vh', overflowY: 'auto', padding: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>{selectedNotifModal.title}</h3>
                <span style={{ fontSize: '12px', color: 'var(--ms-text-muted)' }}>Target: {selectedNotifModal.targetType === 'All' ? 'All Users' : selectedNotifModal.targetUserEmail}</span>
              </div>
              <button onClick={() => setSelectedNotifModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--ms-text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13.5px' }}>
              <div style={{ background: 'rgba(90,75,218,0.05)', padding: '14px', borderRadius: '10px', border: '1px solid var(--ms-border)' }}>
                <strong>Original Message:</strong>
                <p style={{ margin: '4px 0 0 0', color: 'var(--ms-text)', lineHeight: '1.5' }}>{selectedNotifModal.message}</p>
              </div>

              {/* Replies Thread */}
              <div>
                <strong style={{ display: 'block', marginBottom: '8px', color: 'var(--ms-primary)' }}>Discussion & User Replies ({selectedNotifModal.replies ? selectedNotifModal.replies.length : 0}):</strong>
                {(!selectedNotifModal.replies || selectedNotifModal.replies.length === 0) ? (
                  <div style={{ fontSize: '12.5px', color: 'var(--ms-text-muted)', fontStyle: 'italic', padding: '8px' }}>No user replies yet.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                    {selectedNotifModal.replies.map((r, idx) => (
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

              {/* Reply Form */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                <input
                  type="text"
                  placeholder="Type reply to user..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13px' }}
                />
                <button
                  onClick={() => handleAdminReply(selectedNotifModal.id || selectedNotifModal._id)}
                  className="ms-btn"
                  style={{ width: 'auto', padding: '8px 16px', display: 'flex', gap: '4px', alignItems: 'center', fontSize: '13px' }}
                >
                  <Send size={14} /> Send Reply
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button onClick={() => setSelectedNotifModal(null)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-text)', cursor: 'pointer' }}>
                  Close Thread
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
