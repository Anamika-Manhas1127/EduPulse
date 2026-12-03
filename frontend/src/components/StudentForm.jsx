import { useEffect, useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Building2,
  Hash,
  GraduationCap,
  Save,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import {
  DEPARTMENTS,
  YEARS_OF_STUDY,
  EMAIL_REGEX,
  PHONE_REGEX,
} from '../utils/constants';
import { DepartmentBadge, StudentAvatar, YearBadge } from './Badges';

const INITIAL_STATE = {
  name: '',
  email: '',
  phone: '',
  department: '',
  registerNumber: '',
  year: '',
};

export default function StudentForm({
  initialValues = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Student',
  submitting = false,
}) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialValues) {
      setFormData({
        name: initialValues.name || '',
        email: initialValues.email || '',
        phone: initialValues.phone || '',
        department: initialValues.department || '',
        registerNumber: initialValues.registerNumber || '',
        year: initialValues.year || '',
      });
    }
  }, [initialValues]);

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      nextErrors.name = 'Student name must be at least 2 characters';
    }
    if (!formData.email.trim() || !EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (!formData.phone.trim() || !PHONE_REGEX.test(formData.phone.trim())) {
      nextErrors.phone = 'Enter a valid 10 to 15 digit phone number';
    }
    if (!formData.department) {
      nextErrors.department = 'Please select a department';
    }
    if (!formData.registerNumber.trim() || formData.registerNumber.trim().length < 3) {
      nextErrors.registerNumber = 'Register number must be at least 3 characters';
    }
    if (!formData.year) {
      nextErrors.year = 'Please select a year of study';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (e) => {
    let value = e.target.value;
    if (field === 'registerNumber') {
      value = value.toUpperCase();
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      department: formData.department,
      registerNumber: formData.registerNumber.trim().toUpperCase(),
      year: formData.year,
    });
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(260px, 0.9fr)', gap: 22 }} className="student-form-layout">
      <style>{`
        @media (max-width: 1020px) {
          .student-form-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
      <form className="card" onSubmit={handleSubmit} noValidate>
        <div className="card-header">
          <div>
            <h2 className="card-title">Student Information</h2>
            <p className="card-subtitle">All fields marked with * are mandatory</p>
          </div>
        </div>

        <div className="card-body">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="student-name">
                Student Name <span className="req">*</span>
              </label>
              <div className="input-wrapper">
                <User size={17} className="input-icon" />
                <input
                  id="student-name"
                  type="text"
                  className={`form-input has-icon ${errors.name ? 'error' : ''}`}
                  placeholder="e.g. Aarav Kulkarni"
                  value={formData.name}
                  onChange={handleChange('name')}
                />
              </div>
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="student-reg">
                Register Number <span className="req">*</span>
              </label>
              <div className="input-wrapper">
                <Hash size={17} className="input-icon" />
                <input
                  id="student-reg"
                  type="text"
                  className={`form-input has-icon ${errors.registerNumber ? 'error' : ''}`}
                  placeholder="e.g. 1EP23CS045"
                  value={formData.registerNumber}
                  onChange={handleChange('registerNumber')}
                />
              </div>
              {errors.registerNumber && <span className="form-error">{errors.registerNumber}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="student-email">
                Email Address <span className="req">*</span>
              </label>
              <div className="input-wrapper">
                <Mail size={17} className="input-icon" />
                <input
                  id="student-email"
                  type="email"
                  className={`form-input has-icon ${errors.email ? 'error' : ''}`}
                  placeholder="e.g. aarav@edupulse.edu"
                  value={formData.email}
                  onChange={handleChange('email')}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="student-phone">
                Phone Number <span className="req">*</span>
              </label>
              <div className="input-wrapper">
                <Phone size={17} className="input-icon" />
                <input
                  id="student-phone"
                  type="tel"
                  className={`form-input has-icon ${errors.phone ? 'error' : ''}`}
                  placeholder="e.g. 9876543210"
                  value={formData.phone}
                  onChange={handleChange('phone')}
                />
              </div>
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="student-dept">
                Department <span className="req">*</span>
              </label>
              <div className="input-wrapper">
                <Building2 size={17} className="input-icon" />
                <select
                  id="student-dept"
                  className={`form-select ${errors.department ? 'error' : ''}`}
                  style={{ paddingLeft: 40 }}
                  value={formData.department}
                  onChange={handleChange('department')}
                >
                  <option value="">Select Engineering Department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
              {errors.department && <span className="form-error">{errors.department}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="student-year">
                Year of Study <span className="req">*</span>
              </label>
              <div className="input-wrapper">
                <GraduationCap size={17} className="input-icon" />
                <select
                  id="student-year"
                  className={`form-select ${errors.year ? 'error' : ''}`}
                  style={{ paddingLeft: 40 }}
                  value={formData.year}
                  onChange={handleChange('year')}
                >
                  <option value="">Select Academic Year</option>
                  {YEARS_OF_STUDY.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
              {errors.year && <span className="form-error">{errors.year}</span>}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
              marginTop: 28,
              paddingTop: 20,
              borderTop: '1px solid #f1f5f9',
            }}
          >
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
              <ArrowLeft size={16} />
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <Loader2 size={17} className="spin" /> : <Save size={17} />}
              {submitLabel}
            </button>
          </div>
        </div>
      </form>

      {/* Live Student Card Preview */}
      <div className="card" style={{ alignSelf: 'start' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Live ID Card Preview</h3>
            <p className="card-subtitle">Real-time record preview</p>
          </div>
        </div>
        <div className="card-body">
          <div
            style={{
              padding: 20,
              borderRadius: 14,
              background: 'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)',
              color: '#ffffff',
              marginBottom: 18,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <StudentAvatar
                name={formData.name || 'Student Name'}
                department={formData.department}
                size={52}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '1.04rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {formData.name || 'Student Full Name'}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#cbd5e1', fontFamily: 'monospace', marginTop: 2 }}>
                  {formData.registerNumber || 'REG-NUMBER'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {formData.department ? (
                <DepartmentBadge department={formData.department} compact />
              ) : (
                <span className="pill-badge" style={{ background: 'rgba(255,255,255,0.12)', color: '#e2e8f0' }}>
                  Department
                </span>
              )}
              {formData.year ? (
                <YearBadge year={formData.year} />
              ) : (
                <span className="pill-badge" style={{ background: 'rgba(255,255,255,0.12)', color: '#e2e8f0' }}>
                  Academic Year
                </span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.84rem', color: '#475569' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ color: '#94a3b8' }}>Email</span>
              <span style={{ fontWeight: 600, color: '#0f172a', wordBreak: 'break-all', textAlign: 'right' }}>
                {formData.email || '—'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ color: '#94a3b8' }}>Phone</span>
              <span style={{ fontWeight: 600, color: '#0f172a' }}>{formData.phone || '—'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ color: '#94a3b8' }}>Department</span>
              <span style={{ fontWeight: 600, color: '#0f172a', textAlign: 'right' }}>
                {formData.department || '—'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
