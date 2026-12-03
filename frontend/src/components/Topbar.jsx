import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Calendar,
  GraduationCap,
  Settings,
  LogOut,
  X,
  Database,
  UserCheck,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { studentsAPI } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { DEPARTMENT_SHORT, formatDate, getInitials } from '../utils/constants';

export default function Topbar({ onMenuClick, onRequestLogout }) {
  const { user, isDemoMode } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 250);
  const [searchResults, setSearchResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);

  const [notifOpen, setNotifOpen] = useState(false);
  const [hasUnreadNotif, setHasUnreadNotif] = useState(true);
  const [recentNotifications, setRecentNotifications] = useState([]);

  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let active = true;
    async function runQuickSearch() {
      if (!debouncedQuery.trim()) {
        setSearchResults([]);
        return;
      }
      try {
        const res = await studentsAPI.getAll({ search: debouncedQuery.trim(), limit: 5 });
        if (active) {
          setSearchResults(res.data?.students || []);
          setSearchOpen(true);
        }
      } catch {
        if (active) setSearchResults([]);
      }
    }
    runQuickSearch();
    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  const handleToggleNotifications = async () => {
    const next = !notifOpen;
    setNotifOpen(next);
    setProfileOpen(false);
    if (next) {
      setHasUnreadNotif(false);
      try {
        const res = await studentsAPI.getAll({ limit: 4, sortBy: 'createdAt', order: 'desc' });
        setRecentNotifications(res.data?.students || []);
      } catch {
        setRecentNotifications([]);
      }
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    navigate(`/students?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div
          onClick={() => navigate('/dashboard')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            cursor: 'pointer',
            flexShrink: 0,
            paddingRight: 10,
            borderRight: '1px solid #e2e8f0',
          }}
          title="Go to Dashboard"
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <GraduationCap size={17} />
          </div>
          <span
            className="font-display"
            style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0f172a' }}
          >
            EduPulse
          </span>
        </div>

        <form className="topbar-search-wrapper" onSubmit={handleSearchSubmit} ref={searchRef}>
          <Search size={16} className="topbar-search-icon" />
          <input
            type="text"
            className="topbar-search-input"
            placeholder="Search students by name, reg no, email, dept..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (searchResults.length > 0) setSearchOpen(true);
            }}
            aria-label="Search students"
          />
          {searchQuery && (
            <button
              type="button"
              className="topbar-search-clear"
              onClick={() => {
                setSearchQuery('');
                setSearchResults([]);
                setSearchOpen(false);
              }}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}

          {searchOpen && searchQuery.trim() && (
            <div className="search-dropdown">
              {searchResults.length === 0 ? (
                <div style={{ padding: '14px 16px', fontSize: '0.84rem', color: '#64748b' }}>
                  No students matched &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <>
                  {searchResults.map((student) => (
                    <button
                      key={student._id}
                      type="button"
                      className="search-dropdown-item"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        navigate(`/students/${student._id}`);
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.86rem', color: '#0f172a' }}>
                          {student.name}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                          {student.registerNumber} &bull; {DEPARTMENT_SHORT[student.department] || student.department}
                        </div>
                      </div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4f46e5' }}>
                        View
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: 'none',
                      background: '#f8fafc',
                      color: '#4f46e5',
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textAlign: 'center',
                    }}
                  >
                    See all results for &ldquo;{searchQuery}&rdquo;
                  </button>
                </>
              )}
            </div>
          )}
        </form>
      </div>

      <div className="topbar-right">
        {isDemoMode && (
          <span className="demo-topbar-badge" title="Running with persistent local JSON storage">
            <Database size={13} />
            Demo Mode
          </span>
        )}

        <div className="date-chip" title="Current Date">
          <Calendar size={14} color="#4f46e5" />
          <span>{todayFormatted}</span>
        </div>

        {/* Notifications */}
        <div className="dropdown-wrapper" ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={handleToggleNotifications}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {hasUnreadNotif && <span className="notif-badge" />}
          </button>

          {notifOpen && (
            <div className="dropdown-panel">
              <div className="dropdown-header">
                <span>Activity &amp; Status</span>
                <span style={{ fontSize: '0.74rem', color: '#4f46e5', fontWeight: 600 }}>
                  {isDemoMode ? 'Local Demo' : 'MongoDB'}
                </span>
              </div>
              <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                <div
                  style={{
                    padding: '11px 16px',
                    background: isDemoMode ? '#fffbeb' : '#ecfdf5',
                    borderBottom: '1px solid #f1f5f9',
                    fontSize: '0.78rem',
                    color: isDemoMode ? '#92400e' : '#065f46',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Database size={15} />
                  <span>
                    {isDemoMode
                      ? 'Demo Mode active: records persist locally in backend/data/db.json.'
                      : 'Connected to MongoDB Atlas database.'}
                  </span>
                </div>

                {recentNotifications.map((student) => (
                  <button
                    key={student._id}
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate(`/students/${student._id}`);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      padding: '11px 16px',
                      border: 'none',
                      borderBottom: '1px solid #f1f5f9',
                      background: '#fff',
                      textAlign: 'left',
                    }}
                  >
                    <UserCheck size={16} color="#4f46e5" style={{ marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>
                        {student.name}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                        {student.registerNumber} &bull; {formatDate(student.createdAt)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="dropdown-wrapper" ref={profileRef}>
          <button
            type="button"
            className="profile-trigger"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-label="User profile menu"
          >
            <div className="profile-avatar">{getInitials(user?.fullName || 'Admin')}</div>
            <div className="profile-meta">
              <div className="profile-meta-name">{user?.fullName || 'Administrator'}</div>
              <div className="profile-meta-role">{user?.role || 'Administrator'}</div>
            </div>
            <ChevronDown size={15} color="#64748b" />
          </button>

          {profileOpen && (
            <div className="dropdown-panel" style={{ width: 240 }}>
              <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f172a' }}>
                  {user?.fullName}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#64748b', wordBreak: 'break-all' }}>
                  {user?.email}
                </div>
              </div>
              <div style={{ padding: 6 }}>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings');
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'transparent',
                    color: '#334155',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                  }}
                >
                  <Settings size={16} />
                  Account Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onRequestLogout();
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'transparent',
                    color: '#dc2626',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                  }}
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
