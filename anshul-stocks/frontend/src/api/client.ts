import axios from 'axios';
const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const API_URL = rawUrl.endsWith('/api') ? rawUrl : `${rawUrl.replace(/\/$/, '')}/api`;

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Auth session (stored in localStorage after a real /auth/login or
// /auth/register call). The token is attached to every API request so
// JWT-guarded routes (e.g. POST /debug/ipo-sync in production) work for
// logged-in users. Chat, IPO list and market data stay public and work
// without a login.
export interface StoredAuthUser {
  id: number;
  email: string;
  fullName: string;
}

const TOKEN_KEY = 'anshul_auth_token';
const USER_KEY = 'anshul_auth_user';

export function getStoredAuth(): { token: string | null; user: StoredAuthUser | null } {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    return {
      token,
      user: rawUser ? (JSON.parse(rawUser) as StoredAuthUser) : null,
    };
  } catch {
    return { token: null, user: null };
  }
}

export function storeAuth(token: string, user: StoredAuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('anshul-auth-changed'));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event('anshul-auth-changed'));
}

apiClient.interceptors.request.use((config) => {
  const { token } = getStoredAuth();
  if (token) {
    config.headers = config.headers || {};
    (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  return config;
});
