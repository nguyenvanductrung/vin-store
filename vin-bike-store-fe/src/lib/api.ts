import axios from 'axios';

const defaultApiUrl = 'http://localhost:3001/api';

export function getApiUrl() {
  if (typeof window === 'undefined' && process.env.API_INTERNAL_URL) {
    return process.env.API_INTERNAL_URL.replace(/\/$/, '');
  }
  return (process.env.NEXT_PUBLIC_API_URL || defaultApiUrl).replace(/\/$/, '');
}

export function getAdminToken() {
  return typeof window === 'undefined' ? null : localStorage.getItem('admin_token');
}

export function getCustomerToken() {
  return typeof window === 'undefined' ? null : localStorage.getItem('customer_token');
}

export function apiFetch(path: string, init: RequestInit = {}) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return fetch(`${getApiUrl()}${normalizedPath}`, init);
}

export async function adminFetch(path: string, init: RequestInit = {}) {
  const token = getAdminToken();
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await apiFetch(path, { ...init, headers });
  if (response.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('admin_token');
    if (window.location.pathname !== '/admin/login') window.location.replace('/admin/login');
  }
  return response;
}

export async function customerFetch(path: string, init: RequestInit = {}) {
  const token = getCustomerToken();
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return apiFetch(path, { ...init, headers });
}

const api = axios.create({
  baseURL: getApiUrl(),
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  // We'll add auth token here if available in local storage or cookie
  if (typeof window !== 'undefined') {
    const token = getAdminToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default api;
