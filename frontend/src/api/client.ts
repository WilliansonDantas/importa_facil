import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Injetar token JWT automaticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('importafacil_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Tratar 401 — redirecionar para login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('importafacil_token');
      localStorage.removeItem('importafacil_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
