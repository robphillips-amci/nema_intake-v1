// Generated: composables/useApiClient.ts
import axios from 'axios';
import { useAuth } from './useAuth.js';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token and tenant
apiClient.interceptors.request.use((config) => {
  const { token, user } = useAuth();

  if (token.value) {
    config.headers.Authorization = `Bearer ${token.value}`;
  }

  return config;
});

// Response interceptor - handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      // Could redirect to login
      console.error('Unauthorized - token may be expired');
    }

    return Promise.reject(error);
  }
);

export { apiClient };
