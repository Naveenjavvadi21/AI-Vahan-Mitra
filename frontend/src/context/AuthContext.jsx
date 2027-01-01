import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('vahana_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return null; }
    }
    // Default demo persona: Government Authority
    return {
      username: 'government',
      name: 'Er. Priya Sharma',
      role: 'Government Authority',
      department: 'PWD Central Road Division',
      email: 'priya.sharma@pwd.gov.in'
    };
  });

  const [token, setToken] = useState(() => localStorage.getItem('vahana_token') || 'demo-token');

  useEffect(() => {
    if (user) {
      localStorage.setItem('vahana_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('vahana_user');
    }
  }, [user]);

  const login = async (username, role, password) => {
    const res = await api.login(username, role, password);
    if (res && res.user) {
      setUser(res.user);
      setToken(res.token);
      localStorage.setItem('vahana_token', res.token);
      return res.user;
    }
    return null;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('vahana_user');
    localStorage.removeItem('vahana_token');
  };

  const switchRole = (newRole) => {
    let sampleUser;
    if (newRole === 'Admin') {
      sampleUser = {
        username: 'admin',
        name: 'J Naveen Kumar',
        role: 'Admin',
        department: 'Smart City Mission Command Center',
        email: 'admin@vahanamitra.gov.in'
      };
    } else if (newRole === 'Government Authority') {
      sampleUser = {
        username: 'government',
        name: 'Er. Priya Sharma',
        role: 'Government Authority',
        department: 'PWD Central Road Division',
        email: 'priya.sharma@pwd.gov.in'
      };
    } else {
      sampleUser = {
        username: 'citizen',
        name: 'Rahul Verma',
        role: 'Citizen',
        department: 'Citizen Grievance Cell',
        email: 'rahul.verma@example.com'
      };
    }
    setUser(sampleUser);
    localStorage.setItem('vahana_user', JSON.stringify(sampleUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, switchRole, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
