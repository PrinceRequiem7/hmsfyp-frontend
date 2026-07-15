/**
 * Doctors Management — fully functional in demo mode.
 */
import { setPageContent } from '../../layouts/app-layout.js';
import { DataTable } from '../../components/data-table.js';
import { Modal } from '../../components/modal.js';
import { Toast } from '../../components/toast.js';
import { escHtml, formatCurrency } from '../../utils/helpers.js';
import { SAMPLE_DOCTORS } from '../../config/sample-data.js';
import { validateForm, validators, applyFormErrors, clearFormErrors } from '../../utils/validation.js';

// Mutable in-memory copy
let doctors = SAMPLE_DOCTORS.map(d => ({ ...d }));

const DEPARTMENTS = ['Cardiology','Paediatrics','General Surgery','Obstetrics & Gynaecology','Internal Medicine','Pharmacy','Medical Records','Emergency'];

export function renderDoctors() {
  function render() {
    setPageContent(`
      <div class="page-container">
        <div class="page-header">
          <div>
            <h1 class="page-title">Doctors</h1>
            <p class="page-subtitle">${doctors.length} registered doctors</p>
          </div>
          <button id="add-doctor-btn" class="btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z"/>
            </svg>
            Add Doctor
          </button>
        </div>

        <!-- Summary cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div class="card-p text-center">
            <p class="text-2xl font-bold text-brand dark:text-primary-400">${doctors.length}</p>
            <p class="text-xs text-slate-400 mt-1">Total Doctors</p>
          </div>
          <div class="card-p text-center">
            <p class="text-2xl font-bold text-emerald-600">${doctors.filter(d => d.status === 'active').length}</p>
            <p class="text-xs text-slate-400 mt-1">Active</p>
          </div>
          <div class="card-p text-center">
            <p class="text-2xl font-bold text-purple-600">${[...new Set(doctors.map(d => d.department))].length}</p>
            <p class="text-xs text-slate-400 mt-1">Departments</p>
          </div>
          <div class="card-p text-center">
            <p class="text-2xl font-bold text-amber-600">${doctors.reduce((s,d) => s + (d.patients||0), 0)}</p>
            <p class="text-xs text-slate-400 mt-1">Patients Seen</p>
          </div>
        </div>

        <div class="card-p">
          <div id="doctors-table"></div>
        </div>
      </div>`, [{ label: 'Doctors' }]);

    new DataTable({
      container: '#doctors-table',
      columns: [
        { key: 'name', label: 'Doctor', render: (v, row) => `
          <div class="flex items-center gap-3">
            <div class="avatar avatar-sm bg-purple-500">${v.replace('Dr. ','').split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
            <div>
              <p class="font-semibold text-sm text-slate-800 dark:text-white">${escHtml(v)}</p>
              <p class="text-xs text-slate-400 font-mono">${escHtml(row.license_number)}</p>
            </div>
          </div>` },
        { key: 'specialisation', label: 'Specialisation' },
        { key: 'department',     label: 'Department', render: v => `<span class="badge badge-purple">${v}</span>` },
        { key: 'consultation_fee', label: 'Fee', render: v => `<span class="font-medium">${formatCurrency(v)}</span>` },
        { key: 'patients',       label: 'Patients', render: v => `<span class="font-semibold text-brand dark:text-primary-400">${v || 0}</span>` },
        { key: 'status',         label: 'Status', render: v => `<span class="badge ${v === 'active' ? 'badge-green' : v === 'on-leave' ? 'badge-amber' : 'badge-red'}">${v}</span>` },
      ],
      data: doctors,
      actions: (row) => `
        <div class="flex items-center justify-end gap-1">
          <button class="btn-ghost btn-sm" onclick="event.stopPropagation();editDoctor(${row.id})">Edit</button>
          <button class="btn-danger btn-sm" onclick="event.stopPropagation();removeDoctor(${row.id})">Remove</button>
        </div>`,
    });

    document.getElementById('add-doctor-btn')?.addEventListener('click', () => openDoctorModal(null, render));

    window.editDoctor = (id) => {
      const doc = doctors.find(d => d.id === id);
      if (doc) openDoctorModal(doc, render);
    };

    window.removeDoctor = (id) => {
      const doc = doctors.find(d => d.id === id);
      Modal.confirm({
        title: 'Remove Doctor',
        message: `Remove ${escHtml(doc?.name || 'this doctor')} from the system?`,
        confirmText: 'Remove',
        dangerMode: true,
        onConfirm: () => {
          const idx = doctors.findIndex(d => d.id === id);
          if (idx !== -1) { doctors.splice(idx, 1); Toast.success('Doctor removed'); render(); }
        },
      });
    };
  }

  render();
}

function openDoctorModal(existing, onSave) {
  const isEdit = !!existing;
  Modal.open({
    title: isEdit ? `Edit — ${escHtml(existing.name)}` : 'Add New Doctor',
    size: 'lg',
    content: `
      <form id="doctor-form" novalidate class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="form-group col-span-2">
            <label class="form-label">Full Name (with title) <span class="text-red-500">*</span></label>
            <input type="text" id="doc-name" data-field="name" class="form-input" placeholder="Dr. Firstname Lastname" value="${escHtml(existing?.name || '')}" required>
          </div>
          <div class="form-group">
            <label class="form-label">MDCN License Number <span class="text-red-500">*</span></label>
            <input type="text" id="doc-license" data-field="license_number" class="form-input" placeholder="MDCN-2020-001234" value="${escHtml(existing?.license_number || '')}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Specialisation <span class="text-red-500">*</span></label>
            <input type="text" id="doc-spec" data-field="specialisation" class="form-input" placeholder="e.g. Cardiology" value="${escHtml(existing?.specialisation || '')}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Department <span class="text-red-500">*</span></label>
            <select id="doc-dept" data-field="department" class="form-select" required>
              <option value="">Select department…</option>
              ${DEPARTMENTS.map(d => `<option value="${d}" ${existing?.department === d ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Consultation Fee (₦) <span class="text-red-500">*</span></label>
            <input type="number" id="doc-fee" data-field="consultation_fee" class="form-input" placeholder="15000" value="${existing?.consultation_fee || ''}" min="0" required>
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select id="doc-status" class="form-select">
              <option value="active"   ${existing?.status === 'active'   ? 'selected' : ''}>Active</option>
              <option value="inactive" ${existing?.status === 'inactive' ? 'selected' : ''}>Inactive</option>
              <option value="on-leave" ${existing?.status === 'on-leave' ? 'selected' : ''}>On Leave</option>
            </select>
          </div>
        </div>
      </form>`,
    footer: `
      <button class="btn-secondary" onclick="Modal.close()">Cancel</button>
      <button id="save-doctor-btn" class="btn-primary">${isEdit ? 'Save Changes' : 'Add Doctor'}</button>`,
  });

  setTimeout(() => {
    document.getElementById('save-doctor-btn')?.addEventListener('click', async () => {
      const form = document.getElementById('doctor-form');
      const data = {
        name:             document.getElementById('doc-name').value.trim(),
        license_number:   document.getElementById('doc-license').value.trim(),
        specialisation:   document.getElementById('doc-spec').value.trim(),
        department:       document.getElementById('doc-dept').value,
        consultation_fee: parseFloat(document.getElementById('doc-fee').value) || 0,
        status:           document.getElementById('doc-status').value,
      };

      clearFormErrors(form);
      const { valid, errors } = validateForm(data, {
        name:           [validators.required, validators.minLength(5)],
        license_number: [validators.required],
        specialisation: [validators.required],
        department:     [validators.required],
        consultation_fee: [validators.required],
      });
      if (!valid) { applyFormErrors(form, errors); return; }

      const btn = document.getElementById('save-doctor-btn');
      btn.disabled = true; btn.textContent = 'Saving…';
      await new Promise(r => setTimeout(r, 700));

      if (isEdit) {
        const idx = doctors.findIndex(d => d.id === existing.id);
        if (idx !== -1) doctors[idx] = { ...doctors[idx], ...data };
        Toast.success('Doctor updated');
      } else {
        doctors.push({ id: doctors.length + 1, ...data, patients: 0 });
        Toast.success('Doctor added');
      }

      Modal.close();
      if (onSave) onSave();
    });
  }, 50);
}
