import axios from 'axios';
import { getToken } from './auth';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/medicines',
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
 * Fetch all medicines (optional search query)
 */
export const fetchMedicines = async (search = '') => {
  const response = await api.get('/', {
    params: search ? { search } : {}
  });
  return response.data;
};

/**
 * Get medicine details by ID
 */
export const fetchMedicineById = async (id) => {
  const response = await api.get(`/${id}`);
  return response.data;
};

/**
 * Add a new medicine (Admin)
 */
export const addMedicine = async (medicineData) => {
  const response = await api.post('/', medicineData);
  return response.data;
};

/**
 * Update existing medicine (Admin)
 */
export const editMedicine = async (id, medicineData) => {
  const response = await api.put(`/${id}`, medicineData);
  return response.data;
};

/**
 * Delete medicine from DB (Admin)
 */
export const removeMedicine = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

export default api;
