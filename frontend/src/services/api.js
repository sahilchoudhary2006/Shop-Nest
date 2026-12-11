import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'shopnest_token';
export const USER_STORAGE_KEY = 'shopnest_user';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('shopnest:unauthorized'));
    }

    error.normalizedMessage = getErrorMessage(error);
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'An unexpected error occurred. Please try again.') {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  return (
    error.response?.data?.message ||
    error.normalizedMessage ||
    (error.code === 'ECONNABORTED' ? 'Request timed out. Please try again.' : null) ||
    (error.message === 'Network Error'
      ? 'Unable to connect to the ShopNest server. Please ensure the backend is running.'
      : error.message) ||
    fallback
  );
}

export default api;
