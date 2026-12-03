import { useState } from 'react';
import {
  User,
  Mail,
  Building2,
  Lock,
  Save,
  Database,
  ShieldCheck,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SettingsPage() {
  const { user, dbStatus, isDemoMode, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [department, setDepartment] = useState(user?.department || 'Academic Administration');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || fullName.trim().length < 2) {
      showToast('Full name must be at least 2 characters.', 'error');
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({ fullName: fullName.trim(), department: department.trim() });
      showToast('Profile settings updated successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      showToast('Please enter both your current and new password.', 'error');
      return;
    }
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }

    setSavingPassword(true);
    try {
      await updateProfile({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      showToast('Password updated successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to change password', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings &amp; Profile</h1>
          <p className="page-subtitle">
            Manage your administrator profile, security credentials, and inspect database mode status.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 22 }}>
        {/* Profile Form */}
        <form className="card" onSubmit={handleSaveProfile}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Administrator Profile</h2>
              <p className="card-subtitle">Update your display name and department affiliation</p>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="settings-name">
                Full Name
              </label>
              <div className="input-wrapper">
                <User size={17} className="input-icon" />
                <input
                  id="settings-name"
                  type="text"
                  className="form-input has-icon"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="settings-email">
                Email Address
              </label>
              <div className="input-wrapper">
                <Mail size={17} className="input-icon" />
                <input
                  id="settings-email"
                  type="email"
                  className="form-input has-icon"
                  value={user?.email || ''}
                  disabled
                  style={{ background: '#f8fafc', color: '#64748b' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="settings-dept">
                Department / Office
              </label>
              <div className="input-wrapper">
                <Building2 size={17} className="input-icon" />
                <input
                  id="settings-dept"
                  type="text"
                  className="form-input has-icon"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                {savingProfile ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                Save Profile
              </button>
            </div>
          </div>
        </form>

        {/* Password Change Form */}
        <form className="card" onSubmit={handleChangePassword}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Security &amp; Password</h2>
              <p className="card-subtitle">Change your account password securely (bcrypt hashed)</p>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="curr-pass">
                Current Password
              </label>
              <div className="input-wrapper">
                <Lock size={17} className="input-icon" />
                <input
                  id="curr-pass"
                  type="password"
                  className="form-input has-icon"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="new-pass">
                New Password
              </label>
              <div className="input-wrapper">
                <Lock size={17} className="input-icon" />
                <input
                  id="new-pass"
                  type="password"
                  className="form-input has-icon"
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="conf-new-pass">
                Confirm New Password
              </label>
              <div className="input-wrapper">
                <Lock size={17} className="input-icon" />
                <input
                  id="conf-new-pass"
                  type="password"
                  className="form-input has-icon"
                  placeholder="Re-enter new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
              <button type="submit" className="btn btn-secondary" disabled={savingPassword}>
                {savingPassword ? <Loader2 size={16} className="spin" /> : <ShieldCheck size={16} />}
                Update Password
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Database & System Mode Card */}
      <div className="card" style={{ marginTop: 22 }}>
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Database size={19} color="#4f46e5" />
            <div>
              <h2 className="card-title">Database Connection &amp; Storage Mode</h2>
              <p className="card-subtitle">Live backend persistence diagnostic</p>
            </div>
          </div>
          <span
            className="pill-badge"
            style={{
              background: isDemoMode ? '#fffbeb' : '#ecfdf5',
              color: isDemoMode ? '#92400e' : '#047857',
              border: `1px solid ${isDemoMode ? '#fde68a' : '#a7f3d0'}`,
            }}
          >
            {isDemoMode ? 'Mode 2: Local Demo Mode' : 'Mode 1: MongoDB Connected'}
          </span>
        </div>

        <div className="card-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.9rem', color: '#334155' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={17} color={isDemoMode ? '#d97706' : '#059669'} />
              <span>{dbStatus?.reason || 'Storage engine initialized.'}</span>
            </div>
            <p style={{ color: '#64748b', fontSize: '0.84rem', lineHeight: 1.6 }}>
              {isDemoMode
                ? 'In Local Demo Mode, all registered accounts and student records are saved persistently to backend/data/db.json and survive server restarts. To switch to MongoDB Atlas, set MONGODB_URI in backend/.env and restart the backend server.'
                : 'Your application is connected directly to MongoDB via Mongoose. All queries, uniqueness constraints, and statistics run against MongoDB.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
