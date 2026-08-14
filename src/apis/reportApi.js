import axios from 'axios';
import { getToken } from './auth';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/reports',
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
 * Fetch all generated system reports
 */
export const fetchReports = async (search = '') => {
  const response = await api.get('/', {
    params: search ? { search } : {}
  });
  return response.data;
};

/**
 * Get single report details by ID
 */
export const fetchReportById = async (id) => {
  const response = await api.get(`/${id}`);
  return response.data;
};

/**
 * Generate a new system activity audit report
 */
export const generateNewReport = async (reportData) => {
  const response = await api.post('/generate', reportData);
  return response.data;
};

/**
 * Delete a report by ID
 */
export const removeReport = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

/**
 * Fetch raw system activity logs
 */
export const fetchActivityLogs = async (moduleName = '') => {
  const response = await api.get('/activity-logs', {
    params: moduleName ? { moduleName } : {}
  });
  return response.data;
};

export default api;
