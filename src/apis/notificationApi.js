import axios from 'axios';
import { getToken } from './auth';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/notifications',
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
 * Fetch notifications (User or Admin)
 */
export const fetchNotifications = async (userEmail = '') => {
  const response = await api.get('/', {
    params: userEmail ? { userEmail } : {}
  });
  return response.data;
};

/**
 * Send notification (Admin)
 */
export const sendNotification = async (data) => {
  const response = await api.post('/', data);
  return response.data;
};

/**
 * Reply to notification (User or Admin)
 */
export const replyToNotificationApi = async (id, data) => {
  const response = await api.post(`/${id}/reply`, data);
  return response.data;
};

/**
 * Mark notification as read
 */
export const markNotificationRead = async (id) => {
  const response = await api.put(`/${id}/read`);
  return response.data;
};

/**
 * Toggle thread status (open / closed)
 */
export const toggleNotificationStatusApi = async (id) => {
  const response = await api.put(`/${id}/status`);
  return response.data;
};

/**
 * Delete notification (Admin)
 */
export const removeNotification = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

export default api;
