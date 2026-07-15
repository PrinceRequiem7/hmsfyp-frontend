/**
 * Dashboard — all 6 role dashboards, fully functional demo mode.
 */
import { Auth } from '../../js/auth.js';
import { setPageContent } from '../../layouts/app-layout.js';
import { formatCurrency, formatDate, formatDateTime, appointmentStatusBadge, billingStatusBadge, escHtml, calcAge, debounce } from '../../utils/helpers.js';
import { DASHBOARD_STATS, REVENUE_DATA, PATIENT_REGISTRATION_DATA, APPOINTMENT_STATUS_DATA, DOCUMENT_CATEGORY_DATA, SAMPLE_APPOINTMENTS, SAMPLE_NOTIFICATIONS, SAMPLE_DOCUMENTS, SAMPLE_PATIENTS } from '../../config/sample-data.js';
import { createLineChart, createBarChart, createPieChart } from '../../charts/charts.js';
import { Modal } from '../../components/modal.js';
import { Toast } from '../../components/toast.js';
import { patientStore } from '../patients/list.js';
import { validateForm, validators, applyFormErrors, clearFormErrors } from '../../utils/validation.js';

export async function renderDashboard() {
  const role = Auth.role() || 'admin';
  const user = Auth.user() || {};
  const fns = {
    admin:           renderAdminDashboard,
    doctor:          renderDoctorDashboard,
    nurse:           renderNurseDashboard,
    receptionist:    renderReceptionistDashboard,
    pharmacist:      renderPharmacistDashboard,
    records_officer: renderRecordsDashboard,
  };
  await (fns[role] || renderAdminDashboard)(user);
}

// ── Shared stat card builder ──────────────────────────────────
function statCard({ icon, iconBg, label, value, trend, trendUp }) {
  return `
    <div class="stat-card">
      <div class="stat-icon ${iconBg}">${icon}</div>
      <div class="flex-1 min-w-0">
        <p class="stat-label">${label}</p>
        <p class="stat-value">${value}</p>
        ${trend !== undefined ? `
          <div class="stat-trend ${trendUp ? 'text-emerald-600' : 'text-red-500'}">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-3.5 h-3.5">
              ${trendUp
                ? '<path fill-rule="evenodd" d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0110 17z" clip-rule="evenodd"/>'
                : '<path fill-rule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z" clip-rule="evenodd"/>'}
            </svg>
            ${trend}% vs last month
          </div>` : ''}
      </div>
    </div>`;
}

// ══════════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ══════════════════════════════════════════════════════════════
async function renderAdminDashboard(user) {
  const s = DASHBOARD_STATS.admin;
  const todayAppts = SAMPLE_APPOINTMENTS.filter(a => a.date === '2025-07-15');

  setPageContent(`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Good morning, ${user.name?.split(' ')[0] || 'Admin'} 👋</h1>
          <p class="page-subtitle">Here's what's happening at your hospital today.</p>
        </div>
        <div class="flex gap-2">
          <button onclick="window.location.hash='/patients/register'" class="btn-secondary">New Patient</button>
          <button onclick="window.location.hash='/appointments'" class="btn-primary">Book Appointment</button>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        ${statCard({ icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 text-blue-600"><path d="M4.5 6.375a4.125 4.125 0 118.25 0 4.125 4.125 0 01-8.25 0zM1.5 19.125a7.125 7.125 0 0114.25 0v.003l-.001.119a.75.75 0 01-.363.63 13.067 13.067 0 01-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 01-.364-.63l-.001-.122z"/></svg>`, iconBg: 'bg-blue-100 dark:bg-blue-900/30', label: 'Total Patients', value: patientStore.length.toLocaleString(), trend: 12, trendUp: true })}
        ${statCard({ icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 text-emerald-600"><path fill-rule="evenodd" d="M6.75 2.25A.75.75 0 017.5 3v1.5h9V3A.75.75 0 0118 3v1.5h.75a3 3 0 013 3v11.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V7.5a3 3 0 013-3H6V3a.75.75 0 01.75-.75zm13.5 9a1.5 1.5 0 00-1.5-1.5H5.25a1.5 1.5 0 00-1.5 1.5v7.5a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5v-7.5z" clip-rule="evenodd"/></svg>`, iconBg: 'bg-emerald-100 dark:bg-emerald-900/30', label: "Today's Appointments", value: s.appointments_today, trend: 8, trendUp: true })}
        ${statCard({ icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 text-amber-600"><path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25z" clip-rule="evenodd"/></svg>`, iconBg: 'bg-amber-100 dark:bg-amber-900/30', label: 'Revenue Today', value: formatCurrency(s.revenue_today), trend: 5, trendUp: true })}
        ${statCard({ icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 text-red-500"><path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12z" clip-rule="evenodd"/></svg>`, iconBg: 'bg-red-100 dark:bg-red-900/30', label: 'Pending Bills', value: s.pending_bills, trend: 3, trendUp: false })}
        ${statCard({ icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 text-purple-600"><path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z"/></svg>`, iconBg: 'bg-purple-100 dark:bg-purple-900/30', label: 'Active Doctors', value: s.active_doctors })}
        ${statCard({ icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 text-teal-600"><path d="M4.5 6.375a4.125 4.125 0 118.25 0 4.125 4.125 0 01-8.25 0z"/></svg>`, iconBg: 'bg-teal-100 dark:bg-teal-900/30', label: 'Total Staff', value: s.staff_count })}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div class="card-p lg:col-span-2">
          <div class="card-header"><h3 class="card-title">Monthly Revenue</h3></div>
          <div style="height:260px"><canvas id="revenue-chart"></canvas></div>
        </div>
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Appointment Status</h3></div>
          <div style="height:260px"><canvas id="appt-status-chart"></canvas></div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Patient Registrations</h3></div>
          <div style="height:200px"><canvas id="patient-chart"></canvas></div>
        </div>
        <div class="card-p lg:col-span-2">
          <div class="card-header"><h3 class="card-title">Today's Appointments</h3><a href="#/appointments" class="btn-ghost btn-sm">View all</a></div>
          <div class="space-y-3">
            ${todayAppts.slice(0,5).map(a => `
              <div class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors cursor-pointer" onclick="window.location.hash='/appointments'">
                <div class="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center flex-shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-5 h-5 text-brand"><path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z"/></svg>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-slate-800 dark:text-white truncate">${escHtml(a.patient)}</p>
                  <p class="text-xs text-slate-400">${escHtml(a.doctor)} · ${a.time} · ${a.type}</p>
                </div>
                <span class="badge ${appointmentStatusBadge(a.status)}">${a.status}</span>
              </div>`).join('')}
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Recent Notifications</h3><a href="#/notifications" class="btn-ghost btn-sm">View all</a></div>
          <div class="space-y-3">
            ${SAMPLE_NOTIFICATIONS.map(n => `
              <div class="flex items-start gap-3 ${n.is_read ? 'opacity-60' : ''}">
                <div class="w-2 h-2 rounded-full mt-2 flex-shrink-0 ${n.is_read ? 'bg-slate-300' : 'bg-blue-500'}"></div>
                <div class="flex-1">
                  <p class="text-sm font-medium text-slate-800 dark:text-white">${n.title}</p>
                  <p class="text-xs text-slate-400 mt-0.5">${n.message}</p>
                  <p class="text-[10px] text-slate-400 mt-1">${formatDateTime(n.created_at)}</p>
                </div>
              </div>`).join('')}
          </div>
        </div>
        <div class="card-p">
          <h3 class="card-title mb-5">Quick Actions</h3>
          <div class="grid grid-cols-2 gap-3">
            ${[
              { label: 'Register Patient',  icon: '👤', path: '/patients/register', color: 'bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300' },
              { label: 'Book Appointment',  icon: '📅', path: '/appointments',       color: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300' },
              { label: 'Upload Document',   icon: '📄', path: '/documents',           color: 'bg-purple-50 hover:bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300' },
              { label: 'Create Invoice',    icon: '💰', path: '/billing',             color: 'bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300' },
              { label: 'View Reports',      icon: '📊', path: '/reports',             color: 'bg-teal-50 hover:bg-teal-100 text-teal-700 dark:bg-teal-900/20 dark:text-teal-300' },
              { label: 'Audit Logs',        icon: '🔍', path: '/audit',               color: 'bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-900/20 dark:text-rose-300' },
            ].map(a => `
              <button onclick="window.location.hash='${a.path}'" class="${a.color} rounded-2xl p-4 text-left transition-colors border-0">
                <span class="text-2xl">${a.icon}</span>
                <p class="text-sm font-semibold mt-2">${a.label}</p>
              </button>`).join('')}
          </div>
        </div>
      </div>
    </div>`, [{ label: 'Dashboard' }]);

  requestAnimationFrame(() => {
    createLineChart('revenue-chart', { labels: REVENUE_DATA.labels, datasets: [{ label: 'Revenue (₦)', data: REVENUE_DATA.data, fill: true }] });
    createPieChart('appt-status-chart', { labels: APPOINTMENT_STATUS_DATA.labels, data: APPOINTMENT_STATUS_DATA.data, type: 'doughnut' });
    createBarChart('patient-chart', { labels: PATIENT_REGISTRATION_DATA.labels, datasets: [{ label: 'New Patients', data: PATIENT_REGISTRATION_DATA.data }] });
  });
}

// ══════════════════════════════════════════════════════════════
// DOCTOR DASHBOARD
// ══════════════════════════════════════════════════════════════
async function renderDoctorDashboard(user) {
  const s = DASHBOARD_STATS.doctor;
  setPageContent(`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Good morning, ${user.name?.split(' ')[0] || 'Doctor'} 👋</h1>
          <p class="page-subtitle">You have ${s.appointments_today} appointments scheduled today.</p>
        </div>
        <button onclick="window.location.hash='/emr'" class="btn-primary">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z"/></svg>
          New EMR Entry
        </button>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        ${statCard({ icon: '📅', iconBg: 'bg-blue-100 dark:bg-blue-900/30',    label: "Today's Appointments", value: s.appointments_today })}
        ${statCard({ icon: '✅', iconBg: 'bg-emerald-100 dark:bg-emerald-900/30', label: 'Completed Today',    value: s.completed_today })}
        ${statCard({ icon: '📝', iconBg: 'bg-amber-100 dark:bg-amber-900/30',   label: 'Pending Notes',       value: s.pending_notes })}
        ${statCard({ icon: '👤', iconBg: 'bg-purple-100 dark:bg-purple-900/30', label: 'Patients This Month', value: s.patients_this_month })}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="card-p lg:col-span-2">
          <div class="card-header"><h3 class="card-title">Today's Schedule</h3><a href="#/appointments" class="btn-ghost btn-sm">Full schedule</a></div>
          <div class="space-y-3">
            ${SAMPLE_APPOINTMENTS.slice(0,5).map(a => `
              <div class="flex items-center gap-4 p-3 rounded-xl border border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                <div class="text-center w-14 flex-shrink-0">
                  <p class="text-lg font-bold text-brand dark:text-primary-400">${a.time}</p>
                  <p class="text-[10px] text-slate-400 uppercase">Today</p>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-slate-800 dark:text-white">${escHtml(a.patient)}</p>
                  <p class="text-xs text-slate-400">${escHtml(a.hospital_number)} · ${a.type}</p>
                </div>
                <span class="badge ${appointmentStatusBadge(a.status)}">${a.status}</span>
                <button class="btn-primary btn-sm" onclick="window.location.hash='/emr'">Open EMR</button>
              </div>`).join('')}
          </div>
        </div>
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Recent Patients</h3><a href="#/patients" class="btn-ghost btn-sm">All patients</a></div>
          <div class="space-y-3">
            ${patientStore.slice(0,5).map(p => `
              <div class="flex items-center gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/30 p-2 rounded-xl transition-colors" onclick="window.location.hash='/patients/${p.id}'">
                <div class="avatar avatar-sm bg-brand/80">${(p.first_name[0]+p.last_name[0]).toUpperCase()}</div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-slate-800 dark:text-white truncate">${escHtml(p.first_name)} ${escHtml(p.last_name)}</p>
                  <p class="text-xs text-slate-400">${calcAge(p.date_of_birth)} yrs · ${p.blood_group || 'Unknown'}</p>
                </div>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>`, [{ label: 'Dashboard' }]);
}

// ══════════════════════════════════════════════════════════════
// NURSE DASHBOARD — with working vitals entry
// ══════════════════════════════════════════════════════════════
async function renderNurseDashboard(user) {
  const s = DASHBOARD_STATS.nurse;

  // In-memory vitals store for this session
  const vitalsStore = {};

  function render() {
    setPageContent(`
      <div class="page-container">
        <div class="page-header">
          <div>
            <h1 class="page-title">Hello, ${user.name?.split(' ')[0] || 'Nurse'} 👋</h1>
            <p class="page-subtitle">You have ${s.vitals_due} patients awaiting vitals today.</p>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-4 mb-6">
          ${statCard({ icon: '👥', iconBg: 'bg-blue-100 dark:bg-blue-900/30',    label: 'Assigned Patients', value: patientStore.length })}
          ${statCard({ icon: '🌡️', iconBg: 'bg-amber-100 dark:bg-amber-900/30',  label: 'Vitals Due',        value: Object.keys(vitalsStore).length < s.vitals_due ? s.vitals_due - Object.keys(vitalsStore).length : 0 })}
          ${statCard({ icon: '✅', iconBg: 'bg-emerald-100 dark:bg-emerald-900/30', label: 'Vitals Recorded', value: Object.keys(vitalsStore).length })}
        </div>

        <div class="card-p">
          <div class="card-header">
            <h3 class="card-title">Patient Vitals Queue</h3>
            <a href="#/patients" class="btn-ghost btn-sm">All Patients</a>
          </div>
          <div class="space-y-3">
            ${patientStore.slice(0,8).map(p => {
              const v = vitalsStore[p.id];
              return `
                <div class="flex items-center gap-4 p-3 rounded-xl border ${v ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/10' : 'border-slate-200 dark:border-slate-700'} transition-all">
                  <div class="avatar avatar-sm bg-brand/80 flex-shrink-0">${(p.first_name[0]+p.last_name[0]).toUpperCase()}</div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold text-slate-800 dark:text-white">${escHtml(p.first_name)} ${escHtml(p.last_name)}</p>
                    <p class="text-xs text-slate-400">${p.hospital_number} · ${calcAge(p.date_of_birth)} yrs</p>
                    ${v ? `<p class="text-xs text-emerald-600 font-medium mt-0.5">✓ Vitals recorded: BP ${v.bp || '—'}, Temp ${v.temp || '—'}°C, Pulse ${v.pulse || '—'} bpm</p>` : ''}
                  </div>
                  <button onclick="openVitalsModal(${p.id}, '${escHtml(p.first_name)} ${escHtml(p.last_name)}')"
                    class="${v ? 'btn-secondary' : 'btn-primary'} btn-sm">
                    ${v ? 'Update Vitals' : 'Record Vitals'}
                  </button>
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>`, [{ label: 'Dashboard' }]);

    window.openVitalsModal = (patientId, patientName) => {
      const existing = vitalsStore[patientId] || {};
      Modal.open({
        title: `Record Vitals — ${patientName}`,
        size: 'md',
        content: `
          <form id="vitals-form" class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="form-group">
                <label class="form-label">Temperature (°C)</label>
                <input type="number" id="v-temp" class="form-input" step="0.1" min="34" max="42" placeholder="36.5" value="${existing.temp || ''}">
              </div>
              <div class="form-group">
                <label class="form-label">Blood Pressure (mmHg)</label>
                <input type="text" id="v-bp" class="form-input" placeholder="120/80" value="${existing.bp || ''}">
              </div>
              <div class="form-group">
                <label class="form-label">Pulse Rate (bpm)</label>
                <input type="number" id="v-pulse" class="form-input" min="40" max="200" placeholder="72" value="${existing.pulse || ''}">
              </div>
              <div class="form-group">
                <label class="form-label">Resp. Rate (/min)</label>
                <input type="number" id="v-resp" class="form-input" min="10" max="60" placeholder="16" value="${existing.resp || ''}">
              </div>
              <div class="form-group">
                <label class="form-label">O₂ Saturation (%)</label>
                <input type="number" id="v-spo2" class="form-input" min="70" max="100" placeholder="98" value="${existing.spo2 || ''}">
              </div>
              <div class="form-group">
                <label class="form-label">Weight (kg)</label>
                <input type="number" id="v-weight" class="form-input" step="0.1" placeholder="70" value="${existing.weight || ''}">
              </div>
              <div class="form-group">
                <label class="form-label">Height (cm)</label>
                <input type="number" id="v-height" class="form-input" placeholder="175" value="${existing.height || ''}">
              </div>
              <div class="form-group">
                <label class="form-label">BMI (auto)</label>
                <input type="text" id="v-bmi" class="form-input bg-slate-50 dark:bg-slate-700" readonly placeholder="—" value="${existing.bmi || ''}">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Nurse Notes</label>
              <textarea id="v-notes" class="form-textarea" rows="2" placeholder="Observations, concerns…">${existing.notes || ''}</textarea>
            </div>
          </form>`,
        footer: `
          <button class="btn-secondary" onclick="Modal.close()">Cancel</button>
          <button id="save-vitals-btn" class="btn-primary">Save Vitals</button>`,
      });

      // BMI auto-calc
      setTimeout(() => {
        const calcBmi = () => {
          const w = parseFloat(document.getElementById('v-weight')?.value);
          const h = parseFloat(document.getElementById('v-height')?.value) / 100;
          const bmiEl = document.getElementById('v-bmi');
          if (w && h && bmiEl) bmiEl.value = (w / (h * h)).toFixed(1);
        };
        document.getElementById('v-weight')?.addEventListener('input', calcBmi);
        document.getElementById('v-height')?.addEventListener('input', calcBmi);

        document.getElementById('save-vitals-btn')?.addEventListener('click', async () => {
          const btn = document.getElementById('save-vitals-btn');
          btn.disabled = true; btn.textContent = 'Saving…';
          await new Promise(r => setTimeout(r, 600));

          vitalsStore[patientId] = {
            temp:   document.getElementById('v-temp')?.value,
            bp:     document.getElementById('v-bp')?.value,
            pulse:  document.getElementById('v-pulse')?.value,
            resp:   document.getElementById('v-resp')?.value,
            spo2:   document.getElementById('v-spo2')?.value,
            weight: document.getElementById('v-weight')?.value,
            height: document.getElementById('v-height')?.value,
            bmi:    document.getElementById('v-bmi')?.value,
            notes:  document.getElementById('v-notes')?.value,
            time:   new Date().toLocaleTimeString(),
          };

          Modal.close();
          Toast.success(`Vitals saved for ${patientName}`);
          render();
        });
      }, 50);
    };
  }

  render();
}

// ══════════════════════════════════════════════════════════════
// RECEPTIONIST DASHBOARD
// ══════════════════════════════════════════════════════════════
async function renderReceptionistDashboard(user) {
  const s = DASHBOARD_STATS.receptionist;
  setPageContent(`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Good morning, ${user.name?.split(' ')[0] || 'Receptionist'} 👋</h1>
          <p class="page-subtitle">Front desk — ${s.appointments_today} appointments today.</p>
        </div>
        <div class="flex gap-2">
          <button onclick="window.location.hash='/patients/register'" class="btn-primary">New Patient</button>
          <button onclick="window.location.hash='/appointments'" class="btn-secondary">Book Appointment</button>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        ${statCard({ icon: '📅', iconBg: 'bg-blue-100 dark:bg-blue-900/30',    label: "Today's Appointments", value: s.appointments_today })}
        ${statCard({ icon: '✅', iconBg: 'bg-emerald-100 dark:bg-emerald-900/30', label: 'Checked In',        value: s.checked_in })}
        ${statCard({ icon: '👤', iconBg: 'bg-purple-100 dark:bg-purple-900/30', label: 'New Registrations',  value: patientStore.length - 8 > 0 ? patientStore.length - 8 : s.new_registrations })}
        ${statCard({ icon: '⏳', iconBg: 'bg-amber-100 dark:bg-amber-900/30',   label: 'Pending Queue',      value: s.pending_queue })}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Appointment Queue</h3><a href="#/appointments" class="btn-primary btn-sm">Manage</a></div>
          <div class="space-y-2">
            ${SAMPLE_APPOINTMENTS.filter(a => a.date === '2025-07-15').map((a,i) => `
              <div class="flex items-center gap-3 p-3 rounded-xl ${i===0 ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800' : 'hover:bg-slate-50 dark:hover:bg-slate-700/30'} transition-colors">
                <span class="text-xs font-bold text-slate-400 w-5">${i+1}</span>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-slate-800 dark:text-white">${escHtml(a.patient)}</p>
                  <p class="text-xs text-slate-400">${a.time} · ${escHtml(a.doctor)}</p>
                </div>
                <span class="badge ${appointmentStatusBadge(a.status)}">${a.status}</span>
              </div>`).join('')}
          </div>
        </div>
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Recent Registrations</h3><a href="#/patients" class="btn-ghost btn-sm">All patients</a></div>
          <div class="space-y-3">
            ${patientStore.slice(-5).reverse().map(p => `
              <div class="flex items-center gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/30 p-2 rounded-xl transition-colors" onclick="window.location.hash='/patients/${p.id}'">
                <div class="avatar avatar-sm bg-brand/80">${(p.first_name[0]+p.last_name[0]).toUpperCase()}</div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-slate-800 dark:text-white truncate">${escHtml(p.first_name)} ${escHtml(p.last_name)}</p>
                  <p class="text-xs text-slate-400">${p.hospital_number} · ${formatDate(p.created_at)}</p>
                </div>
                <span class="badge ${p.status === 'active' ? 'badge-green' : 'badge-slate'}">${p.status}</span>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>`, [{ label: 'Dashboard' }]);
}

// ══════════════════════════════════════════════════════════════
// PHARMACIST DASHBOARD — fully functional prescription queue
// ══════════════════════════════════════════════════════════════
async function renderPharmacistDashboard(user) {
  // Build prescription queue from prescriptions in sample documents
  const prescriptions = SAMPLE_DOCUMENTS.filter(d => d.category === 'Prescription').map(d => ({
    ...d,
    dispensed: false,
    dispensed_at: null,
  }));

  // In-memory dispensed store
  const dispensed = {};

  function render() {
    const pending  = prescriptions.filter(p => !dispensed[p.id]).length;
    const donToday = Object.keys(dispensed).length;

    setPageContent(`
      <div class="page-container">
        <div class="page-header">
          <div>
            <h1 class="page-title">Pharmacy Dashboard</h1>
            <p class="page-subtitle">Good morning, ${user.name?.split(' ')[0] || 'Pharmacist'} 👋</p>
          </div>
          <button onclick="window.location.hash='/documents'" class="btn-secondary">📁 Document Archive</button>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          ${statCard({ icon: '💊', iconBg: 'bg-blue-100 dark:bg-blue-900/30',    label: 'Pending Prescriptions', value: pending })}
          ${statCard({ icon: '✅', iconBg: 'bg-emerald-100 dark:bg-emerald-900/30', label: 'Dispensed Today',   value: donToday })}
          ${statCard({ icon: '📋', iconBg: 'bg-purple-100 dark:bg-purple-900/30', label: 'Total Prescriptions', value: prescriptions.length })}
          ${statCard({ icon: '⚠️', iconBg: 'bg-amber-100 dark:bg-amber-900/30',   label: 'Low Stock Alerts',   value: 3 })}
        </div>

        <!-- Prescription Queue -->
        <div class="card-p mb-6">
          <div class="card-header">
            <h3 class="card-title">Prescription Queue</h3>
            <span class="badge ${pending > 0 ? 'badge-amber' : 'badge-green'}">${pending} pending</span>
          </div>
          ${prescriptions.length === 0 ? `
            <div class="empty-state py-12">
              <svg class="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              <p class="empty-state-title">No prescriptions in queue</p>
              <p class="empty-state-desc">Prescription documents uploaded to the archive will appear here.</p>
            </div>` : `
            <div class="space-y-3">
              ${prescriptions.map(p => `
                <div class="flex items-center gap-4 p-4 rounded-xl border ${dispensed[p.id] ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/10' : 'border-slate-200 dark:border-slate-700'} transition-all">
                  <div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                    <span class="text-xl">💊</span>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold text-slate-800 dark:text-white truncate">${escHtml(p.title)}</p>
                    <p class="text-xs text-slate-400">Patient: ${escHtml(p.patient)} · Uploaded by: ${escHtml(p.uploaded_by)}</p>
                    <p class="text-xs text-slate-400">${formatDateTime(p.uploaded_at)}</p>
                    ${dispensed[p.id] ? `<p class="text-xs text-emerald-600 font-medium mt-0.5">✓ Dispensed at ${dispensed[p.id]}</p>` : ''}
                  </div>
                  <div class="flex gap-2 flex-shrink-0">
                    <button onclick="viewPrescription(${p.id})" class="btn-secondary btn-sm">View</button>
                    ${!dispensed[p.id] ? `<button onclick="dispensePrescription(${p.id})" class="btn-success btn-sm">Dispense</button>` : `<span class="badge badge-green">Dispensed</span>`}
                  </div>
                </div>`).join('')}
            </div>`}
        </div>

        <!-- Inventory Overview -->
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Inventory Overview</h3><span class="badge badge-amber">3 low stock</span></div>
          <div class="space-y-3">
            ${[
              { name: 'Amoxicillin 500mg',     stock: 245, min: 50,  unit: 'tablets',  status: 'ok' },
              { name: 'Metronidazole 400mg',   stock: 180, min: 50,  unit: 'tablets',  status: 'ok' },
              { name: 'Paracetamol 500mg',     stock: 42,  min: 100, unit: 'tablets',  status: 'low' },
              { name: 'Artemether/Lumefantrine',stock: 28, min: 30,  unit: 'packs',    status: 'low' },
              { name: 'Vitamin C 1000mg',      stock: 15,  min: 50,  unit: 'tablets',  status: 'low' },
              { name: 'ORS Sachets',           stock: 320, min: 100, unit: 'sachets',  status: 'ok' },
            ].map(item => `
              <div class="flex items-center gap-4 py-2">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between mb-1">
                    <p class="text-sm font-medium text-slate-800 dark:text-white">${item.name}</p>
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-bold ${item.status === 'low' ? 'text-red-500' : 'text-slate-700 dark:text-slate-200'}">${item.stock} ${item.unit}</span>
                      <span class="badge ${item.status === 'low' ? 'badge-red' : 'badge-green'}">${item.status === 'low' ? 'Low' : 'OK'}</span>
                    </div>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill ${item.status === 'low' ? 'bg-red-400' : 'bg-emerald-500'}"
                         style="width:${Math.min(100, Math.round(item.stock / (item.min * 3) * 100))}%"></div>
                  </div>
                  <p class="text-[10px] text-slate-400 mt-0.5">Min stock: ${item.min} ${item.unit}</p>
                </div>
              </div>`).join('')}
          </div>
        </div>
      </div>`, [{ label: 'Dashboard' }]);

    window.viewPrescription = (id) => {
      const p = prescriptions.find(x => x.id === id);
      if (!p) return;
      Modal.open({
        title: escHtml(p.title),
        size: 'md',
        content: `
          <div class="space-y-3 text-sm">
            <div class="grid grid-cols-2 gap-3">
              <div><p class="text-xs text-slate-400">Patient</p><p class="font-medium">${escHtml(p.patient)}</p></div>
              <div><p class="text-xs text-slate-400">Prescribed by</p><p class="font-medium">${escHtml(p.uploaded_by)}</p></div>
              <div><p class="text-xs text-slate-400">Date</p><p class="font-medium">${formatDateTime(p.uploaded_at)}</p></div>
              <div><p class="text-xs text-slate-400">Status</p><span class="badge ${dispensed[p.id] ? 'badge-green' : 'badge-amber'}">${dispensed[p.id] ? 'Dispensed' : 'Pending'}</span></div>
            </div>
            <div class="rounded-xl bg-slate-100 dark:bg-slate-700 p-6 text-center">
              <p class="text-2xl mb-2">📄</p>
              <p class="text-sm font-medium text-slate-700 dark:text-slate-200">${escHtml(p.title)}</p>
              <p class="text-xs text-slate-400 mt-1">Connect backend for live document preview</p>
            </div>
          </div>`,
        footer: `
          <button class="btn-secondary" onclick="Modal.close()">Close</button>
          ${!dispensed[p.id] ? `<button class="btn-success" onclick="Modal.close();dispensePrescription(${p.id})">Mark as Dispensed</button>` : ''}`,
      });
    };

    window.dispensePrescription = (id) => {
      Modal.confirm({
        title: 'Confirm Dispensing',
        message: 'Mark this prescription as dispensed?',
        confirmText: 'Yes, Dispensed',
        onConfirm: () => {
          dispensed[id] = new Date().toLocaleTimeString();
          Toast.success('Prescription marked as dispensed');
          render();
        },
      });
    };
  }

  render();
}

// ══════════════════════════════════════════════════════════════
// RECORDS OFFICER DASHBOARD — working patient search
// ══════════════════════════════════════════════════════════════
async function renderRecordsDashboard(user) {
  let searchResults = null;
  let searchTerm = '';

  function render() {
    const docsCount = SAMPLE_DOCUMENTS.length;
    setPageContent(`
      <div class="page-container">
        <div class="page-header">
          <div>
            <h1 class="page-title">Records Office</h1>
            <p class="page-subtitle">Good morning, ${user.name?.split(' ')[0] || 'Records Officer'} 👋</p>
          </div>
          <button onclick="window.location.hash='/documents'" class="btn-primary">📁 Document Archive</button>
        </div>

        <div class="grid grid-cols-3 gap-4 mb-6">
          ${statCard({ icon: '📄', iconBg: 'bg-blue-100 dark:bg-blue-900/30',   label: 'Uploaded Today',  value: 7 })}
          ${statCard({ icon: '📂', iconBg: 'bg-purple-100 dark:bg-purple-900/30', label: 'Total Documents', value: docsCount })}
          ${statCard({ icon: '👥', iconBg: 'bg-teal-100 dark:bg-teal-900/30',   label: 'Total Patients',  value: patientStore.length })}
        </div>

        <!-- Patient Search -->
        <div class="card-p mb-6">
          <h3 class="card-title mb-4">Patient Search</h3>
          <div class="search-wrap max-w-xl mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clip-rule="evenodd"/>
            </svg>
            <input type="search" id="records-search" class="search-input"
              placeholder="Search by name, hospital number, or phone…"
              value="${searchTerm}">
          </div>

          <div id="search-results">
            ${searchResults === null ? `
              <p class="text-sm text-slate-500 dark:text-slate-400">Type a name or hospital number above to search patients.</p>` :
            searchResults.length === 0 ? `
              <div class="empty-state py-8">
                <svg class="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z"/></svg>
                <p class="empty-state-title">No patients found</p>
                <p class="empty-state-desc">No results for "${escHtml(searchTerm)}"</p>
              </div>` : `
              <p class="text-xs text-slate-400 mb-3">${searchResults.length} result${searchResults.length !== 1 ? 's' : ''} for "${escHtml(searchTerm)}"</p>
              <div class="space-y-2">
                ${searchResults.map(p => `
                  <div class="flex items-center gap-4 p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer"
                       onclick="window.location.hash='/patients/${p.id}'">
                    <div class="avatar avatar-sm bg-brand/80 flex-shrink-0">${(p.first_name[0]+p.last_name[0]).toUpperCase()}</div>
                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-semibold text-slate-800 dark:text-white">${escHtml(p.first_name)} ${escHtml(p.last_name)}</p>
                      <p class="text-xs text-slate-400">${p.hospital_number} · ${p.phone} · ${calcAge(p.date_of_birth)} yrs</p>
                    </div>
                    <div class="flex items-center gap-2 flex-shrink-0">
                      <span class="badge ${p.blood_group ? 'badge-red' : 'badge-slate'}">${p.blood_group || 'Unknown'}</span>
                      <span class="badge ${p.status === 'active' ? 'badge-green' : 'badge-slate'}">${p.status}</span>
                      <button class="btn-primary btn-sm" onclick="event.stopPropagation();window.location.hash='/patients/${p.id}/documents'">Documents</button>
                    </div>
                  </div>`).join('')}
              </div>`}
          </div>
        </div>

        <!-- Recent Documents -->
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Recently Uploaded Documents</h3><a href="#/documents" class="btn-ghost btn-sm">View archive</a></div>
          <div class="space-y-3">
            ${SAMPLE_DOCUMENTS.slice(0,5).map(d => `
              <div class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer" onclick="window.location.hash='/documents'">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${docCategoryColor(d.category)} text-sm font-bold">
                  ${d.category[0]}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-slate-800 dark:text-white truncate">${escHtml(d.title)}</p>
                  <p class="text-xs text-slate-400">${escHtml(d.patient)} · ${d.category} · ${escHtml(d.uploaded_by)}</p>
                </div>
                <p class="text-xs text-slate-400 flex-shrink-0">${formatDateTime(d.uploaded_at)}</p>
              </div>`).join('')}
          </div>
        </div>
      </div>`, [{ label: 'Dashboard' }]);

    // Wire up search
    const input = document.getElementById('records-search');
    input?.addEventListener('input', debounce(e => {
      searchTerm = e.target.value.trim();
      if (searchTerm.length < 2) {
        searchResults = null;
      } else {
        const q = searchTerm.toLowerCase();
        searchResults = patientStore.filter(p =>
          `${p.first_name} ${p.last_name}`.toLowerCase().includes(q) ||
          p.hospital_number.toLowerCase().includes(q) ||
          (p.phone || '').includes(q)
        );
      }
      // Re-render only the results section
      const resultsEl = document.getElementById('search-results');
      if (resultsEl) {
        if (searchResults === null) {
          resultsEl.innerHTML = `<p class="text-sm text-slate-500 dark:text-slate-400">Type a name or hospital number above to search patients.</p>`;
        } else if (searchResults.length === 0) {
          resultsEl.innerHTML = `<div class="empty-state py-8"><p class="empty-state-title">No patients found</p><p class="empty-state-desc">No results for "${escHtml(searchTerm)}"</p></div>`;
        } else {
          resultsEl.innerHTML = `
            <p class="text-xs text-slate-400 mb-3">${searchResults.length} result${searchResults.length !== 1 ? 's' : ''} for "${escHtml(searchTerm)}"</p>
            <div class="space-y-2">
              ${searchResults.map(p => `
                <div class="flex items-center gap-4 p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer"
                     onclick="window.location.hash='/patients/${p.id}'">
                  <div class="avatar avatar-sm bg-brand/80 flex-shrink-0">${(p.first_name[0]+p.last_name[0]).toUpperCase()}</div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold text-slate-800 dark:text-white">${escHtml(p.first_name)} ${escHtml(p.last_name)}</p>
                    <p class="text-xs text-slate-400">${p.hospital_number} · ${p.phone} · ${calcAge(p.date_of_birth)} yrs</p>
                  </div>
                  <div class="flex items-center gap-2 flex-shrink-0">
                    <span class="badge ${p.blood_group ? 'badge-red' : 'badge-slate'}">${p.blood_group || 'Unknown'}</span>
                    <span class="badge ${p.status === 'active' ? 'badge-green' : 'badge-slate'}">${p.status}</span>
                    <button class="btn-primary btn-sm" onclick="event.stopPropagation();window.location.hash='/patients/${p.id}/documents'">Documents</button>
                  </div>
                </div>`).join('')}
            </div>`;
        }
      }
    }, 200));

    // Focus search input
    input?.focus();
  }

  render();
}

// Helper used in records dashboard
function docCategoryColor(cat) {
  const map = {
    'Lab Report': 'bg-blue-100 text-blue-700', 'X-Ray': 'bg-purple-100 text-purple-700',
    'CT Scan': 'bg-indigo-100 text-indigo-700', 'MRI': 'bg-violet-100 text-violet-700',
    'Prescription': 'bg-emerald-100 text-emerald-700', 'Referral': 'bg-orange-100 text-orange-700',
    'Discharge Summary': 'bg-red-100 text-red-700', 'Other': 'bg-slate-100 text-slate-600',
  };
  return map[cat] || 'bg-slate-100 text-slate-600';
}

function exportChartPng(id, name) { import('../../charts/charts.js').then(m => m.exportChartPng(id, name)); }
window.exportChartPng = exportChartPng;
