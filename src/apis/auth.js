import axios from 'axios';
import { API_BASE_URL } from './axiosInstance';

// Auth instance (no auth interceptor — used before login)
const api = axios.create({
  baseURL: `${API_BASE_URL}/auth`,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Standard user signup
 * @param {Object} userData - { name, email, password }
 */
export const signupUser = async (userData) => {
  const response = await api.post('/signup', userData);
  return response.data;
};

/**
 * Standard user login
 * @param {Object} credentials - { email, password }
 */
export const loginUser = async (credentials) => {
  const response = await api.post('/login', credentials);
  return response.data;
};

/**
 * Admin login
 * @param {Object} credentials - { email, password }
 */
export const loginAdmin = async (credentials) => {
  const response = await api.post('/admin-login', credentials);
  return response.data;
};

// Optional helper to get token
export const getToken = () => localStorage.getItem('token');
export const setToken = (token) => localStorage.setItem('token', token);
export const removeToken = () => localStorage.removeItem('token');

export const getUserType = () => localStorage.getItem('userType');
export const setUserType = (type) => localStorage.setItem('userType', type);
export const removeUserType = () => localStorage.removeItem('userType');

export const getUserEmail = () => localStorage.getItem('userEmail') || 'user@example.com';
export const setUserEmail = (email) => localStorage.setItem('userEmail', email);
export const removeUserEmail = () => localStorage.removeItem('userEmail');

export const getUserName = () => localStorage.getItem('userName') || 'User';
export const setUserName = (name) => localStorage.setItem('userName', name);
export const removeUserName = () => localStorage.removeItem('userName');

export const getUserImage = () => localStorage.getItem('userImage') || '';
export const setUserImage = (img) => localStorage.setItem('userImage', img || '');
export const removeUserImage = () => localStorage.removeItem('userImage');

export const logout = () => {
  removeToken();
  removeUserType();
  removeUserEmail();
  removeUserName();
  removeUserImage();
};

export default api;
