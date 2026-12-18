import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export function resolveAssetUrl(assetPath) {
  if (!assetPath) return '';
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://')) {
    return assetPath;
  }
  return `${SERVER_BASE_URL}${assetPath.startsWith('/') ? '' : '/'}${assetPath}`;
}

/**
 * Reusable Axios instance for all AgriTech API requests.
 * Reads the backend base URL from VITE_API_URL in client/vite-project/.env.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Attach stored JWT automatically and let browser set multipart boundary for FormData.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('agritech_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

/**
 * Checks whether the Express backend and MongoDB database are reachable.
 */
export async function checkBackendHealth() {
  const response = await api.get('/health');
  return response.data;
}

export default api;
