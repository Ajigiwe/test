import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('shopdemo_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('shopdemo_token') || null);

  const save = (token, user) => {
    localStorage.setItem('shopdemo_token', token);
    localStorage.setItem('shopdemo_user', JSON.stringify(user));
    setToken(token);
    setUser(user);
  };

  const login = async (email, password) => {
    const { token, user } = await api.login({ email, password });
    save(token, user);
  };

  const register = async (name, email, password) => {
    const { token, user } = await api.register({ name, email, password });
    save(token, user);
  };

  const logout = () => {
    localStorage.removeItem('shopdemo_token');
    localStorage.removeItem('shopdemo_user');
    setToken(null);
    setUser(null);
  };

  const value = { user, token, login, register, logout, isAuth: !!token };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
