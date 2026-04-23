import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me')
};

// Services API
export const servicesAPI = {
  getServices: () => api.get('/services'),
  getService: (id) => api.get(`/services/${id}`)
};

// Token API
export const tokenAPI = {
  generateToken: (data) => api.post('/token/generate', data),
  getMyTokens: () => api.get('/token/my'),
  getTokenPosition: (id) => api.get(`/token/position/${id}`),
  getTokenById: (id) => api.get(`/token/${id}`)
};

// Queue API
export const queueAPI = {
  getQueue: (serviceId) => api.get(`/queue/${serviceId}`)
};

// Admin API
export const adminAPI = {
  callNextToken: (serviceId) => api.post(`/admin/next/${serviceId}`),
  completeToken: (tokenId) => api.post(`/admin/complete/${tokenId}`),
  getAllQueues: () => api.get('/admin/queues/all')
};

export default api;
