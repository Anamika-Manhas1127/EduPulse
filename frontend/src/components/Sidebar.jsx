import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Settings,
  LogOut,
  GraduationCap,
  X,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ isOpen, onClose, onRequestLogout }) {
  const { isDemoMode } = useAuth();

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/students', label: 'All Students', icon: Users, end: true },
    { to: '/students/add', label: 'Add Student', icon: UserPlus, end: true },
    { to: '/settings', label: 'Settings', icon: Settings, end: true },
  ];

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <div className="brand-lockup">
            <div className="brand-icon">
              <GraduationCap size={21} />
            </div>
            <div>
              <div className="brand-name">EduPulse</div>
              <div className="brand-sub">Academic Admin</div>
            </div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onClose}
            aria-label="Close navigation"
            style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'transparent', color: '#fff' }}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Management</div>
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div style={{ marginTop: 'auto', paddingTop: 18 }}>
            <div className="sidebar-section-label">Session</div>
            <button
              type="button"
              className="nav-item nav-item-logout"
              onClick={() => {
                onClose();
                onRequestLogout();
              }}
            >
              <LogOut size={19} />
              <span>Logout</span>
            </button>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className={`db-mode-pill ${isDemoMode ? 'demo' : 'mongo'}`}>
            <span className={`mode-dot ${isDemoMode ? 'demo' : 'mongo'}`} />
            <Database size={14} />
            <span>{isDemoMode ? 'Demo Mode (Local JSON)' : 'MongoDB Connected'}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
