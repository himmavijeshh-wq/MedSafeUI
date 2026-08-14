import { createApiInstance } from './axiosInstance';

const api = createApiInstance('/settings');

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
