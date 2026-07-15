/**
 * Login page — HarmonyCare-inspired design.
 * Left panel: hero with gradient and decorative elements.
 * Right panel: clean card with role selector.
 */
import { Auth } from '../../js/auth.js';
import { Toast } from '../../components/toast.js';
import { validateForm, validators, applyFormErrors, clearFormErrors } from '../../utils/validation.js';

const ROLES = [
  { value: 'admin',           label: 'Administrator',   icon: '🏛', desc: 'Full system access' },
  { value: 'doctor',          label: 'Doctor',          icon: '🩺', desc: 'Patient care & EMR' },
  { value: 'nurse',           label: 'Nurse',           icon: '💊', desc: 'Vitals & patient care' },
  { value: 'receptionist',    label: 'Receptionist',    icon: '📋', desc: 'Appointments & billing' },
  { value: 'pharmacist',      label: 'Pharmacist',      icon: '⚕️', desc: 'Prescriptions & inventory' },
  { value: 'records_officer', label: 'Records Officer', icon: '📂', desc: 'Documents & archives' },
];

export function renderLogin() {
  document.body.innerHTML = `
    <div class="auth-container">

      <!-- Left: Hero -->
      <div class="auth-hero">
        <!-- Background blobs -->
        <div style="position:absolute;top:-60px;left:-60px;width:300px;height:300px;background:rgba(255,255,255,0.08);border-radius:50%"></div>
        <div style="position:absolute;bottom:-80px;right:-40px;width:240px;height:240px;background:rgba(255,255,255,0.06);border-radius:50%"></div>

        <div style="position:relative;z-index:1;max-width:420px;color:white;text-align:center">
          <!-- Logo -->
          <div style="width:64px;height:64px;background:rgba(255,255,255,0.2);border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:32px;margin:0 auto 28px;backdrop-filter:blur(8px)">🏥</div>

          <h1 style="font-size:36px;font-weight:900;letter-spacing:-0.03em;line-height:1.15;margin-bottom:16px">
            Streamline care.<br>Empower teams.
          </h1>
          <p style="font-size:15px;opacity:0.8;line-height:1.7;margin-bottom:40px">
            HMS Portal brings your entire hospital together — patients, records, billing, and staff — in one intelligent platform.
          </p>

          <!-- Feature pills -->
          <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">
            ${['🔒 Secure RBAC','📊 Real-time Reports','📄 Document Archive','💊 Prescription Queue','🌙 Dark Mode'].map(f =>
              `<span style="background:rgba(255,255,255,0.15);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.2);padding:6px 14px;border-radius:999px;font-size:12px;font-weight:500">${f}</span>`
            ).join('')}
          </div>
        </div>
      </div>

      <!-- Right: Form -->
      <div class="auth-panel">
        <div class="auth-card">
          <!-- Header -->
          <div style="text-align:center;margin-bottom:28px">
            <div style="width:48px;height:48px;background:linear-gradient(135deg,#5B5BD6,#818CF8);border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 16px;box-shadow:0 4px 14px rgb(91 91 214 / 0.35)">🏥</div>
            <h2 style="font-size:22px;font-weight:800;color:var(--text-1);letter-spacing:-0.02em">Welcome back</h2>
            <p style="font-size:13px;color:var(--text-3);margin-top:4px">Sign in to HMS Portal</p>
          </div>

          <form id="login-form" novalidate>
            <!-- Email -->
            <div class="form-group" style="margin-bottom:16px">
              <label class="form-label" for="login-email">Email address</label>
              <input type="email" id="login-email" data-field="email" class="form-input"
                     placeholder="you@hospital.ng" autocomplete="email">
            </div>

            <!-- Password -->
            <div class="form-group" style="margin-bottom:20px">
              <label class="form-label" for="login-password">Password</label>
              <div style="position:relative">
                <input type="password" id="login-password" data-field="password" class="form-input"
                       placeholder="Enter your password" autocomplete="current-password" style="padding-right:40px">
                <button type="button" id="pw-toggle" tabindex="-1"
                  style="position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--text-4);padding:0">
                  👁
                </button>
              </div>
            </div>

            <!-- Role selector -->
            <div style="margin-bottom:24px">
              <p class="form-label" style="margin-bottom:10px">Preview as role</p>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" id="role-grid">
                ${ROLES.map(r => `
                  <button type="button" class="role-btn" data-role="${r.value}"
                    style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;border:1.5px solid var(--border);background:var(--bg);cursor:pointer;transition:all 0.15s;text-align:left;font-family:inherit">
                    <span style="font-size:18px;flex-shrink:0">${r.icon}</span>
                    <div style="min-width:0">
                      <p style="font-size:12px;font-weight:700;color:var(--text-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.label}</p>
                      <p style="font-size:10px;color:var(--text-4);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.desc}</p>
                    </div>
                  </button>`).join('')}
              </div>
              <input type="hidden" id="selected-role" value="admin">
            </div>

            <!-- Submit -->
            <button type="submit" id="login-btn" class="btn-primary"
              style="width:100%;justify-content:center;padding:12px;font-size:14px;border-radius:12px">
              <span id="login-btn-text">Sign in</span>
              <span id="login-spinner" class="spinner spinner-sm hidden"></span>
            </button>
          </form>

          <p style="text-align:center;font-size:11px;color:var(--text-4);margin-top:20px">
            Demo mode — any email & password. Select a role above.
          </p>
        </div>
      </div>
    </div>`;

  // Role selection
  let selectedRole = 'admin';
  const roleBtns = document.querySelectorAll('.role-btn');

  function selectRole(role) {
    selectedRole = role;
    document.getElementById('selected-role').value = role;
    roleBtns.forEach(btn => {
      const active = btn.dataset.role === role;
      btn.style.borderColor  = active ? 'var(--brand)'       : 'var(--border)';
      btn.style.background   = active ? 'var(--brand-light)'  : 'var(--bg)';
      btn.style.boxShadow    = active ? '0 0 0 3px rgb(91 91 214 / 0.12)' : 'none';
    });
  }

  selectRole('admin');
  roleBtns.forEach(btn => btn.addEventListener('click', () => selectRole(btn.dataset.role)));

  // Password toggle
  document.getElementById('pw-toggle')?.addEventListener('click', () => {
    const input = document.getElementById('login-password');
    input.type = input.type === 'password' ? 'text' : 'password';
  });

  // Form submit
  document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const email    = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    clearFormErrors(form);
    const { valid, errors } = validateForm({ email, password }, {
      email:    [validators.required, validators.email],
      password: [validators.required],
    });
    if (!valid) { applyFormErrors(form, errors); return; }

    const btn = document.getElementById('login-btn');
    btn.disabled = true;
    document.getElementById('login-btn-text').textContent = 'Signing in…';
    document.getElementById('login-spinner').classList.remove('hidden');

    // Simulate auth delay
    await new Promise(r => setTimeout(r, 900));

    Auth.initDemoSession(selectedRole);
    Toast.success(`Signed in as ${ROLES.find(r => r.value === selectedRole)?.label}`);
    window.location.hash = '/dashboard';
  });
}
