import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import ConfirmModal from '../components/ConfirmModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const { isDemoMode, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    showToast('You have been logged out successfully.', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onRequestLogout={() => setLogoutModalOpen(true)}
      />

      <div className="main-wrapper">
        <Topbar
          onMenuClick={() => setSidebarOpen(true)}
          onRequestLogout={() => setLogoutModalOpen(true)}
        />

        {isDemoMode && (
          <div className="demo-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Info size={16} style={{ flexShrink: 0 }} />
              <span>
                <strong>Local Demo Mode Active:</strong> MongoDB is not configured, so all accounts and
                student records are persisted safely in local JSON storage.
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/settings')}
              style={{
                border: '1px solid #f59e0b',
                background: '#ffffff',
                color: '#92400e',
                padding: '4px 10px',
                borderRadius: 7,
                fontSize: '0.76rem',
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              View Storage Info
            </button>
          </div>
        )}

        <main className="page-content animate-fade-in">
          <Outlet />
        </main>
      </div>

      <ConfirmModal
        isOpen={logoutModalOpen}
        title="Confirm Logout"
        message="Are you sure you want to end your current session and sign out of EduPulse?"
        confirmLabel="Logout"
        variant="primary"
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutModalOpen(false)}
      />
    </div>
  );
}
