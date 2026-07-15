/**
 * Patient Service — maps to C1 API endpoints: /patients
 */
import { api } from './api.service.js';

export const PatientService = {
  /** GET /patients?search=&page=&per_page= */
  list(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/patients${qs ? '?' + qs : ''}`);
  },

  /** GET /patients/:id */
  get(id) { return api.get(`/patients/${id}`); },

  /** POST /patients */
  create(data) { return api.post('/patients', data); },

  /** PUT /patients/:id */
  update(id, data) { return api.put(`/patients/${id}`, data); },

  /** DELETE /patients/:id */
  delete(id) { return api.delete(`/patients/${id}`); },
};
