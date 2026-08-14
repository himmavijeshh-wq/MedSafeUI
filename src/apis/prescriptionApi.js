import { createApiInstance } from './axiosInstance';

const api = createApiInstance('/prescriptions');

/**
 * Fetch all prescriptions (Admin)
 */
export const fetchPrescriptions = async (search = '') => {
  const response = await api.get('/', {
    params: search ? { search } : {}
  });
  return response.data;
};

/**
 * Fetch single prescription details
 */
export const fetchPrescriptionById = async (id) => {
  const response = await api.get(`/${id}`);
  return response.data;
};

/**
 * Create or upload a new prescription record (FormData or JSON)
 */
export const addPrescription = async (data) => {
  const isFormData = data instanceof FormData;
  const response = await api.post('/', data, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {}
  });
  return response.data;
};

/**
 * Update prescription status & extracted medicines (Admin)
 */
export const editPrescription = async (id, data) => {
  const response = await api.put(`/${id}`, data);
  return response.data;
};

/**
 * Delete prescription record (Admin)
 */
export const removePrescription = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

export default api;
