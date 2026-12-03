import { Loader2 } from 'lucide-react';

export default function Loader({ fullScreen = false, message = 'Loading...' }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        minHeight: fullScreen ? '100vh' : 240,
        padding: 32,
        color: '#475569',
      }}
    >
      <Loader2 size={32} className="spin" color="#4f46e5" />
      <p style={{ fontSize: '0.92rem', fontWeight: 500 }}>{message}</p>
    </div>
  );
}
