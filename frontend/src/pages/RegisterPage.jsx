import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EMAIL_REGEX } from '../utils/constants';

export default function RegisterPage() {
  const { register, isDemoMode } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters';
    }
    if (!formData.email.trim() || !EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (!formData.password || formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });
      showToast('Account created! Welcome to EduPulse.', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      showToast(msg, 'error');
      setErrors({ form: msg });
    } finally {
      setSubmitting(false);
    }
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
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, lineHeight: 1.18, marginBottom: 14 }}>
            Set up your academic admin workspace in seconds.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1rem', lineHeight: 1.6 }}>
            Register your administrator account to manage student enrollments, department statistics, and
            academic records securely.
          </p>

          <div className="auth-feature-list">
            {[
              'Duplicate email protection & bcrypt password encryption',
              'JWT-secured dashboard & student management routes',
              'Preloaded with 12 realistic engineering student records',
            ].map((item) => (
              <div key={item} className="auth-feature-item" style={{ alignItems: 'center' }}>
                <CheckCircle2 size={20} color="#34d399" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 2, fontSize: '0.8rem', color: '#94a3b8' }}>
          EduPulse Student Management Platform &bull; MERN Stack
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card animate-fade-in">
          <div style={{ marginBottom: 22 }}>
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
                  marginBottom: 12,
                }}
              >
                <Database size={13} />
                Local Demo Mode Active
              </div>
            )}
            <h2 style={{ fontSize: '1.55rem', fontWeight: 800, color: '#0f172a' }}>
              Create Admin Account
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#64748b', marginTop: 4 }}>
              Register to access the EduPulse student portal.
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
                marginBottom: 16,
              }}
            >
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">
                Full Name
              </label>
              <div className="input-wrapper">
                <User size={17} className="input-icon" />
                <input
                  id="reg-name"
                  type="text"
                  className={`form-input has-icon ${errors.fullName ? 'error' : ''}`}
                  placeholder="e.g. Riya Manhas"
                  value={formData.fullName}
                  onChange={handleChange('fullName')}
                />
              </div>
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">
                Email Address
              </label>
              <div className="input-wrapper">
                <Mail size={17} className="input-icon" />
                <input
                  id="reg-email"
                  type="email"
                  className={`form-input has-icon ${errors.email ? 'error' : ''}`}
                  placeholder="you@college.edu"
                  value={formData.email}
                  onChange={handleChange('email')}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">
                Password
              </label>
              <div className="input-wrapper">
                <Lock size={17} className="input-icon" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input has-icon has-right-btn ${errors.password ? 'error' : ''}`}
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange('password')}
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

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">
                Confirm Password
              </label>
              <div className="input-wrapper">
                <Lock size={17} className="input-icon" />
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input has-icon ${errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange('confirmPassword')}
                />
              </div>
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', height: 46, marginTop: 6 }}
              disabled={submitting}
            >
              {submitting ? <Loader2 size={18} className="spin" /> : null}
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.88rem', color: '#64748b' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#4f46e5', fontWeight: 700 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
