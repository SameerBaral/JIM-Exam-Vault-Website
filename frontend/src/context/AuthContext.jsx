import { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        // Sync fresh profile & valid savedPapers from server on mount
        if (parsedUser.token) {
          API.get('/auth/me')
            .then(({ data }) => {
              const updatedUser = { ...parsedUser, ...data };
              localStorage.setItem('user', JSON.stringify(updatedUser));
              setUser(updatedUser);
            })
            .catch((err) => {
              console.error('Error fetching current user:', err);
              if (err.response && (err.response.status === 401 || err.response.status === 403)) {
                logout();
              }
            });
        }
      } catch (e) {
        console.error('Error parsing stored user:', e);
        localStorage.removeItem('user');
      }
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

  const googleLogin = async (credential) => {
    const { data } = await API.post('/auth/google', { token: credential });
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const setSavedPapers = (savedPapers) => {
    setUser((prevUser) => {
      if (!prevUser) return prevUser;
      const updatedUser = { ...prevUser, savedPapers };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return updatedUser;
    });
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
      value={{ user, login, register, googleLogin, logout, toggleBookmark, setSavedPapers, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};
