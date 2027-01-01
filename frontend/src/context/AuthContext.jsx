import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('vahana_user');
    const savedToken = localStorage.getItem('vahana_token');
    if (savedUser && savedToken && savedToken !== 'demo-token') {
      try {
        return JSON.parse(savedUser);
      } catch {
        return null;
      }
    }
    localStorage.removeItem('vahana_user');
    localStorage.removeItem('vahana_token');
    return null;
  });

  const [token, setToken] = useState(() => {
    const savedToken = localStorage.getItem('vahana_token');
    return savedToken && savedToken !== 'demo-token' ? savedToken : null;
  });

  useEffect(() => {
    if (user && token) {
      localStorage.setItem('vahana_user', JSON.stringify(user));
      localStorage.setItem('vahana_token', token);
    } else {
      localStorage.removeItem('vahana_user');
      localStorage.removeItem('vahana_token');
    }
  }, [user, token]);

  const login = async (username, role, password) => {
    const res = await api.login(username, role, password);
    if (res && res.user && res.token) {
      setUser(res.user);
      setToken(res.token);
      localStorage.setItem('vahana_user', JSON.stringify(res.user));
      localStorage.setItem('vahana_token', res.token);
      return res.user;
    }
    return null;
  };

  const setAuthSession = (authUser, authToken) => {
    setUser(authUser);
    setToken(authToken);
    if (authUser && authToken) {
      localStorage.setItem('vahana_user', JSON.stringify(authUser));
      localStorage.setItem('vahana_token', authToken);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('vahana_user');
    localStorage.removeItem('vahana_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, setAuthSession, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
