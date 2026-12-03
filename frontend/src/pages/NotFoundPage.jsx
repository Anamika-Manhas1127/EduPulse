import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'var(--bg-page)',
      }}
    >
      <div
        className="card animate-fade-in"
        style={{ maxWidth: 460, width: '100%', padding: 40, textAlign: 'center' }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 20,
            background: 'linear-gradient(135deg, #eef2ff, #f3e8ff)',
            color: '#4f46e5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 18px',
          }}
        >
          <Compass size={34} />
        </div>
        <div style={{ fontSize: '3rem', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>404</div>
        <h1 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 10 }}>
          Page Not Found
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', marginTop: 8, marginBottom: 24 }}>
          The page you are looking for does not exist or may have been moved.
        </p>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
        >
          <ArrowLeft size={16} />
          {isAuthenticated ? 'Back to Dashboard' : 'Go to Login'}
        </button>
      </div>
    </div>
  );
}
