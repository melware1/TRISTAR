import axios from 'axios';
import config from '../config';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    console.log(`Making ${config.method.toUpperCase()} request to ${config.url}`);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Token attached to request');
    } else {
      console.log('No token available for request');
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`Response received from ${response.config.url}:`, {
      status: response.status,
      statusText: response.statusText
    });
    return response;
  },
  (error) => {
    console.error('Response interceptor error:', {
      url: error.config?.url,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data
    });

    // Check if it's a network error
    if (!error.response) {
      console.log('Network error detected - no response from server');
      return Promise.reject(error);
    }

    // Handle 401 errors
    if (error.response.status === 401) {
      console.log('401 error detected for URL:', error.config.url);
      
      // Don't redirect for auth-related endpoints
      if (!error.config.url.includes('/auth/verify') && 
          !error.config.url.includes('/auth/login')) {
        console.log('Non-auth endpoint 401 error - clearing auth state and redirecting');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      } else {
        console.log('Auth endpoint 401 error - not redirecting');
      }
    }
    
    return Promise.reject(error);
  }
);

const createService = (endpoint) => {
  const service = {
    getAll: () => api.get(`/${endpoint}`),
    getById: (id) => api.get(`/${endpoint}/${id}`),
    create: (data) => api.post(`/${endpoint}`, data),
    update: (id, data) => api.put(`/${endpoint}/${id}`, data),
    delete: (id) => api.delete(`/${endpoint}/${id}`),
  };
  return service;
};

// Expense Service
export const expenseService = createService('expenses');

// Customer Service
export const customerService = createService('customers');

// Invoice Service
export const invoiceService = createService('invoices');

// Sale Service
export const saleService = createService('sales');

// Bank Service
export const bankService = {
  ...createService('bank'),
  getBalance: () => api.get('/bank/balance'),
  updateBalance: (amount, description) => api.post('/bank/balance', { amount, description }),
  getHistory: () => api.get('/bank/history')
};

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }
};

export const workshopService = createService('workshop');
export const officeInventoryService = createService('office-inventory');

export default api; 