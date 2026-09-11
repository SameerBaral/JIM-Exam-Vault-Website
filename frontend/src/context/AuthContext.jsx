import { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const { data } = await API.post('/auth/login', { username, password });
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const register = async (name, email, username, password) => {
    const { data } = await API.post('/auth/register', {
      name,
      email,
      username,
      password,
    });
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const toggleBookmark = async (paperId) => {
    if (!user) return null;
    try {
      const { data } = await API.post(`/auth/bookmark/${paperId}`);
      const updatedUser = { ...user, savedPapers: data.savedPapers };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      return data.savedPapers;
    } catch (err) {
      console.error('Failed to toggle bookmark', err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, toggleBookmark, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};
