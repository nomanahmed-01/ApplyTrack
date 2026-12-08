import apiClient from './client';

export const applicationsApi = {
  list: (params = {}) => apiClient.get('/applications', { params }).then((res) => res.data),
  getStats: () => apiClient.get('/applications/stats').then((res) => res.data),
  getById: (id) => apiClient.get(`/applications/${id}`).then((res) => res.data),
  create: (payload) => apiClient.post('/applications', payload).then((res) => res.data),
  update: (id, payload) => apiClient.put(`/applications/${id}`, payload).then((res) => res.data),
  updateStatus: (id, status) =>
    apiClient.patch(`/applications/${id}/status`, { status }).then((res) => res.data),
  remove: (id) => apiClient.delete(`/applications/${id}`).then((res) => res.data),
};
