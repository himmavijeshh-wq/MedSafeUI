import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartPulse, Mail, Lock, EyeOff } from 'lucide-react';
import { loginUser, setToken, setUserType } from '../../apis/auth';

export default function UserLogin() {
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
      const data = await loginUser(formData);
      setToken(data.data.token);
      setUserType(data.data.user.type);
      if (data.data.user.email) localStorage.setItem('userEmail', data.data.user.email);
      if (data.data.user.name) localStorage.setItem('userName', data.data.user.name);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ms-login-layout">
      {/* Left side: Illustration area */}
      <div className="ms-login-left">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <HeartPulse color="var(--ms-primary)" size={24} />
            <span style={{ fontSize: '20px', fontWeight: '700', color: 'var(--ms-primary)' }}>MedSafe AI</span>
          </div>
          <p style={{ color: 'var(--ms-text-muted)', fontSize: '12px', maxWidth: '300px' }}>
            AI Powered Medicine Interaction Checker<br />
            <span style={{ color: 'var(--ms-primary)', fontWeight: '600' }}>For Kidney & Heart Health</span>
          </p>
        </div>
        
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'var(--ms-text-dark)', marginBottom: '2px', letterSpacing: '-0.5px' }}>Your Health,</h1>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'var(--ms-primary)', marginBottom: '8px', letterSpacing: '-0.5px' }}>Our Priority</h1>
          <p style={{ color: 'var(--ms-text-muted)', fontSize: '14px', maxWidth: '320px', lineHeight: '1.5' }}>
            Check medicine interactions, get diet & nutrition advice and take better care of your kidney & heart health.
          </p>
        </div>

        <div style={{ width: '100%', maxWidth: '300px', display: 'flex', justifyContent: 'center' }}>
           <img src="/doctorImage.png" alt="Medical Illustration" style={{ width: '100%', height: 'auto', objectFit: 'contain' }} />
        </div>
      </div>

      {/* Right side: Login Form */}
      <div className="ms-login-right">
        <div className="ms-login-card">
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>Welcome Back!</h2>
            <p style={{ color: 'var(--ms-text-muted)', fontSize: '14px' }}>Login to continue to your account</p>
          </div>
          
          <form onSubmit={handleSubmit}>
            {error && <div style={{ color: 'red', fontSize: '13px', textAlign: 'center', marginBottom: '16px' }}>{error}</div>}
            <div className="ms-input-group">
              <label htmlFor="email">Email</label>
              <div className="ms-input-wrapper">
                <Mail size={18} className="ms-input-icon" />
                <input type="email" id="email" required value={formData.email} onChange={handleChange} className="ms-input" placeholder="Enter your email" />
              </div>
            </div>
            
            <div className="ms-input-group">
              <label htmlFor="password">Password</label>
              <div className="ms-input-wrapper">
                <Lock size={18} className="ms-input-icon" />
                <input type="password" id="password" required value={formData.password} onChange={handleChange} className="ms-input" placeholder="Enter your password" />
                <EyeOff size={18} style={{ position: 'absolute', right: '14px', color: 'var(--ms-text-muted)', cursor: 'pointer' }} />
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', fontSize: '13px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" style={{ accentColor: 'var(--ms-primary)' }} defaultChecked />
                <span style={{ color: 'var(--ms-text-muted)' }}>Remember me</span>
              </label>
              <a href="#" style={{ color: 'var(--ms-primary)', fontWeight: '500' }}>Forgot Password?</a>
            </div>
            
            <button type="submit" disabled={loading} className="ms-btn" style={{ marginBottom: '24px', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Logging In...' : 'Login'}
            </button>

            
            <div style={{ textAlign: 'center' }}>
              <span style={{ color: 'var(--ms-text-muted)', fontSize: '14px' }}>
                Don't have an account? <Link to="/signup" style={{ color: 'var(--ms-primary)', fontWeight: '500' }}>Sign up</Link>
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
