/**
 * Authentication context managing user session state, JWT persistence, login, register, and logout.
 */
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('clf_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('clf_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('clf_token')));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    api
      .get('/auth/me')
      .then((res) => {
        if (!cancelled) {
          setUser(res.data.user);
          localStorage.setItem('clf_user', JSON.stringify(res.data.user));
        }
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem('clf_token');
          localStorage.removeItem('clf_user');
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  function persistSession(nextToken, nextUser) {
    localStorage.setItem('clf_token', nextToken);
    localStorage.setItem('clf_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    persistSession(res.data.token, res.data.user);
    return res.data.user;
  }

  async function register(name, email, password, role = 'student') {
    const res = await api.post('/auth/register', { name, email, password, role });
    persistSession(res.data.token, res.data.user);
    return res.data.user;
  }

  function logout() {
    localStorage.removeItem('clf_token');
    localStorage.removeItem('clf_user');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
