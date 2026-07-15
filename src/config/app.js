/**
 * HMS Application Configuration
 * Central config used across all services and utilities.
 * Update API_BASE_URL to point to the PHP backend in C3.
 */

export const APP_CONFIG = {
  name: 'HMS Portal',
  fullName: 'Hospital Management System',
  version: '1.0.0',
  // In C3 this will be the PHP backend URL e.g. 'http://localhost/hms/backend/public'
  API_BASE_URL: '/api',
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes in ms
  TOAST_DURATION: 4000,
  ITEMS_PER_PAGE: 20,
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10 MB
  ALLOWED_MIME_TYPES: ['application/pdf', 'image/jpeg', 'image/png'],
  ALLOWED_EXTENSIONS: ['.pdf', '.jpg', '.jpeg', '.png'],
};

export const ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  NURSE: 'nurse',
  RECEPTIONIST: 'receptionist',
  PHARMACIST: 'pharmacist',
  RECORDS_OFFICER: 'records_officer',
};

export const DOC_CATEGORIES = [
  'Lab Report',
  'X-Ray',
  'CT Scan',
  'MRI',
  'Prescription',
  'Referral',
  'Certificate',
  'Discharge Summary',
  'Other',
];

export const APPOINTMENT_TYPES = ['Consultation', 'Follow-up', 'Emergency', 'Procedure'];
export const APPOINTMENT_STATUSES = ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'];
export const BILLING_STATUSES = ['pending', 'partial', 'paid', 'cancelled'];
export const PAYMENT_METHODS = ['Cash', 'Card', 'Transfer', 'HMO', 'Waiver'];

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export const GENOTYPES = ['AA', 'AS', 'SS', 'AC', 'SC'];
export const GENDERS = ['Male', 'Female', 'Other'];
