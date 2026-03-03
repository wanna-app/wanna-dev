import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
    try {
      const token = await AsyncStorage.getItem('wanna_token');
      const storedUser = await AsyncStorage.getItem('wanna_user');
      if (token && storedUser) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.log('Session restore error:', err);
    } finally {
      setLoading(false);
    }
  };

  const persistSession = async (token, userData) => {
    await AsyncStorage.setItem('wanna_token', token);
    await AsyncStorage.setItem('wanna_user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    await persistSession(data.token, data.user);
    return data.user;
  };

  const register = async (userData) => {
    const { data } = await api.post('/auth/register', userData);
    await persistSession(data.token, data.user);
    return data.user;
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['wanna_token', 'wanna_user']);
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const updateUser = async (updated) => {
    setUser(updated);
    await AsyncStorage.setItem('wanna_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
