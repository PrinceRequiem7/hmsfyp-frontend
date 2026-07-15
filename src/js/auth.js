/**
 * Auth state manager.
 * Manages the current user session on the frontend.
 * The actual login/logout logic calls the PHP backend via auth.service.js.
 */

import { storage } from '../utils/helpers.js';
import { ROLES } from '../config/app.js';

const SESSION_KEY = 'hms_session';

export const Auth = {
  /** Return current session or null */
  session() { return storage.get(SESSION_KEY); },

  /** Check if logged in */
  isLoggedIn() { return !!Auth.session(); },

  /** Return current role */
  role() { return Auth.session()?.role || null; },

  /** Return current user object */
  user() { return Auth.session()?.user || null; },

  /** Save session from login response */
  setSession(data) { storage.set(SESSION_KEY, data); },

  /** Clear session on logout */
  clearSession() { storage.remove(SESSION_KEY); },

  /** Check if current user has a given role */
  hasRole(...roles) { return roles.includes(Auth.role()); },

  /** Require login — redirect to login if not authenticated */
  requireAuth() {
    if (!Auth.isLoggedIn()) {
      window.location.hash = '/login';
      return false;
    }
    return true;
  },

  /** Require specific role(s) — redirect to dashboard if role mismatch */
  requireRole(...roles) {
    if (!Auth.isLoggedIn()) { window.location.hash = '/login'; return false; }
    if (!Auth.hasRole(...roles)) { window.location.hash = '/dashboard'; return false; }
    return true;
  },

  /** Initialize demo session for UI preview (replaced by real API call in C3) */
  initDemoSession(role = 'admin') {
    const demoUsers = {
      admin:           { id: 1, name: 'Admin User', email: 'admin@hms.ng', role: 'admin', avatar: null },
      doctor:          { id: 2, name: 'Dr. Oluwaseun Adeleke', email: 'dr.adeleke@hms.ng', role: 'doctor', avatar: null },
      nurse:           { id: 3, name: 'Chioma Obi', email: 'c.obi@hms.ng', role: 'nurse', avatar: null },
      receptionist:    { id: 4, name: 'Ibrahim Lawal', email: 'i.lawal@hms.ng', role: 'receptionist', avatar: null },
      pharmacist:      { id: 5, name: 'Blessing Eze', email: 'b.eze@hms.ng', role: 'pharmacist', avatar: null },
      records_officer: { id: 6, name: 'Amara Nwosu', email: 'a.nwosu@hms.ng', role: 'records_officer', avatar: null },
    };
    Auth.setSession({ user: demoUsers[role] || demoUsers.admin, role });
  },
};

// Role display labels
export const ROLE_LABELS = {
  [ROLES.ADMIN]:          'Administrator',
  [ROLES.DOCTOR]:         'Doctor',
  [ROLES.NURSE]:          'Nurse',
  [ROLES.RECEPTIONIST]:   'Receptionist',
  [ROLES.PHARMACIST]:     'Pharmacist',
  [ROLES.RECORDS_OFFICER]:'Records Officer',
};
