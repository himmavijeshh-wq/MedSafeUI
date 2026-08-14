import axios from 'axios';
import { getToken } from './auth';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/users',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Fetch all users from backend DB
 */
export const fetchUsers = async () => {
  const response = await api.get('/');
  return response.data;
};

/**
 * Create a new user account (Admin)
 */
export const addUser = async (userData) => {
  const response = await api.post('/', userData);
  return response.data;
};

/**
 * Update user profile/role/status
 */
export const editUser = async (id, userData) => {
  const response = await api.put(`/${id}`, userData);
  return response.data;
};

/**
 * Toggle user status (Active <-> Blocked)
 */
export const toggleUserStatus = async (id) => {
  const response = await api.patch(`/${id}/status`);
  return response.data;
};

/**
 * Delete a user from database
 */
export const removeUser = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

/**
 * Fetch current user profile
 */
export const fetchProfile = async () => {
  const response = await api.get('/profile');
  return response.data;
};

/**
 * Update user profile (Multipart Form Data for Avatar Image)
 */
export const updateProfileApi = async (formData) => {
  const response = await api.put('/profile', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export default api;
