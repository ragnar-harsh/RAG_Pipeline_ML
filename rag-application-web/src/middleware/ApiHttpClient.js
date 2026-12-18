// src/middleware/ApiHttpClient.js
import axios from 'axios';
import { toast } from '../components/toast/ToastProvider';
import { normalizeError, isSilentError } from './ErrorHandler';

const ApiHttpClient = axios.create({
  baseURL: import.meta.env.REACT_APP_API_URL || 'http://ragnar:8000',
  timeout: 30000, // fail fast instead of hanging
});

// ---- Request interceptor ----
ApiHttpClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;

    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    } else if (!config.headers['Content-Type']) {
      config.headers['Content-Type'] = 'application/json';
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---- Response interceptor ----
ApiHttpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Let canceled requests bubble up silently
    if (isSilentError(error)) return Promise.reject(error);

    // Normalize → attaches userMessage / userTitle / status
    const { title, message, status } = normalizeError(error);

    // Allow individual requests to opt out of the global toast
    // usage: ApiHttpClient.get(url, { __silent: true })  (custom flag)
    const silent = error?.config?.__silent === true;

    if (!silent) {
      toast.error(title, message);
    }

    // Global 401 handling
    if (status === 401) {
      // localStorage.removeItem('token');
      // window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default ApiHttpClient;