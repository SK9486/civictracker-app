import React, { createContext, useContext, useState } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('civictrack_token') || null);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('civictrack_user') || 'null'));

  const login = async (email, password) => {
    const res = await api.login(email, password);
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('civictrack_token', res.token);
    localStorage.setItem('civictrack_user', JSON.stringify(res.user));
    return res.user;
  };

  const register = async (username, email, password) => {
    return await api.register(username, email, password);
  };

  const updateUser = (patch) => {
    setUser((prev) => {
      const next = { ...(prev || {}), ...patch };
      localStorage.setItem('civictrack_user', JSON.stringify(next));
      return next;
    });
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('civictrack_token');
    localStorage.removeItem('civictrack_user');
  };

  return (
    <AuthContext.Provider
      value={{ token, user, login, register, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
