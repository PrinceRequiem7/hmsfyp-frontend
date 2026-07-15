/**
 * Document Service — Medical Document Upload & Archive
 * Maps to C1 API endpoints: /patients/:id/documents, /documents/serve/:id
 */
import { api } from './api.service.js';

export const DocumentService = {
  /** GET /patients/:patientId/documents?category=&search= */
  list(patientId, params = {}) {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/patients/${patientId}/documents${qs ? '?' + qs : ''}`);
  },

  /** GET /patients/:patientId/documents/:docId */
  get(patientId, docId) { return api.get(`/patients/${patientId}/documents/${docId}`); },

  /**
   * POST /patients/:patientId/documents  (multipart/form-data)
   * formData fields: file, category, title, notes, appointment_id (optional)
   */
  upload(patientId, formData) { return api.upload(`/patients/${patientId}/documents`, formData); },

  /** PUT /patients/:patientId/documents/:docId */
  update(patientId, docId, data) { return api.put(`/patients/${patientId}/documents/${docId}`, data); },

  /** DELETE /patients/:patientId/documents/:docId  (soft delete) */
  delete(patientId, docId) { return api.delete(`/patients/${patientId}/documents/${docId}`); },

  /** POST /documents/recover/:docId  (admin only) */
  recover(docId) { return api.post(`/documents/recover/${docId}`); },

  /**
   * Build the URL for previewing or downloading a document.
   * The PHP controller at this URL validates RBAC before streaming the file.
   * action: 'preview' | 'download'
   */
  serveUrl(docId, action = 'preview') {
    return `${import.meta.env.VITE_API_BASE || '/api'}/documents/serve/${docId}?action=${action}`;
  },
};
