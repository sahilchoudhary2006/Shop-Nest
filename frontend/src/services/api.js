import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'shopnest_token';
export const USER_STORAGE_KEY = 'shopnest_user';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 65000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const TRANSIENT_STATUS_CODES = new Set([502, 503, 504]);
const MAX_GET_RETRIES = 2;

function isTransientGetError(error) {
  const method = error.config?.method?.toLowerCase();
  if (method !== 'get') return false;
  if (!error.response) return true;
  return TRANSIENT_STATUS_CODES.has(error.response.status);
}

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
  async (error) => {
    const config = error.config;
    if (config && isTransientGetError(error)) {
      config._retryCount = config._retryCount || 0;
      if (config._retryCount < MAX_GET_RETRIES) {
        config._retryCount += 1;
        await new Promise((resolve) => setTimeout(resolve, 1500 * config._retryCount));
        return api(config);
      }
    }

    const status = error.response?.status;
    const requestUrl = config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/google');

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
