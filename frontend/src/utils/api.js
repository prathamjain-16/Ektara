import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  sendOTP: (phone) => api.post('/auth/send-otp', { phone }),
  verifyOTP: (phone, otp) => api.post('/auth/verify-otp', { phone, otp }),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

export const loans = {
  applyStarter: (data) => api.post('/loans/starter', data),
  getMyLoans: () => api.get('/loans/my-loans'),
  getLoan: (id) => api.get(`/loans/${id}`),
};

export const coaching = {
  getModules: () => api.get('/coaching/modules'),
  completeModule: (data) => api.post('/coaching/complete', data),
  getMyProgress: () => api.get('/coaching/my-progress'),
};

export const repayments = {
  pay: (data) => api.post('/repayments/pay', data),
  getHistory: () => api.get('/repayments/history'),
};

export const contingency = {
  request: (data) => api.post('/contingency/request', data),
  getMyRequests: () => api.get('/contingency/my-requests'),
};

export const agent = {
  getTasks: () => api.get('/agent/tasks'),
  verify: (loanId) => api.post(`/agent/verify/${loanId}`),
};

export const admin = {
  getDashboard: () => api.get('/admin/dashboard'),
};

export const dashboard = {
  get: () => api.get('/dashboard'),
};

export default api;
