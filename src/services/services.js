/**
 * Remaining API services — all placeholder API calls matching C1 endpoints.
 */
import { api } from './api.service.js';

/* ── Appointment Service ── */
export const AppointmentService = {
  list: (p = {}) => api.get(`/appointments?${new URLSearchParams(p)}`),
  get: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  delete: (id) => api.delete(`/appointments/${id}`),
};

/* ── Doctor Service ── */
export const DoctorService = {
  list: (p = {}) => api.get(`/doctors?${new URLSearchParams(p)}`),
  get: (id) => api.get(`/doctors/${id}`),
  create: (data) => api.post('/doctors', data),
  update: (id, data) => api.put(`/doctors/${id}`, data),
  delete: (id) => api.delete(`/doctors/${id}`),
};

/* ── Staff Service ── */
export const StaffService = {
  list: (p = {}) => api.get(`/staff?${new URLSearchParams(p)}`),
  get: (id) => api.get(`/staff/${id}`),
  create: (data) => api.post('/staff', data),
  update: (id, data) => api.put(`/staff/${id}`, data),
  delete: (id) => api.delete(`/staff/${id}`),
};

/* ── Department Service ── */
export const DepartmentService = {
  list: () => api.get('/departments'),
  get: (id) => api.get(`/departments/${id}`),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`),
};

/* ── EMR Service ── */
export const EmrService = {
  list: (patientId, p = {}) => api.get(`/patients/${patientId}/emr?${new URLSearchParams(p)}`),
  get: (patientId, id) => api.get(`/patients/${patientId}/emr/${id}`),
  create: (patientId, data) => api.post(`/patients/${patientId}/emr`, data),
  update: (patientId, id, data) => api.put(`/patients/${patientId}/emr/${id}`, data),
};

/* ── Billing Service ── */
export const BillingService = {
  list: (p = {}) => api.get(`/billing?${new URLSearchParams(p)}`),
  get: (id) => api.get(`/billing/${id}`),
  create: (data) => api.post('/billing', data),
  update: (id, data) => api.put(`/billing/${id}`, data),
};

/* ── Payment Service ── */
export const PaymentService = {
  list: (p = {}) => api.get(`/payments?${new URLSearchParams(p)}`),
  get: (id) => api.get(`/payments/${id}`),
  create: (data) => api.post('/payments', data),
};

/* ── Report Service ── */
export const ReportService = {
  patients: (p = {}) => api.get(`/reports/patients?${new URLSearchParams(p)}`),
  appointments: (p = {}) => api.get(`/reports/appointments?${new URLSearchParams(p)}`),
  revenue: (p = {}) => api.get(`/reports/revenue?${new URLSearchParams(p)}`),
  documents: (p = {}) => api.get(`/reports/documents?${new URLSearchParams(p)}`),
};

/* ── Audit Log Service ── */
export const AuditService = {
  list: (p = {}) => api.get(`/audit-logs?${new URLSearchParams(p)}`),
};

/* ── Notification Service ── */
export const NotificationService = {
  listUnread: () => api.get('/notifications/unread'),
  list: (p = {}) => api.get(`/notifications?${new URLSearchParams(p)}`),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/read-all'),
};

/* ── Profile Service ── */
export const ProfileService = {
  get: () => api.get('/profile'),
  update: (data) => api.put('/profile', data),
  updateAvatar: (formData) => api.upload('/profile/avatar', formData),
  updatePassword: (data) => api.put('/profile/password', data),
};

/* ── Settings Service ── */
export const SettingsService = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
};
