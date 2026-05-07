import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Add CSRF token to all mutating requests
api.interceptors.request.use(async (config) => {
  if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase() || '')) {
    try {
      const { data } = await axios.get(`${API_URL}/api/auth/csrf/`, {
        withCredentials: true,
      });
      config.headers['X-CSRFToken'] = data.csrfToken;
    } catch {
      // Ignore CSRF fetch errors
    }
  }
  return config;
});

export default api;
