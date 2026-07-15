/**
 * Auth Service — calls PHP C3 endpoints: POST /auth/login, POST /auth/logout, GET /auth/check
 */
import { api } from './api.service.js';
import { Auth } from '../js/auth.js';
import { storage } from '../utils/helpers.js';

export const AuthService = {
  async login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    if (res?.data?.user) {
      Auth.setSession({ user: res.data.user, role: res.data.user.role });
      if (res.data.csrf_token) {
        try { sessionStorage.setItem('_csrf_token', res.data.csrf_token); } catch {}
      }
    }
    return res;
  },

  async logout() {
    try { await api.post('/auth/logout'); } catch {}
    Auth.clearSession();
    try { sessionStorage.removeItem('_csrf_token'); } catch {}
    window.location.hash = '/login';
  },

  async check() { return api.get('/auth/check'); },
};
