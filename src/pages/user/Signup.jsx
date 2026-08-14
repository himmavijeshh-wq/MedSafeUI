import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartPulse, Mail, Lock, EyeOff, User } from 'lucide-react';
import { signupUser, setToken, setUserType } from '../../apis/auth';

export default function UserSignup() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    try {
      setLoading(true);
      const data = await signupUser({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      setToken(data.data.token);
      setUserType(data.data.user.type);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sign up');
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

      {/* Right side: Signup Form */}
      <div className="ms-login-right">
        <div className="ms-login-card">
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>Create Your Account</h2>
            <p style={{ color: 'var(--ms-text-muted)', fontSize: '14px' }}>Sign up to get started</p>
          </div>

          <form onSubmit={handleSubmit}>
            {error && <div style={{ color: 'red', fontSize: '13px', textAlign: 'center', marginBottom: '16px' }}>{error}</div>}
            <div className="ms-input-group">
              <label htmlFor="name">Full Name</label>
              <div className="ms-input-wrapper">
                <User size={18} className="ms-input-icon" />
                <input type="text" id="name" required value={formData.name} onChange={handleChange} className="ms-input" placeholder="Enter your full name" />
              </div>
            </div>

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
                <input type="password" id="password" required value={formData.password} onChange={handleChange} className="ms-input" placeholder="Create a password" />
                <EyeOff size={18} style={{ position: 'absolute', right: '14px', color: 'var(--ms-text-muted)', cursor: 'pointer' }} />
              </div>
            </div>

            <div className="ms-input-group" style={{ marginBottom: '24px' }}>
              <label htmlFor="confirm-password">Confirm Password</label>
              <div className="ms-input-wrapper">
                <Lock size={18} className="ms-input-icon" />
                <input type="password" id="confirmPassword" required value={formData.confirmPassword} onChange={handleChange} className="ms-input" placeholder="Confirm your password" />
                <EyeOff size={18} style={{ position: 'absolute', right: '14px', color: 'var(--ms-text-muted)', cursor: 'pointer' }} />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px', fontSize: '13px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" style={{ accentColor: 'var(--ms-primary)' }} required />
                <span style={{ color: 'var(--ms-text-muted)' }}>
                  I agree to the <a href="#" style={{ color: 'var(--ms-primary)' }}>Terms of Use</a> and <a href="#" style={{ color: 'var(--ms-primary)' }}>Privacy Policy</a>
                </span>
              </label>
            </div>

            <button type="submit" disabled={loading} className="ms-btn" style={{ marginBottom: '24px', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Signing Up...' : 'Sign Up'}
            </button>

            <div style={{ textAlign: 'center' }}>
              <span style={{ color: 'var(--ms-text-muted)', fontSize: '14px' }}>
                Already have an account? <Link to="/login" style={{ color: 'var(--ms-primary)', fontWeight: '500' }}>Login</Link>
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
