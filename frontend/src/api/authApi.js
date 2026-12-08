import apiClient from './client';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload).then((res) => res.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((res) => res.data),
  getMe: () => apiClient.get('/auth/me').then((res) => res.data),
  updateProfile: (payload) => apiClient.put('/auth/profile', payload).then((res) => res.data),
  updatePassword: (payload) => apiClient.put('/auth/password', payload).then((res) => res.data),
  deleteAccount: () => apiClient.delete('/auth/account').then((res) => res.data),
};
