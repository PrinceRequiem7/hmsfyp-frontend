/**
 * HMS API Service — connects to the PHP C3 backend.
 * All requests use credentials: 'include' to send the session cookie.
 */
import { APP_CONFIG } from '../config/app.js';
import { Toast } from '../components/toast.js';

class ApiService {
  constructor() {
    this.base = import.meta.env.VITE_API_URL || APP_CONFIG.API_BASE_URL || '/api';
  }

  getCsrf() { try { return sessionStorage.getItem('_csrf_token') || ''; } catch { return ''; } }
  storeCsrf(token) { try { sessionStorage.setItem('_csrf_token', token); } catch {} }

  headers(extra = {}) {
    return { 'Content-Type': 'application/json', 'X-CSRF-Token': this.getCsrf(), 'Accept': 'application/json', ...extra };
  }

  async request(method, endpoint, body = null, isFormData = false) {
    const url = `${this.base}${endpoint}`;
    const opts = {
      method, credentials: 'include',
      headers: isFormData ? { 'X-CSRF-Token': this.getCsrf(), 'Accept': 'application/json' } : this.headers(),
    };
    if (body) opts.body = isFormData ? body : JSON.stringify(body);

    try {
      const res = await fetch(url, opts);
      if (res.status === 401) { sessionStorage.removeItem('_csrf_token'); window.location.hash = '/session-expired'; return null; }
      if (res.status === 204) return { success: true };
      const json = await res.json();
      if (!res.ok) throw { status: res.status, message: json.message || 'Request failed', errors: json.errors || {} };
      if (json.data?.csrf_token) this.storeCsrf(json.data.csrf_token);
      return json;
    } catch (err) {
      if (err.status) throw err;
      Toast.error('Network error — check connection or server status.');
      throw err;
    }
  }

  get(endpoint)              { return this.request('GET', endpoint); }
  post(endpoint, body)       { return this.request('POST', endpoint, body); }
  put(endpoint, body)        { return this.request('PUT', endpoint, body); }
  delete(endpoint)           { return this.request('DELETE', endpoint); }
  upload(endpoint, formData) { return this.request('POST', endpoint, formData, true); }
}

export const api = new ApiService();
