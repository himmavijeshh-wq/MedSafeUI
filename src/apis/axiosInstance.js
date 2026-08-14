import axios from 'axios';
import { getToken } from './auth';

/**
 * Backend API base URL — auto-selected by Vite based on the current mode:
 *   Development  (npm run dev)   → .env.development → http://localhost:5000/api
 *   Production   (npm run build) → .env.production  → https://medsafeserver.onrender.com/api
 *
 * To change either URL, edit the corresponding .env.development / .env.production file.
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

/**
 * Factory: creates an axios instance scoped to a specific API resource path.
 *
 * @param {string} resourcePath - e.g. '/users', '/medicines'
 * @param {boolean} withAuth - attach Bearer token interceptor (default: true)
 * @returns {import('axios').AxiosInstance}
 *
 * @example
 * const api = createApiInstance('/medicines');
 */
export const createApiInstance = (resourcePath, withAuth = true) => {
  const instance = axios.create({
    baseURL: `${API_BASE_URL}${resourcePath}`,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (withAuth) {
    instance.interceptors.request.use((config) => {
      const token = getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  return instance;
};
