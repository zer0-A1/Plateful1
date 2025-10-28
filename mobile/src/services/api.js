import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Base URL - update this with your backend URL
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api' 
  : 'https://api.platefulapp.com/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    } catch (error) {
      return Promise.reject(error);
    }
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear storage and redirect to login
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      // Navigation will be handled by the app
    }
    return Promise.reject(error);
  }
);

// API methods
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updatePassword: (data) => api.put('/auth/password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
};

export const childAPI = {
  getAll: () => api.get('/children'),
  getById: (id) => api.get(`/children/${id}`),
  create: (data) => api.post('/children', data),
  update: (id, data) => api.put(`/children/${id}`, data),
  delete: (id) => api.delete(`/children/${id}`),
};

export const mealAPI = {
  log: (data) => api.post('/meals', data),
  getByChild: (childId, params) => api.get(`/meals/child/${childId}`, { params }),
  getById: (id) => api.get(`/meals/${id}`),
  update: (id, data) => api.put(`/meals/${id}`, data),
  delete: (id) => api.delete(`/meals/${id}`),
  getStats: (childId, days) => api.get(`/meals/child/${childId}/stats`, { params: { days } }),
};

export const foodAPI = {
  getAll: (params) => api.get('/foods', { params }),
  getById: (id) => api.get(`/foods/${id}`),
};

export const videoAPI = {
  getAll: (params) => api.get('/videos', { params }),
  getById: (id) => api.get(`/videos/${id}`),
  getTriggered: (mealId) => api.get(`/videos/triggered/${mealId}`),
  recordWatch: (data) => api.post('/videos/watched', data),
  getHistory: (childId, params) => api.get(`/videos/history/${childId}`, { params }),
  getStats: (childId, days) => api.get(`/videos/stats/${childId}`, { params: { days } }),
  updateProgress: (watchHistoryId, data) => api.put(`/videos/watched/${watchHistoryId}`, data),
};

export const quizAPI = {
  getByVideo: (videoId) => api.get(`/quizzes/video/${videoId}`),
  submit: (data) => api.post('/quizzes/submit', data),
  getResults: (childId, params) => api.get(`/quizzes/results/${childId}`, { params }),
  getResultById: (id) => api.get(`/quizzes/result/${id}`),
  getStats: (childId, days) => api.get(`/quizzes/stats/${childId}`, { params: { days } }),
};

export const reportAPI = {
  getChildReport: (childId, params) => api.get(`/reports/child/${childId}`, { params }),
  getConsumption: (childId, params) => api.get(`/reports/consumption/${childId}`, { params }),
  getLearning: (childId, params) => api.get(`/reports/learning/${childId}`, { params }),
};

export const recommendationAPI = {
  get: (childId) => api.get(`/recommendations/${childId}`),
  generate: (data) => api.post('/recommendations/generate', data),
  getStatus: (jobId) => api.get(`/recommendations/status/${jobId}`),
};

export default api;
