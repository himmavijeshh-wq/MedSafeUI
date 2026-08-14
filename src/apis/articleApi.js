import { createApiInstance } from './axiosInstance';

const api = createApiInstance('/articles');

/**
 * Fetch all articles (optional search query)
 */
export const fetchArticles = async (search = '') => {
  const response = await api.get('/', {
    params: search ? { search } : {}
  });
  return response.data;
};

/**
 * Fetch single article details by ID
 */
export const fetchArticleById = async (id) => {
  const response = await api.get(`/${id}`);
  return response.data;
};

/**
 * Add a new article (Admin)
 */
export const addArticle = async (data) => {
  const response = await api.post('/', data);
  return response.data;
};

/**
 * Update existing article (Admin)
 */
export const editArticle = async (id, data) => {
  const response = await api.put(`/${id}`, data);
  return response.data;
};

/**
 * Delete article from DB (Admin)
 */
export const removeArticle = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

export default api;
