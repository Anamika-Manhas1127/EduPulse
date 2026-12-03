import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  BarChart3,
  Users,
  Loader2,
  Sparkles,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EMAIL_REGEX } from '../utils/constants';

export default function LoginPage() {
  const { login, isDemoMode } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (!password) {
      nextErrors.password = 'Password is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      showToast('Welcome back! Signed in successfully.', 'success');
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to sign in. Please try again.';
      showToast(msg, 'error');
      setErrors({ form: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('admin@edupulse.edu');
    setPassword('Admin@123');
    setErrors({});
  };

  return (
    <div className="auth-page">
      <div className="auth-showcase">
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="brand-icon" style={{ width: 44, height: 44 }}>
            <GraduationCap size={24} />
          </div>
          <div>
            <div style={{ fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: '1.3rem' }}>
              EduPulse
            </div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Academic Administration Suite</div>
          </div>
        </div>

        <div className="auth-showcase-content">
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, lineHeight: 1.18, marginBottom: 14 }}>
            Manage every student record with clarity and speed.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1rem', lineHeight: 1.6 }}>
            A complete full-stack institutional portal built for engineering departments, real-time analytics,
            and effortless student lifecycle administration.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <BarChart3 size={22} color="#818cf8" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Live Academic Analytics</div>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                  Automatic department &amp; academic year breakdowns powered by live database aggregation.
                </div>
              </div>
            </div>
            <div className="auth-feature-item">
              <Users size={22} color="#a78bfa" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Instant Search &amp; Profiles</div>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                  Filter across 6 engineering branches, validate unique register numbers, and inspect profiles.
                </div>
              </div>
            </div>
            <div className="auth-feature-item">
              <ShieldCheck size={22} color="#34d399" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>JWT Security &amp; Dual Storage</div>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                  Protected API routes with bcrypt password hashing and automatic Local Demo Mode fallback.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 2, fontSize: '0.8rem', color: '#94a3b8' }}>
          EduPulse Student Management Platform &bull; MERN Stack
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card animate-fade-in">
          <div style={{ marginBottom: 24 }}>
            {isDemoMode && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 10px',
                  borderRadius: 999,
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  color: '#92400e',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  marginBottom: 14,
                }}
              >
                <Database size={13} />
                Local Demo Mode Active
              </div>
            )}
            <h2 style={{ fontSize: '1.55rem', fontWeight: 800, color: '#0f172a' }}>
              Sign in to EduPulse
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#64748b', marginTop: 4 }}>
              Enter your administrator credentials to access the dashboard.
            </p>
          </div>

          {errors.form && (
            <div
              style={{
                padding: '11px 14px',
                borderRadius: 10,
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: '0.84rem',
                fontWeight: 500,
                marginBottom: 18,
              }}
            >
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <div className="input-wrapper">
                <Mail size={17} className="input-icon" />
                <input
                  id="login-email"
                  type="email"
                  className={`form-input has-icon ${errors.email ? 'error' : ''}`}
                  placeholder="admin@edupulse.edu"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: undefined, form: undefined }));
                  }}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div className="input-wrapper">
                <Lock size={17} className="input-icon" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input has-icon has-right-btn ${errors.password ? 'error' : ''}`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, password: undefined, form: undefined }));
                  }}
                />
                <button
                  type="button"
                  className="input-right-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', height: 46, marginTop: 4 }}
              disabled={submitting}
            >
              {submitting ? <Loader2 size={18} className="spin" /> : null}
              {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div
            style={{
              marginTop: 20,
              padding: 14,
              borderRadius: 12,
              background: '#f8fafc',
              border: '1px dashed #cbd5e1',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ fontSize: '0.78rem', color: '#475569' }}>
                <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>
                  Demo Admin Account
                </div>
                <div>Email: admin@edupulse.edu</div>
                <div>Pass: Admin@123</div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={fillDemoCredentials}
              >
                <Sparkles size={14} color="#4f46e5" />
                Auto-fill
              </button>
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: 22, fontSize: '0.88rem', color: '#64748b' }}>
            Need an administrator account?{' '}
            <Link to="/register" style={{ color: '#4f46e5', fontWeight: 700 }}>
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
