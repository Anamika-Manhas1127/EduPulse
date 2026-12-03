import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authAPI, healthAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('edupulse_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('edupulse_token'));
  const [dbStatus, setDbStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  const persistAuth = useCallback((newToken, newUser, newDbStatus) => {
    localStorage.setItem('edupulse_token', newToken);
    localStorage.setItem('edupulse_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    if (newDbStatus) setDbStatus(newDbStatus);
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem('edupulse_token');
    localStorage.removeItem('edupulse_user');
    setToken(null);
    setUser(null);
  }, []);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await healthAPI.check();
      if (res.data?.dbStatus) {
        setDbStatus(res.data.dbStatus);
      }
    } catch {
      // Ignore silent health check failures when offline
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      await fetchHealth();
      const storedToken = localStorage.getItem('edupulse_token');
      if (!storedToken) {
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await authAPI.getMe();
        if (active && res.data?.user) {
          setUser(res.data.user);
          localStorage.setItem('edupulse_user', JSON.stringify(res.data.user));
          if (res.data?.dbStatus) {
            setDbStatus(res.data.dbStatus);
          }
        }
      } catch {
        if (active) clearAuth();
      } finally {
        if (active) setLoading(false);
      }
    }

    initializeAuth();

    const handleUnauthorized = () => {
      clearAuth();
    };
    window.addEventListener('edupulse:unauthorized', handleUnauthorized);

    return () => {
      active = false;
      window.removeEventListener('edupulse:unauthorized', handleUnauthorized);
    };
  }, [clearAuth, fetchHealth]);

  const login = async (credentials) => {
    const res = await authAPI.login(credentials);
    persistAuth(res.data.token, res.data.user, res.data.dbStatus);
    return res.data;
  };

  const register = async (payload) => {
    const res = await authAPI.register(payload);
    persistAuth(res.data.token, res.data.user, res.data.dbStatus);
    return res.data;
  };

  const updateProfile = async (payload) => {
    const res = await authAPI.updateProfile(payload);
    if (res.data?.user) {
      setUser(res.data.user);
      localStorage.setItem('edupulse_user', JSON.stringify(res.data.user));
    }
    if (res.data?.dbStatus) {
      setDbStatus(res.data.dbStatus);
    }
    return res.data;
  };

  const logout = () => {
    clearAuth();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        dbStatus,
        isAuthenticated: Boolean(token && user),
        isDemoMode: dbStatus?.mode === 'demo',
        login,
        register,
        logout,
        updateProfile,
        setDbStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
