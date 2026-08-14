import axios from 'axios';
import { getToken } from './auth';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/interactions',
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
 * Fetch all interactions (optional search query)
 */
export const fetchInteractions = async (search = '') => {
  const response = await api.get('/', {
    params: search ? { search } : {}
  });
  return response.data;
};

/**
 * Get interaction details by ID
 */
export const fetchInteractionById = async (id) => {
  const response = await api.get(`/${id}`);
  return response.data;
};

/**
 * Add a new drug interaction (Admin)
 */
export const addInteraction = async (interactionData) => {
  const response = await api.post('/', interactionData);
  return response.data;
};

/**
 * Update existing drug interaction (Admin)
 */
export const editInteraction = async (id, interactionData) => {
  const response = await api.put(`/${id}`, interactionData);
  return response.data;
};

/**
 * Delete interaction from DB (Admin)
 */
export const removeInteraction = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

/**
 * Check interactions for a list of medicines
 */
export const checkInteractions = async (medicinesList, userEmail = '', userName = '') => {
  const response = await api.post('/check', { medicines: medicinesList, userEmail, userName });
  return response.data;
};

export default api;
