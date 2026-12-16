import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('driveease_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('driveease_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('driveease_user', JSON.stringify(res.data));
      })
      .catch(() => {
        localStorage.removeItem('driveease_token');
        localStorage.removeItem('driveease_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('driveease_token', data.token);
    localStorage.setItem('driveease_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('driveease_token', data.token);
    localStorage.setItem('driveease_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('driveease_token');
    localStorage.removeItem('driveease_user');
    setUser(null);
  };

  const getHomePath = (role = user?.role) => {
    if (role === 'ADMIN') return '/dashboard';
    if (role === 'INSTRUCTOR') return '/instructor-portal';
    if (role === 'LEARNER') return '/learner-portal';
    return '/';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, getHomePath }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
