import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (username, email, password) => api.post('/auth/register', { username, email, password })
};

export const diaryService = {
  uploadVideo: (formData) => api.post('/diary/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getEntries: (params) => api.get('/diary/entries', { params }),
  getEntry: (id) => api.get(`/diary/entry/${id}`),
  deleteEntry: (id) => api.delete(`/diary/entry/${id}`)
};

export const habitService = {
  createHabit: (habitData) => api.post('/habits', habitData),
  getHabits: () => api.get('/habits'),
  logHabit: (id, logData) => api.post(`/habits/${id}/log`, logData),
  getStats: (params) => api.get('/habits/stats', { params })
};

export default api;