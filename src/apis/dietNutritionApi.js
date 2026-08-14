import axios from 'axios';
import { getToken } from './auth';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/diet-nutrition',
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
 * Fetch all Diet & Nutrition guidelines (optional search and category filter)
 */
export const fetchDietNutrition = async (search = '', category = '') => {
  const params = {};
  if (search) params.search = search;
  if (category) params.category = category;

  const response = await api.get('/', { params });
  return response.data;
};

/**
 * Get single guideline by ID
 */
export const fetchDietNutritionById = async (id) => {
  const response = await api.get(`/${id}`);
  return response.data;
};

/**
 * Add a new diet guideline (Admin)
 */
export const addDietNutrition = async (data) => {
  const response = await api.post('/', data);
  return response.data;
};

/**
 * Update existing guideline (Admin)
 */
export const editDietNutrition = async (id, data) => {
  const response = await api.put(`/${id}`, data);
  return response.data;
};

/**
 * Delete guideline from DB (Admin)
 */
export const removeDietNutrition = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

export default api;
