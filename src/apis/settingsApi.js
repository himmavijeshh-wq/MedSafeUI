import axios from 'axios';
import { getToken } from './auth';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/settings',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach auth token
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Fetch Global Settings
 */
export const fetchSettings = async () => {
  const response = await api.get('/');
  return response.data;
};

/**
 * Update Global Settings (Admin)
 */
export const updateSettings = async (data) => {
  const response = await api.post('/', data);
  return response.data;
};

export default api;
