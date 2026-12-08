import apiClient from './client';

export const remindersApi = {
  list: (params = {}) => apiClient.get('/reminders', { params }).then((res) => res.data),
  create: (payload) => apiClient.post('/reminders', payload).then((res) => res.data),
  update: (id, payload) => apiClient.put(`/reminders/${id}`, payload).then((res) => res.data),
  remove: (id) => apiClient.delete(`/reminders/${id}`).then((res) => res.data),
};
