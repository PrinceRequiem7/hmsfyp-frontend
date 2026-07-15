/**
 * HMS Frontend — Application Entry Point
 * Initialises theme, auth guard, registers all routes, and starts the router.
 */
import '@/css/main.css';

import { Theme } from '@/utils/theme.js';
import { Auth } from '@/js/auth.js';
import { Router } from '@/js/router.js';
import { renderAppShell } from '@/layouts/app-layout.js';

// ── Pages ──────────────────────────────────────────────────────
import { renderLogin } from '@/pages/auth/login.js';
import { renderDashboard } from '@/pages/dashboard/index.js';
import { renderPatientList } from '@/pages/patients/list.js';
import { renderPatientRegister } from '@/pages/patients/register.js';
import { renderPatientProfile } from '@/pages/patients/profile.js';
import { renderDocuments } from '@/pages/documents/index.js';
import { renderAppointments } from '@/pages/appointments/index.js';
import { renderDoctors } from '@/pages/doctors/index.js';
import { renderStaff, renderDepartments, renderEmr } from '@/pages/staff-dept-emr.js';
import {
  renderBilling, renderPayments, renderReports,
  renderAuditLogs, renderNotifications, renderProfile, renderSettings,
} from '@/pages/misc-pages.js';

// ── 1. Initialise theme (before any render) ────────────────────
Theme.init();

// ── 2. Auth guard helpers ──────────────────────────────────────
function guard(fn, ...roles) {
  return async (params) => {
    if (!Auth.isLoggedIn()) { Router.navigate('/login'); return; }
    if (roles.length && !Auth.hasRole(...roles)) { Router.navigate('/dashboard'); return; }
    await fn(params);
  };
}

function publicRoute(fn) {
  return async (params) => {
    if (Auth.isLoggedIn()) { Router.navigate('/dashboard'); return; }
    await fn(params);
  };
}

// ── 3. App shell (authenticated layout) ───────────────────────
function withShell(fn, ...roles) {
  return async (params) => {
    if (!Auth.isLoggedIn()) { Router.navigate('/login'); return; }
    if (roles.length && !Auth.hasRole(...roles)) { Router.navigate('/dashboard'); return; }
    // Only rebuild shell if not already present
    if (!document.getElementById('sidebar')) renderAppShell();
    await fn(params);
  };
}

// ── 4. Register routes ─────────────────────────────────────────
// Auth (public — redirect to dashboard if already logged in)
Router.register('/login',            publicRoute(async () => {
  document.body.innerHTML = '<div class="toast-container"></div>';
  await renderLogin();
}));
Router.register('/forgot-password',  publicRoute(async () => {
  document.body.innerHTML = renderForgotPassword();
}));

// Dashboard
Router.register('/dashboard',        withShell(renderDashboard));
Router.register('/',                 withShell(renderDashboard));

// Patients (order matters — specific before parameterised)
Router.register('/patients/register', withShell(renderPatientRegister, 'admin', 'receptionist'));
Router.register('/patients/:id/documents', withShell(({ id }) => renderDocuments({ patientId: id })));
Router.register('/patients/:id',      withShell(renderPatientProfile));
Router.register('/patients',          withShell(renderPatientList));

// Clinical
Router.register('/appointments',      withShell(renderAppointments));
Router.register('/emr',               withShell(renderEmr, 'admin', 'doctor', 'nurse'));
Router.register('/documents',         withShell(renderDocuments));

// Admin
Router.register('/doctors',           withShell(renderDoctors, 'admin'));
Router.register('/staff',             withShell(renderStaff, 'admin'));
Router.register('/departments',       withShell(renderDepartments, 'admin'));

// Finance
Router.register('/billing',           withShell(renderBilling, 'admin', 'receptionist', 'doctor'));
Router.register('/payments',          withShell(renderPayments, 'admin', 'receptionist'));

// System
Router.register('/reports',           withShell(renderReports, 'admin'));
Router.register('/audit',             withShell(renderAuditLogs, 'admin'));
Router.register('/notifications',     withShell(renderNotifications));
Router.register('/profile',           withShell(renderProfile));
Router.register('/settings',          withShell(renderSettings, 'admin'));

// Session expired page (no shell)
Router.register('/session-expired',   async () => {
  Auth.clearSession();
  document.body.innerHTML = `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-6">
      <div class="text-center max-w-sm">
        <div class="w-20 h-20 rounded-3xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mx-auto mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-10 h-10 text-amber-500">
            <path fill-rule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clip-rule="evenodd"/>
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">Session Expired</h1>
        <p class="text-slate-500 dark:text-slate-400 mb-8">Your HMS session has timed out for security. Please sign in again to continue.</p>
        <a href="#/login" class="btn-primary btn-lg">Sign In Again</a>
      </div>
    </div>`;
});

// ── 5. Start the router ────────────────────────────────────────
Router.start();

// ── Forgot password inline render helper ──────────────────────
function renderForgotPassword() {
  return `
    <div class="auth-container">
      <div class="auth-panel">
        <div class="auth-card">
          <div class="text-center mb-8">
            <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-900/30 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-7 h-7 text-amber-600 dark:text-amber-400">
                <path fill-rule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clip-rule="evenodd"/>
              </svg>
            </div>
            <h2 class="text-2xl font-bold text-slate-900 dark:text-white">Forgot Password?</h2>
            <p class="text-slate-500 dark:text-slate-400 text-sm mt-1">Enter your email and we'll send a reset link</p>
          </div>
          <div class="space-y-4">
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input type="email" class="form-input" placeholder="you@hospital.ng" autocomplete="email">
            </div>
            <button onclick="Toast.success('Reset link sent! Check your email.');setTimeout(()=>Router.navigate('/login'),2000)" class="btn-primary w-full justify-center">Send Reset Link</button>
            <a href="#/login" class="block text-center text-sm text-brand hover:underline dark:text-primary-400">Back to Sign In</a>
          </div>
        </div>
      </div>
    </div>`;
}
