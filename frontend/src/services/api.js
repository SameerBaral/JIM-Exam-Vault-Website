import axios from 'axios';

// Use VITE_API_URL if set, fallback to localhost in dev or relative /api in production
const baseURL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

const API = axios.create({
  baseURL,
});

// Add token to headers if present
API.interceptors.request.use((config) => {
  const user = localStorage.getItem('user');
  if (user) {
    const token = JSON.parse(user).token;
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
