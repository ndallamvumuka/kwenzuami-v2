import axios from 'axios';

// In production (Vercel), VITE_API_URL points to the Railway backend.
// In dev and Railway all-in-one, /api is proxied or same-origin.
const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message =
      err.response?.data?.error ||
      (err.code === 'ECONNABORTED' ? 'Timeout — net instável. Tenta de novo.' : 'Erro de ligação.');
    return Promise.reject(new Error(message));
  }
);

export const authAPI = {
  login: (phone_number) => api.post('/auth/login', { phone_number }),
  newSession: (user_id) => api.post('/auth/session', { user_id }),
};

export const chatAPI = {
  send: (session_id, message) => api.post('/chat', { session_id, message }),
  history: (session_id) => api.get(`/chat/${session_id}/history`),
  dna: (session_id) => api.get(`/chat/${session_id}/dna`),
};
