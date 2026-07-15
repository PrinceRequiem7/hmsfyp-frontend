/**
 * Staff Management, Department Management, EMR Entry pages.
 * All work fully in demo mode — edits update in-memory data.
 */
import { setPageContent } from '../layouts/app-layout.js';
import { DataTable } from '../components/data-table.js';
import { Modal } from '../components/modal.js';
import { Toast } from '../components/toast.js';
import { escHtml, formatDate } from '../utils/helpers.js';
import { SAMPLE_STAFF, SAMPLE_PATIENTS, SAMPLE_APPOINTMENTS } from '../config/sample-data.js';
import { validateForm, validators, applyFormErrors, clearFormErrors } from '../utils/validation.js';
import { Auth } from '../js/auth.js';

// ── Mutable in-memory lists ────────────────────────────────────
let staff = SAMPLE_STAFF.map(s => ({ ...s }));

const SAMPLE_DEPARTMENTS_DATA = [
  { id: 1, name: 'Cardiology',               head: 'Dr. Oluwaseun Adeleke',  staff_count: 8,  beds: 12, status: 'active' },
  { id: 2, name: 'Paediatrics',              head: 'Dr. Amina Suleiman',     staff_count: 11, beds: 20, status: 'active' },
  { id: 3, name: 'General Surgery',          head: 'Dr. Nnamdi Okafor',      staff_count: 9,  beds: 15, status: 'active' },
  { id: 4, name: 'Obstetrics & Gynaecology', head: 'Dr. Halima Garba',       staff_count: 14, beds: 24, status: 'active' },
  { id: 5, name: 'Internal Medicine',        head: 'Dr. Taiwo Afolabi',      staff_count: 10, beds: 18, status: 'active' },
  { id: 6, name: 'Pharmacy',                 head: 'Blessing Eze (PharmD)',  staff_count: 5,  beds: 0,  status: 'active' },
  { id: 7, name: 'Medical Records',          head: 'Amara Nwosu',            staff_count: 3,  beds: 0,  status: 'active' },
  { id: 8, name: 'Emergency',                head: 'Dr. Taiwo Afolabi',      staff_count: 12, beds: 8,  status: 'active' },
];
let departments = SAMPLE_DEPARTMENTS_DATA.map(d => ({ ...d }));

// ══════════════════════════════════════════════════════════════
// STAFF MANAGEMENT
// ══════════════════════════════════════════════════════════════
export function renderStaff() {
  setPageContent(`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Staff Management</h1>
          <p class="page-subtitle" id="staff-count">${staff.length} staff members</p>
        </div>
        <button id="add-staff-btn" class="btn-primary">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z"/>
          </svg>
          Add Staff
        </button>
      </div>
      <div class="card-p">
        <div id="staff-table"></div>
      </div>
    </div>`, [{ label: 'Staff' }]);

  function renderTable() {
    const count = document.getElementById('staff-count');
    if (count) count.textContent = `${staff.length} staff members`;

    new DataTable({
      container: '#staff-table',
      columns: [
        { key: 'name', label: 'Name', render: (v, row) => `
          <div class="flex items-center gap-3">
            <div class="avatar avatar-sm bg-teal-500">${v.split(' ').map(w => w[0]).join('').slice(0,2)}</div>
            <div>
              <p class="font-semibold text-sm">${escHtml(v)}</p>
              <p class="text-xs text-slate-400">${escHtml(row.email)}</p>
            </div>
          </div>` },
        { key: 'role',       label: 'Role',       render: v => `<span class="badge badge-teal">${v}</span>` },
        { key: 'department', label: 'Department' },
        { key: 'phone',      label: 'Phone' },
        { key: 'joined',     label: 'Joined', render: v => formatDate(v) },
        { key: 'status',     label: 'Status', render: v => `<span class="badge ${v === 'active' ? 'badge-green' : 'badge-slate'}">${v}</span>` },
      ],
      data: staff,
      actions: (row) => `
        <div class="flex justify-end gap-1">
          <button class="btn-ghost btn-sm" onclick="event.stopPropagation();editStaff(${row.id})">Edit</button>
          <button class="btn-danger btn-sm" onclick="event.stopPropagation();removeStaff(${row.id})">Remove</button>
        </div>`,
    });
  }

  renderTable();

  document.getElementById('add-staff-btn')?.addEventListener('click', () => openStaffModal(null, renderTable));

  window.editStaff = (id) => {
    const s = staff.find(x => x.id === id);
    if (s) openStaffModal(s, renderTable);
  };

  window.removeStaff = (id) => {
    const s = staff.find(x => x.id === id);
    Modal.confirm({
      title: 'Remove Staff Member',
      message: `Remove ${escHtml(s?.name || 'this staff member')} from the system?`,
      confirmText: 'Remove',
      dangerMode: true,
      onConfirm: () => {
        const idx = staff.findIndex(x => x.id === id);
        if (idx !== -1) { staff.splice(idx, 1); Toast.success('Staff member removed'); renderTable(); }
      },
    });
  };
}

function openStaffModal(existing, onSave) {
  const isEdit = !!existing;
  Modal.open({
    title: isEdit ? `Edit — ${escHtml(existing.name)}` : 'Add Staff Member',
    size: 'md',
    content: `
      <form id="staff-form" novalidate class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div class="form-group col-span-2">
            <label class="form-label">Full Name <span class="text-red-500">*</span></label>
            <input type="text" id="s-name" data-field="name" class="form-input" placeholder="e.g. Chioma Obi" value="${escHtml(existing?.name || '')}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Role <span class="text-red-500">*</span></label>
            <select id="s-role" data-field="role" class="form-select" required>
              <option value="">Select role…</option>
              ${['Nurse','Receptionist','Pharmacist','Records Officer','Lab Technician','Radiographer'].map(r =>
                `<option value="${r}" ${existing?.role === r ? 'selected' : ''}>${r}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Department <span class="text-red-500">*</span></label>
            <input type="text" id="s-dept" data-field="department" class="form-input" placeholder="e.g. Paediatrics" value="${escHtml(existing?.department || '')}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Phone <span class="text-red-500">*</span></label>
            <input type="tel" id="s-phone" data-field="phone" class="form-input" placeholder="08012345678" value="${escHtml(existing?.phone || '')}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select id="s-status" class="form-select">
              <option value="active" ${existing?.status === 'active' ? 'selected' : ''}>Active</option>
              <option value="inactive" ${existing?.status === 'inactive' ? 'selected' : ''}>Inactive</option>
            </select>
          </div>
          <div class="form-group col-span-2">
            <label class="form-label">Email <span class="text-red-500">*</span></label>
            <input type="email" id="s-email" data-field="email" class="form-input" placeholder="staff@hms.ng" value="${escHtml(existing?.email || '')}" required>
          </div>
        </div>
      </form>`,
    footer: `
      <button class="btn-secondary" onclick="Modal.close()">Cancel</button>
      <button id="save-staff-btn" class="btn-primary">${isEdit ? 'Save Changes' : 'Add Staff'}</button>`,
  });

  setTimeout(() => {
    document.getElementById('save-staff-btn')?.addEventListener('click', async () => {
      const form = document.getElementById('staff-form');
      const data = {
        name:  document.getElementById('s-name').value.trim(),
        role:  document.getElementById('s-role').value,
        department: document.getElementById('s-dept').value.trim(),
        phone: document.getElementById('s-phone').value.trim(),
        email: document.getElementById('s-email').value.trim(),
      };
      clearFormErrors(form);
      const { valid, errors } = validateForm(data, {
        name:       [validators.required, validators.minLength(2)],
        role:       [validators.required],
        department: [validators.required],
        phone:      [validators.required, validators.phone],
        email:      [validators.required, validators.email],
      });
      if (!valid) { applyFormErrors(form, errors); return; }

      const btn = document.getElementById('save-staff-btn');
      btn.disabled = true; btn.textContent = 'Saving…';
      await new Promise(r => setTimeout(r, 600));

      if (isEdit) {
        const idx = staff.findIndex(s => s.id === existing.id);
        if (idx !== -1) {
          staff[idx] = { ...staff[idx], ...data, status: document.getElementById('s-status').value };
        }
        Toast.success('Staff member updated');
      } else {
        staff.push({ id: staff.length + 1, ...data, status: 'active', joined: new Date().toISOString().split('T')[0] });
        Toast.success('Staff member added');
      }

      Modal.close();
      if (onSave) onSave();
    });
  }, 50);
}

// ══════════════════════════════════════════════════════════════
// DEPARTMENT MANAGEMENT
// ══════════════════════════════════════════════════════════════
export function renderDepartments() {
  function render() {
    setPageContent(`
      <div class="page-container">
        <div class="page-header">
          <div>
            <h1 class="page-title">Departments</h1>
            <p class="page-subtitle">${departments.length} departments</p>
          </div>
          <button onclick="openDeptModal(null)" class="btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z"/>
            </svg>
            Add Department
          </button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          ${departments.map(d => `
            <div class="card-p hover:shadow-card-md transition-shadow cursor-pointer" onclick="openDeptModal(${d.id})">
              <div class="flex items-start justify-between mb-3">
                <div class="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center text-xl">🏥</div>
                <span class="badge ${d.status === 'active' ? 'badge-green' : 'badge-red'}">${d.status}</span>
              </div>
              <h3 class="font-bold text-slate-800 dark:text-white text-base mb-1">${escHtml(d.name)}</h3>
              <p class="text-xs text-slate-400 mb-3">Head: ${escHtml(d.head)}</p>
              <div class="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-700">
                <div class="text-center">
                  <p class="text-lg font-bold text-brand dark:text-primary-400">${d.staff_count}</p>
                  <p class="text-[10px] text-slate-400">Staff</p>
                </div>
                <div class="text-center">
                  <p class="text-lg font-bold text-emerald-600">${d.beds || '—'}</p>
                  <p class="text-[10px] text-slate-400">Beds</p>
                </div>
              </div>
            </div>`).join('')}
        </div>
      </div>`, [{ label: 'Departments' }]);

    window.openDeptModal = (id) => {
      const dept = id ? departments.find(d => d.id === id) : null;
      Modal.open({
        title: dept ? `Edit — ${escHtml(dept.name)}` : 'Add Department',
        size: 'md',
        content: `
          <form id="dept-form" class="space-y-4">
            <div class="form-group">
              <label class="form-label">Department Name <span class="text-red-500">*</span></label>
              <input type="text" id="d-name" class="form-input" placeholder="e.g. Cardiology" value="${escHtml(dept?.name || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Department Head</label>
              <input type="text" id="d-head" class="form-input" placeholder="Dr. Firstname Lastname" value="${escHtml(dept?.head || '')}">
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="form-group">
                <label class="form-label">Number of Beds</label>
                <input type="number" id="d-beds" class="form-input" min="0" value="${dept?.beds || 0}">
              </div>
              <div class="form-group">
                <label class="form-label">Status</label>
                <select id="d-status" class="form-select">
                  <option value="active" ${dept?.status === 'active' ? 'selected' : ''}>Active</option>
                  <option value="inactive" ${dept?.status === 'inactive' ? 'selected' : ''}>Inactive</option>
                </select>
              </div>
            </div>
          </form>`,
        footer: `
          <button class="btn-secondary" onclick="Modal.close()">Cancel</button>
          ${dept ? `<button class="btn-danger btn-sm mr-auto" onclick="removeDept(${dept.id})">Delete</button>` : ''}
          <button id="save-dept-btn" class="btn-primary">${dept ? 'Save Changes' : 'Create'}</button>`,
      });

      setTimeout(() => {
        document.getElementById('save-dept-btn')?.addEventListener('click', async () => {
          const name  = document.getElementById('d-name').value.trim();
          if (!name) { Toast.warning('Department name is required'); return; }

          const btn = document.getElementById('save-dept-btn');
          btn.disabled = true; btn.textContent = 'Saving…';
          await new Promise(r => setTimeout(r, 500));

          if (dept) {
            const idx = departments.findIndex(d => d.id === dept.id);
            if (idx !== -1) {
              departments[idx] = {
                ...departments[idx],
                name:   name,
                head:   document.getElementById('d-head').value.trim(),
                beds:   parseInt(document.getElementById('d-beds').value) || 0,
                status: document.getElementById('d-status').value,
              };
            }
            Toast.success('Department updated');
          } else {
            departments.push({
              id:          departments.length + 1,
              name,
              head:        document.getElementById('d-head').value.trim(),
              beds:        parseInt(document.getElementById('d-beds').value) || 0,
              status:      document.getElementById('d-status').value,
              staff_count: 0,
            });
            Toast.success('Department created');
          }

          Modal.close();
          render();
        });
      }, 50);
    };

    window.removeDept = (id) => {
      Modal.confirm({
        title: 'Delete Department',
        message: 'Delete this department? This cannot be undone.',
        confirmText: 'Delete',
        dangerMode: true,
        onConfirm: () => {
          const idx = departments.findIndex(d => d.id === id);
          if (idx !== -1) { departments.splice(idx, 1); Toast.success('Department deleted'); Modal.close(); render(); }
        },
      });
    };
  }

  render();
}

// ══════════════════════════════════════════════════════════════
// EMR
// ══════════════════════════════════════════════════════════════
export function renderEmr() {
  setPageContent(`
    <div class="page-container max-w-3xl">
      <div class="page-header">
        <div>
          <h1 class="page-title">Medical Records Entry</h1>
          <p class="page-subtitle">Record vitals, clinical notes, and diagnoses</p>
        </div>
        <button onclick="window.location.hash='/patients'" class="btn-secondary">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
            <path fill-rule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clip-rule="evenodd"/>
          </svg>
          Back to Patients
        </button>
      </div>

      <form id="emr-form" novalidate class="space-y-6">

        <!-- Patient & Appointment -->
        <div class="card-p">
          <h3 class="card-title mb-4">Patient & Appointment</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="form-group">
              <label class="form-label">Patient <span class="text-red-500">*</span></label>
              <select id="emr-patient" data-field="patient_id" class="form-select" required>
                <option value="">Select patient…</option>
                ${SAMPLE_PATIENTS.map(p => `<option value="${p.id}">${p.first_name} ${p.last_name} (${p.hospital_number})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Linked Appointment</label>
              <select id="emr-appt" class="form-select">
                <option value="">None / Walk-in</option>
                ${SAMPLE_APPOINTMENTS.map(a => `<option value="${a.id}">${a.date} ${a.time} — ${a.patient}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <!-- Vitals -->
        <div class="card-p">
          <h3 class="card-title mb-4">Vitals</h3>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div class="form-group">
              <label class="form-label text-xs">Temperature (°C)</label>
              <input type="number" id="temperature" class="form-input text-sm" placeholder="36.5" step="0.1" min="34" max="42">
            </div>
            <div class="form-group">
              <label class="form-label text-xs">Blood Pressure</label>
              <input type="text" id="blood_pressure" class="form-input text-sm" placeholder="120/80">
            </div>
            <div class="form-group">
              <label class="form-label text-xs">Pulse (bpm)</label>
              <input type="number" id="pulse" class="form-input text-sm" placeholder="72" min="40" max="200">
            </div>
            <div class="form-group">
              <label class="form-label text-xs">Resp. Rate (/min)</label>
              <input type="number" id="resp_rate" class="form-input text-sm" placeholder="16" min="10" max="60">
            </div>
            <div class="form-group">
              <label class="form-label text-xs">O₂ Saturation (%)</label>
              <input type="number" id="spo2" class="form-input text-sm" placeholder="98" min="70" max="100">
            </div>
            <div class="form-group">
              <label class="form-label text-xs">Weight (kg)</label>
              <input type="number" id="weight" class="form-input text-sm" placeholder="70" step="0.1">
            </div>
            <div class="form-group">
              <label class="form-label text-xs">Height (cm)</label>
              <input type="number" id="height" class="form-input text-sm" placeholder="175">
            </div>
            <div class="form-group">
              <label class="form-label text-xs">BMI (auto)</label>
              <input type="text" id="bmi" class="form-input text-sm bg-slate-50 dark:bg-slate-700" readonly placeholder="—">
            </div>
          </div>
        </div>

        <!-- Clinical Notes -->
        <div class="card-p">
          <h3 class="card-title mb-4">Clinical Notes</h3>
          <div class="space-y-4">
            <div class="form-group">
              <label class="form-label">Chief Complaint <span class="text-red-500">*</span></label>
              <textarea id="chief_complaint" data-field="chief_complaint" class="form-textarea" rows="2" placeholder="Patient's primary complaint in their own words" required></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">History of Presenting Illness</label>
              <textarea id="hpi" class="form-textarea" rows="3" placeholder="Onset, duration, character, associated symptoms…"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Examination Findings</label>
              <textarea id="exam" class="form-textarea" rows="3" placeholder="General and systemic examination findings…"></textarea>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="form-group">
                <label class="form-label">Diagnosis / Impression</label>
                <textarea id="diagnosis" class="form-textarea" rows="2" placeholder="Working or confirmed diagnosis…"></textarea>
              </div>
              <div class="form-group">
                <label class="form-label">Management Plan</label>
                <textarea id="plan" class="form-textarea" rows="2" placeholder="Treatment plan, investigations, referrals…"></textarea>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Prescriptions / Medications</label>
              <textarea id="prescriptions" class="form-textarea" rows="2" placeholder="Drug, dose, route, frequency, duration…"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Follow-up Plan</label>
              <input type="text" id="followup" class="form-input" placeholder="e.g. Review in 2 weeks">
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-3">
          <button type="button" onclick="window.location.hash='/patients'" class="btn-secondary">Cancel</button>
          <button type="submit" id="emr-submit" class="btn-primary btn-lg">
            <span id="emr-submit-text">Save Medical Record</span>
            <span id="emr-submit-spinner" class="spinner spinner-sm hidden"></span>
          </button>
        </div>
      </form>
    </div>`, [{ label: 'Medical Records', href: '#/emr' }, { label: 'New Entry' }]);

  // BMI auto-calculate
  function calcBmi() {
    const w = parseFloat(document.getElementById('weight')?.value);
    const h = parseFloat(document.getElementById('height')?.value) / 100;
    const bmiEl = document.getElementById('bmi');
    if (w && h && h > 0 && bmiEl) {
      bmiEl.value = (w / (h * h)).toFixed(1);
    }
  }

  document.getElementById('weight')?.addEventListener('input', calcBmi);
  document.getElementById('height')?.addEventListener('input', calcBmi);

  document.getElementById('emr-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const patientId = document.getElementById('emr-patient')?.value;
    const complaint = document.getElementById('chief_complaint')?.value.trim();

    if (!patientId) { Toast.warning('Please select a patient.'); return; }
    if (!complaint) { Toast.warning('Chief complaint is required.'); return; }

    document.getElementById('emr-submit').disabled = true;
    document.getElementById('emr-submit-text').textContent = 'Saving…';
    document.getElementById('emr-submit-spinner').classList.remove('hidden');

    await new Promise(r => setTimeout(r, 900));

    const patient = SAMPLE_PATIENTS.find(p => String(p.id) === String(patientId));
    Toast.success(`Medical record saved for ${patient?.first_name || 'patient'}`);
    window.location.hash = `/patients/${patientId}`;
  });
}
