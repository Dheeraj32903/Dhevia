import axios from 'axios';

// Base API URL for Dhevia backend service
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:2005';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 15000
});

// Request Interceptor: Attach Bearer JWT token strictly (never use X-User-Role for authorization)
apiClient.interceptors.request.use(
  (config) => {
    try {
      let token = sessionStorage.getItem('dhevia_token') || localStorage.getItem('dhevia_token');
      if (!token) {
        const storedUser = sessionStorage.getItem('dhevia_user') || localStorage.getItem('dhevia_user');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          token = user?.token || user?.accessToken;
        }
      }
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
    } catch {
      // Ignore JSON parse errors in interceptor
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Standardize API error messages and handle session expiry
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let errorMessage = 'An unexpected error occurred. Please try again.';
    if (error.response) {
      const { status, data } = error.response;

      if (typeof data === 'string' && data.trim().length > 0) {
        errorMessage = data;
      } else if (data && data.message) {
        errorMessage = data.message;
      } else if (status === 401) {
        errorMessage = 'Invalid username or password, or session has expired.';
      } else if (status === 403) {
        errorMessage = 'Access denied. You do not have permission to access this resource.';
      } else if (status === 404) {
        errorMessage = 'Resource not found.';
      } else if (status === 500) {
        errorMessage = data?.error || 'Internal server error occurred.';
      }

      // Handle 401 Unauthorized by clearing stale storage and directing to login if protected
      if (status === 401 && typeof window !== 'undefined') {
        const isAuthEndpoint = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/google');
        if (!isAuthEndpoint) {
          sessionStorage.removeItem('dhevia_token');
          sessionStorage.removeItem('dhevia_user');
          sessionStorage.removeItem('eventhub_user');
          localStorage.removeItem('dhevia_token');
          localStorage.removeItem('dhevia_user');
          localStorage.removeItem('eventhub_user');
          if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login?expired=true';
          }
        }
      }
    } else if (error.request) {
      errorMessage = 'Unable to connect to the server. Please check your network connection and try again.';
    }
    return Promise.reject(new Error(errorMessage));
  }
);

export default apiClient;
