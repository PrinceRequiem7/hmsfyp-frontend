/**
 * Patients List Page — fully functional in demo mode.
 * Uses a shared in-memory store so newly registered patients appear here.
 */
import { setPageContent } from '../../layouts/app-layout.js';
import { DataTable } from '../../components/data-table.js';
import { Modal } from '../../components/modal.js';
import { Toast } from '../../components/toast.js';
import { formatDate, calcAge, escHtml } from '../../utils/helpers.js';
import { SAMPLE_PATIENTS } from '../../config/sample-data.js';
import { Auth } from '../../js/auth.js';
import { BLOOD_GROUPS, GENOTYPES, GENDERS } from '../../config/app.js';
import { validateForm, validators, applyFormErrors, clearFormErrors } from '../../utils/validation.js';

// Shared mutable store — imported by register.js too
export const patientStore = SAMPLE_PATIENTS.map(p => ({ ...p }));

export function renderPatientList() {
  const canCreate = Auth.hasRole('admin', 'receptionist');
  const canEdit   = Auth.hasRole('admin', 'receptionist');

  function render() {
    setPageContent(`
      <div class="page-container">
        <div class="page-header">
          <div>
            <h1 class="page-title">Patients</h1>
            <p class="page-subtitle" id="patient-count">${patientStore.length} registered patients</p>
          </div>
          ${canCreate ? `<button onclick="window.location.hash='/patients/register'" class="btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z"/>
            </svg>
            Register Patient
          </button>` : ''}
        </div>
        <div class="card-p">
          <div id="patient-table"></div>
        </div>
      </div>`, [{ label: 'Patients' }]);

    new DataTable({
      container: '#patient-table',
      columns: [
        { key: 'hospital_number', label: 'Hospital No.', render: v => `<span class="font-mono text-xs text-brand dark:text-primary-400">${v}</span>` },
        { key: 'last_name', label: 'Patient Name', render: (v, row) => `
          <div class="flex items-center gap-3">
            <div class="avatar avatar-sm bg-brand/80">${(row.first_name[0] + row.last_name[0]).toUpperCase()}</div>
            <div>
              <p class="font-semibold text-slate-800 dark:text-white text-sm">${escHtml(row.first_name)} ${escHtml(row.last_name)}</p>
              <p class="text-xs text-slate-400">${row.gender}</p>
            </div>
          </div>` },
        { key: 'date_of_birth', label: 'Age / DOB', render: v => `
          <div>
            <p class="text-sm font-medium">${calcAge(v)} yrs</p>
            <p class="text-xs text-slate-400">${formatDate(v)}</p>
          </div>` },
        { key: 'phone',       label: 'Phone' },
        { key: 'blood_group', label: 'Blood Group', render: v => v ? `<span class="badge badge-red">${v}</span>` : '—' },
        { key: 'status',      label: 'Status', render: v => `<span class="badge ${v === 'active' ? 'badge-green' : 'badge-slate'}">${v}</span>` },
        { key: 'created_at',  label: 'Registered', render: v => formatDate(v) },
      ],
      data: patientStore,
      onRowClick: (row) => { window.location.hash = `/patients/${row.id}`; },
      actions: (row) => `
        <div class="flex items-center justify-end gap-1">
          <button class="btn-ghost btn-icon-sm" onclick="event.stopPropagation();window.location.hash='/patients/${row.id}'" title="View profile">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
              <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"/>
              <path fill-rule="evenodd" d="M.664 10.59a1.651 1.651 0 010-1.186A10.004 10.004 0 0110 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0110 17c-4.257 0-7.893-2.66-9.336-6.41zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd"/>
            </svg>
          </button>
          <button class="btn-ghost btn-icon-sm" onclick="event.stopPropagation();window.location.hash='/patients/${row.id}/documents'" title="Documents">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
              <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/>
            </svg>
          </button>
          ${canEdit ? `
          <button class="btn-ghost btn-icon-sm text-amber-500" onclick="event.stopPropagation();editPatient(${row.id})" title="Edit">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
              <path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z"/>
              <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z"/>
            </svg>
          </button>
          <button class="btn-ghost btn-icon-sm text-red-400" onclick="event.stopPropagation();deletePatient(${row.id})" title="Delete">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
              <path fill-rule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 11.25a.75.75 0 01.75.75v2a.75.75 0 01-1.5 0v-2a.75.75 0 01.75-.75zm-2.5.75a.75.75 0 00-1.5 0v2a.75.75 0 001.5 0v-2zm5-1.5a.75.75 0 01.75.75v2a.75.75 0 01-1.5 0v-2a.75.75 0 01.75-.75z" clip-rule="evenodd"/>
            </svg>
          </button>` : ''}
        </div>`,
    });

    window.editPatient = (id) => openEditModal(id, render);
    window.deletePatient = (id) => {
      const p = patientStore.find(x => x.id === id);
      Modal.confirm({
        title: 'Delete Patient',
        message: `Delete ${escHtml(p?.first_name)} ${escHtml(p?.last_name)}'s record? This is a soft delete and can be recovered.`,
        confirmText: 'Delete',
        dangerMode: true,
        onConfirm: () => {
          const idx = patientStore.findIndex(x => x.id === id);
          if (idx !== -1) { patientStore.splice(idx, 1); Toast.success('Patient record deleted'); render(); }
        },
      });
    };
  }

  render();
}

function openEditModal(id, onSave) {
  const p = patientStore.find(x => x.id === id);
  if (!p) return;

  Modal.open({
    title: `Edit — ${escHtml(p.first_name)} ${escHtml(p.last_name)}`,
    size: 'lg',
    content: `
      <form id="edit-patient-form" novalidate class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="form-group">
            <label class="form-label">First Name <span class="text-red-500">*</span></label>
            <input type="text" id="ep-first" data-field="first_name" class="form-input" value="${escHtml(p.first_name)}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Last Name <span class="text-red-500">*</span></label>
            <input type="text" id="ep-last" data-field="last_name" class="form-input" value="${escHtml(p.last_name)}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Date of Birth <span class="text-red-500">*</span></label>
            <input type="date" id="ep-dob" data-field="date_of_birth" class="form-input" value="${p.date_of_birth}" max="${new Date().toISOString().split('T')[0]}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Gender <span class="text-red-500">*</span></label>
            <select id="ep-gender" data-field="gender" class="form-select" required>
              ${GENDERS.map(g => `<option value="${g}" ${p.gender === g ? 'selected' : ''}>${g}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Phone <span class="text-red-500">*</span></label>
            <input type="tel" id="ep-phone" data-field="phone" class="form-input" value="${escHtml(p.phone)}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Blood Group</label>
            <select id="ep-blood" class="form-select">
              <option value="">Unknown</option>
              ${BLOOD_GROUPS.map(b => `<option value="${b}" ${p.blood_group === b ? 'selected' : ''}>${b}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Genotype</label>
            <select id="ep-geno" class="form-select">
              <option value="">Unknown</option>
              ${GENOTYPES.map(g => `<option value="${g}" ${p.genotype === g ? 'selected' : ''}>${g}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select id="ep-status" class="form-select">
              <option value="active"   ${p.status === 'active'   ? 'selected' : ''}>Active</option>
              <option value="inactive" ${p.status === 'inactive' ? 'selected' : ''}>Inactive</option>
            </select>
          </div>
          <div class="form-group col-span-2">
            <label class="form-label">Address</label>
            <textarea id="ep-address" class="form-textarea" rows="2">${escHtml(p.address || '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">HMO Provider</label>
            <input type="text" id="ep-hmo" class="form-input" value="${escHtml(p.hmo_name || '')}">
          </div>
          <div class="form-group">
            <label class="form-label">HMO Number</label>
            <input type="text" id="ep-hmo-num" class="form-input" value="${escHtml(p.hmo_number || '')}">
          </div>
          <div class="form-group">
            <label class="form-label">Next of Kin</label>
            <input type="text" id="ep-nok" class="form-input" value="${escHtml(p.next_of_kin_name || '')}">
          </div>
          <div class="form-group">
            <label class="form-label">Next of Kin Phone</label>
            <input type="tel" id="ep-nok-phone" class="form-input" value="${escHtml(p.next_of_kin_phone || '')}">
          </div>
        </div>
      </form>`,
    footer: `
      <button class="btn-secondary" onclick="Modal.close()">Cancel</button>
      <button id="save-patient-btn" class="btn-primary">Save Changes</button>`,
  });

  setTimeout(() => {
    document.getElementById('save-patient-btn')?.addEventListener('click', async () => {
      const form = document.getElementById('edit-patient-form');
      const data = {
        first_name:    document.getElementById('ep-first').value.trim(),
        last_name:     document.getElementById('ep-last').value.trim(),
        date_of_birth: document.getElementById('ep-dob').value,
        gender:        document.getElementById('ep-gender').value,
        phone:         document.getElementById('ep-phone').value.trim(),
      };

      clearFormErrors(form);
      const { valid, errors } = validateForm(data, {
        first_name:    [validators.required, validators.minLength(2)],
        last_name:     [validators.required, validators.minLength(2)],
        date_of_birth: [validators.required],
        gender:        [validators.required],
        phone:         [validators.required, validators.phone],
      });
      if (!valid) { applyFormErrors(form, errors); return; }

      const btn = document.getElementById('save-patient-btn');
      btn.disabled = true; btn.textContent = 'Saving…';
      await new Promise(r => setTimeout(r, 700));

      const idx = patientStore.findIndex(x => x.id === id);
      if (idx !== -1) {
        patientStore[idx] = {
          ...patientStore[idx],
          ...data,
          blood_group:        document.getElementById('ep-blood').value || null,
          genotype:           document.getElementById('ep-geno').value || null,
          status:             document.getElementById('ep-status').value,
          address:            document.getElementById('ep-address').value.trim(),
          hmo_name:           document.getElementById('ep-hmo').value.trim() || null,
          hmo_number:         document.getElementById('ep-hmo-num').value.trim() || null,
          next_of_kin_name:   document.getElementById('ep-nok').value.trim() || null,
          next_of_kin_phone:  document.getElementById('ep-nok-phone').value.trim() || null,
        };
      }

      Modal.close();
      Toast.success(`${data.first_name} ${data.last_name}'s record updated`);
      if (onSave) onSave();
    });
  }, 50);
}
