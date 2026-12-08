import apiClient from './client';

export const resumesApi = {
  list: () => apiClient.get('/resumes').then((res) => res.data),
  getById: (id) => apiClient.get(`/resumes/${id}`).then((res) => res.data),
  analyze: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return apiClient
      .post('/resumes/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data);
  },
  match: (payload) => apiClient.post('/resumes/match', payload).then((res) => res.data),
  remove: (id) => apiClient.delete(`/resumes/${id}`).then((res) => res.data),
};
