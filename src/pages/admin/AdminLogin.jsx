import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartPulse, Mail, Lock, EyeOff, ShieldCheck } from 'lucide-react';
import { loginAdmin, setToken, setUserType } from '../../apis/auth';

export default function AdminLogin() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      setLoading(true);
      const data = await loginAdmin(formData);
      setToken(data.data.token);
      setUserType(data.data.user.type);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login as admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ms-login-layout">
      {/* Left side: Illustration area */}
      <div className="ms-login-left">
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
            <HeartPulse color="var(--ms-primary)" size={32} />
            <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--ms-primary)' }}>MedSafe AI</h1>
          </div>
          <p style={{ color: 'var(--ms-text-muted)', fontSize: '14px', maxWidth: '300px' }}>
            AI Powered Medicine Interaction Checker<br />
            <span style={{ color: 'var(--ms-primary)', fontWeight: '600' }}>For Kidney & Heart Health</span>
          </p>
        </div>
        
        {/* Illustration area */}
        <div style={{ width: '100%', maxWidth: '400px', display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
           <img src="/doctorImage.png" alt="Medical Illustration" style={{ width: '100%', height: 'auto', objectFit: 'contain' }} />
        </div>
      </div>

      {/* Right side: Login Form */}
      <div className="ms-login-right">
        <div className="ms-login-card">
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{ display: 'inline-flex', padding: '12px', borderRadius: '50%', background: 'rgba(90,75,218,0.1)', marginBottom: '16px' }}>
              <ShieldCheck color="var(--ms-primary)" size={24} />
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '8px' }}>Admin Login</h2>
            <p style={{ color: 'var(--ms-text-muted)', fontSize: '14px' }}>Welcome back! Please login to your admin account.</p>
          </div>
          
          <form onSubmit={handleSubmit}>
            {error && <div style={{ color: 'red', fontSize: '13px', textAlign: 'center', marginBottom: '16px' }}>{error}</div>}
            <div className="ms-input-group">
              <label htmlFor="email">Email</label>
              <div className="ms-input-wrapper">
                <Mail size={18} className="ms-input-icon" />
                <input type="email" id="email" required value={formData.email} onChange={handleChange} className="ms-input" placeholder="Enter admin email" />
              </div>
            </div>
            
            <div className="ms-input-group">
              <label htmlFor="password">Password</label>
              <div className="ms-input-wrapper">
                <Lock size={18} className="ms-input-icon" />
                <input type="password" id="password" required value={formData.password} onChange={handleChange} className="ms-input" placeholder="Enter password" />
                <EyeOff size={18} style={{ position: 'absolute', right: '14px', color: 'var(--ms-text-muted)', cursor: 'pointer' }} />
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', fontSize: '13px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" style={{ accentColor: 'var(--ms-primary)' }} defaultChecked />
                <span style={{ color: 'var(--ms-text-muted)' }}>Remember me</span>
              </label>
              <a href="#" style={{ color: 'var(--ms-primary)', fontWeight: '500' }}>Forgot Password?</a>
            </div>
            
            <button type="submit" disabled={loading} className="ms-btn" style={{ marginBottom: '16px', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Logging In...' : 'Login'}
            </button>
            
            <div style={{ position: 'relative', textAlign: 'center', marginBottom: '16px' }}>
              <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'var(--ms-border)' }}></div>
              <span style={{ background: 'var(--ms-surface)', padding: '0 12px', color: 'var(--ms-text-muted)', fontSize: '12px', position: 'relative' }}>OR</span>
            </div>
            
            <div style={{ textAlign: 'center' }}>
              <Link to="/admin" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--ms-text-muted)', fontSize: '14px' }}>
                <Lock size={16} /> Secure Admin Access
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
