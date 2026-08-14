import { useState, useEffect } from 'react';
import { fetchProfile, updateProfileApi } from '../../apis/userApi';
import { setUserName, setUserImage, getUserName, getUserEmail, getUserImage } from '../../apis/auth';
import { User, Camera, Lock, CheckCircle2, AlertCircle, Save, RefreshCw, Key, ShieldCheck } from 'lucide-react';

export default function Profile() {
  const [name, setName] = useState(getUserName());
  const [email, setEmail] = useState(getUserEmail());
  const [profileImage, setProfileImage] = useState(getUserImage());
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  // Password fields
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const res = await fetchProfile();
        if (res && res.data && res.data.user) {
          const u = res.data.user;
          setName(u.name || '');
          setEmail(u.email || '');
          if (u.profileImage) {
            const imgFull = u.profileImage.startsWith('http') ? u.profileImage : `http://localhost:5000${u.profileImage}`;
            setProfileImage(imgFull);
            setUserImage(imgFull);
          }
          if (u.name) setUserName(u.name);
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (newPassword && newPassword !== confirmPassword) {
      setErrorMsg('New password and confirm password do not match!');
      return;
    }

    if (newPassword && newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long!');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name);

      if (selectedFile) {
        formData.append('profileImage', selectedFile);
      }

      if (newPassword) {
        formData.append('newPassword', newPassword);
        formData.append('confirmPassword', confirmPassword);
      }

      const res = await updateProfileApi(formData);
      if (res && res.data && res.data.user) {
        const u = res.data.user;
        setName(u.name);
        setUserName(u.name);
        if (u.profileImage) {
          const imgFull = u.profileImage.startsWith('http') ? u.profileImage : `http://localhost:5000${u.profileImage}`;
          setProfileImage(imgFull);
          setUserImage(imgFull);
        }
        setNewPassword('');
        setConfirmPassword('');
        setPreviewUrl('');
        setSelectedFile(null);
        setSuccessMsg('Profile changes updated successfully!');

        // Refresh page event to update layout header avatar
        window.dispatchEvent(new Event('profileUpdated'));
      }
    } catch (err) {
      console.error('Profile update error:', err);
      setErrorMsg(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Banner */}
      <div className="ms-card" style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '24px' }}>
        <div style={{ position: 'relative' }}>
          <div style={{ width: '84px', height: '84px', borderRadius: '50%', overflow: 'hidden', background: 'rgba(90,75,218,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid var(--ms-primary)' }}>
            {(previewUrl || profileImage) ? (
              <img src={previewUrl || profileImage} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <User size={42} color="var(--ms-primary)" />
            )}
          </div>

          <label
            htmlFor="avatar-upload"
            style={{ position: 'absolute', bottom: '0', right: '0', background: 'var(--ms-primary)', color: 'white', padding: '6px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}
            title="Upload Profile Picture"
          >
            <Camera size={14} />
          </label>
          <input id="avatar-upload" type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
        </div>

        <div>
          <h2 style={{ fontSize: '22px', fontWeight: '700', color: 'var(--ms-primary)', margin: 0 }}>{name}</h2>
          <span style={{ fontSize: '13px', color: 'var(--ms-text-muted)' }}>{email}</span>
          <div style={{ marginTop: '6px' }}>
            <span style={{ padding: '3px 10px', borderRadius: '12px', background: 'rgba(16,185,129,0.12)', color: '#10b981', fontSize: '11px', fontWeight: '700' }}>
              ✓ Verified Patient Account
            </span>
          </div>
        </div>
      </div>

      {successMsg && (
        <div style={{ padding: '12px 18px', borderRadius: '10px', background: 'rgba(16,185,129,0.12)', border: '1px solid #10b981', color: '#10b981', fontSize: '13.5px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {errorMsg && (
        <div style={{ padding: '12px 18px', borderRadius: '10px', background: 'rgba(239,68,68,0.12)', border: '1px solid #ef4444', color: '#ef4444', fontSize: '13.5px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} /> {errorMsg}
        </div>
      )}

      {/* Main Profile Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Personal Details Card */}
        <div className="ms-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
            <User size={20} color="var(--ms-primary)" />
            <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>Personal Information</h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Full Name:</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13.5px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Email Address (Read Only):</label>
              <input
                type="email"
                disabled
                value={email}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'rgba(0,0,0,0.04)', color: 'var(--ms-text-muted)', fontSize: '13.5px', cursor: 'not-allowed' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Upload Profile Picture:</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13px' }}
            />
            <span style={{ fontSize: '11.5px', color: 'var(--ms-text-muted)', marginTop: '4px', display: 'block' }}>
              Supported formats: JPEG, PNG, WEBP (Max size: 5MB)
            </span>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="ms-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
            <Key size={20} color="var(--ms-primary)" />
            <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>Security & Change Password</h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>New Password:</label>
              <input
                type="password"
                placeholder="Leave blank to keep current password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13.5px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Confirm New Password:</label>
              <input
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13.5px' }}
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            disabled={submitting}
            className="ms-btn"
            style={{ width: 'auto', padding: '12px 28px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}
          >
            {submitting ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
            {submitting ? 'Saving Profile...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
