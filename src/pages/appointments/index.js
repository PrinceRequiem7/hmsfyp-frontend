/**
 * Appointments Page — fully functional in demo mode.
 * Edits and cancellations update in-memory data and re-render the table.
 */
import { setPageContent } from '../../layouts/app-layout.js';
import { DataTable } from '../../components/data-table.js';
import { Modal } from '../../components/modal.js';
import { Toast } from '../../components/toast.js';
import { formatDate, appointmentStatusBadge, escHtml } from '../../utils/helpers.js';
import { SAMPLE_APPOINTMENTS, SAMPLE_PATIENTS, SAMPLE_DOCTORS } from '../../config/sample-data.js';
import { APPOINTMENT_TYPES } from '../../config/app.js';
import { Auth } from '../../js/auth.js';
import { validateForm, validators, applyFormErrors, clearFormErrors } from '../../utils/validation.js';

// Work on a mutable copy so changes persist during the session
let appointments = SAMPLE_APPOINTMENTS.map(a => ({ ...a }));

export function renderAppointments() {
  const canCreate = Auth.hasRole('admin', 'receptionist');
  let table;

  setPageContent(`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Appointments</h1>
          <p class="page-subtitle" id="appt-count">${appointments.length} appointments total</p>
        </div>
        ${canCreate ? `<button id="new-appt-btn" class="btn-primary">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z"/>
          </svg>
          Book Appointment
        </button>` : ''}
      </div>

      <!-- Status chips -->
      <div class="flex flex-wrap gap-2 mb-5" id="status-chips"></div>

      <div class="card-p">
        <div id="appt-table"></div>
      </div>
    </div>`, [{ label: 'Appointments' }]);

  function renderChips() {
    const chips = document.getElementById('status-chips');
    if (!chips) return;
    const counts = {};
    appointments.forEach(a => { counts[a.status] = (counts[a.status] || 0) + 1; });
    chips.innerHTML = Object.entries(counts).map(([s, n]) =>
      `<span class="badge ${appointmentStatusBadge(s)} cursor-default">${s} (${n})</span>`
    ).join('');
  }

  function renderTable() {
    renderChips();
    const count = document.getElementById('appt-count');
    if (count) count.textContent = `${appointments.length} appointments total`;

    table = new DataTable({
      container: '#appt-table',
      columns: [
        { key: 'date', label: 'Date & Time', render: (v, row) => `
          <div>
            <p class="font-semibold">${formatDate(v)}</p>
            <p class="text-xs text-slate-400">${row.time}</p>
          </div>` },
        { key: 'patient', label: 'Patient', render: (v, row) => `
          <div>
            <p class="font-semibold text-sm">${escHtml(v)}</p>
            <p class="font-mono text-xs text-slate-400">${row.hospital_number}</p>
          </div>` },
        { key: 'doctor', label: 'Doctor', render: (v, row) => `
          <div>
            <p class="text-sm">${escHtml(v)}</p>
            <p class="text-xs text-slate-400">${row.department}</p>
          </div>` },
        { key: 'type', label: 'Type', render: v => `<span class="badge badge-slate">${v}</span>` },
        { key: 'status', label: 'Status', render: v => `<span class="badge ${appointmentStatusBadge(v)}">${v}</span>` },
      ],
      data: appointments,
      actions: (row) => `
        <div class="flex items-center justify-end gap-1">
          ${row.status !== 'cancelled' && row.status !== 'completed' ? `
            <button class="btn-ghost btn-sm" onclick="event.stopPropagation();openEditAppt(${row.id})">Edit</button>
            <button class="btn-danger btn-sm" onclick="event.stopPropagation();cancelAppt(${row.id})">Cancel</button>
          ` : `<span class="text-xs text-slate-400 italic">${row.status}</span>`}
        </div>`,
    });
  }

  renderTable();

  document.getElementById('new-appt-btn')?.addEventListener('click', () => openBookingModal(renderTable));

  window.openEditAppt = (id) => {
    const appt = appointments.find(a => a.id === id);
    if (!appt) return;

    Modal.open({
      title: `Edit Appointment — ${escHtml(appt.patient)}`,
      size: 'md',
      content: `
        <div class="space-y-4">
          <div class="form-group">
            <label class="form-label">Status</label>
            <select id="edit-status" class="form-select">
              ${['scheduled','confirmed','in-progress','completed','cancelled','no-show'].map(s =>
                `<option value="${s}" ${appt.status === s ? 'selected' : ''}>${s}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Date</label>
            <input type="date" id="edit-date" class="form-input" value="${appt.date}">
          </div>
          <div class="form-group">
            <label class="form-label">Time</label>
            <select id="edit-time" class="form-select">
              ${['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','13:00','14:00','15:00','16:00'].map(t =>
                `<option value="${t}" ${appt.time === t ? 'selected' : ''}>${t}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Type</label>
            <select id="edit-type" class="form-select">
              ${APPOINTMENT_TYPES.map(t =>
                `<option value="${t}" ${appt.type === t ? 'selected' : ''}>${t}</option>`
              ).join('')}
            </select>
          </div>
        </div>`,
      footer: `
        <button class="btn-secondary" onclick="Modal.close()">Cancel</button>
        <button id="save-appt-btn" class="btn-primary">Save Changes</button>`,
    });

    setTimeout(() => {
      document.getElementById('save-appt-btn')?.addEventListener('click', () => {
        const idx = appointments.findIndex(a => a.id === id);
        if (idx === -1) return;
        appointments[idx].status = document.getElementById('edit-status').value;
        appointments[idx].date   = document.getElementById('edit-date').value;
        appointments[idx].time   = document.getElementById('edit-time').value;
        appointments[idx].type   = document.getElementById('edit-type').value;
        Modal.close();
        Toast.success('Appointment updated successfully');
        renderTable();
      });
    }, 50);
  };

  window.cancelAppt = (id) => {
    Modal.confirm({
      title: 'Cancel Appointment',
      message: 'Are you sure you want to cancel this appointment?',
      confirmText: 'Yes, Cancel It',
      dangerMode: true,
      onConfirm: () => {
        const idx = appointments.findIndex(a => a.id === id);
        if (idx !== -1) {
          appointments[idx].status = 'cancelled';
          Toast.success('Appointment cancelled');
          renderTable();
        }
      },
    });
  };
}

function openBookingModal(onSave) {
  Modal.open({
    title: 'Book New Appointment',
    size: 'lg',
    content: `
      <form id="appt-form" novalidate class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="form-group">
            <label class="form-label">Patient <span class="text-red-500">*</span></label>
            <select id="appt-patient" data-field="patient_id" class="form-select" required>
              <option value="">Select patient…</option>
              ${SAMPLE_PATIENTS.map(p => `<option value="${p.id}">${p.first_name} ${p.last_name} (${p.hospital_number})</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Doctor <span class="text-red-500">*</span></label>
            <select id="appt-doctor" data-field="doctor_id" class="form-select" required>
              <option value="">Select doctor…</option>
              ${SAMPLE_DOCTORS.map(d => `<option value="${d.id}">${d.name} · ${d.specialisation}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Date <span class="text-red-500">*</span></label>
            <input type="date" id="appt-date" data-field="date" class="form-input" min="${new Date().toISOString().split('T')[0]}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Time <span class="text-red-500">*</span></label>
            <select id="appt-time" data-field="time" class="form-select" required>
              <option value="">Select time…</option>
              ${['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','13:00','14:00','15:00','16:00'].map(t => `<option value="${t}">${t}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Type <span class="text-red-500">*</span></label>
            <select id="appt-type" data-field="type" class="form-select" required>
              <option value="">Select type…</option>
              ${APPOINTMENT_TYPES.map(t => `<option value="${t}">${t}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Notes</label>
          <textarea id="appt-notes" class="form-textarea" rows="2" placeholder="Optional notes"></textarea>
        </div>
      </form>`,
    footer: `
      <button class="btn-secondary" onclick="Modal.close()">Cancel</button>
      <button id="confirm-appt-btn" class="btn-primary">Confirm Booking</button>`,
  });

  setTimeout(() => {
    document.getElementById('confirm-appt-btn')?.addEventListener('click', async () => {
      const form = document.getElementById('appt-form');
      const data = {
        patient_id: document.getElementById('appt-patient')?.value,
        doctor_id:  document.getElementById('appt-doctor')?.value,
        date:       document.getElementById('appt-date')?.value,
        time:       document.getElementById('appt-time')?.value,
        type:       document.getElementById('appt-type')?.value,
      };
      clearFormErrors(form);
      const { valid, errors } = validateForm(data, {
        patient_id: [validators.required],
        doctor_id:  [validators.required],
        date:       [validators.required],
        time:       [validators.required],
        type:       [validators.required],
      });
      if (!valid) { applyFormErrors(form, errors); return; }

      const btn = document.getElementById('confirm-appt-btn');
      btn.disabled = true; btn.textContent = 'Booking…';
      await new Promise(r => setTimeout(r, 600));

      const patient = SAMPLE_PATIENTS.find(p => p.id === parseInt(data.patient_id));
      const doctor  = SAMPLE_DOCTORS.find(d => d.id === parseInt(data.doctor_id));
      const newAppt = {
        id:              appointments.length + 1,
        patient:         `${patient.first_name} ${patient.last_name}`,
        hospital_number: patient.hospital_number,
        doctor:          doctor.name,
        department:      doctor.specialisation,
        date:            data.date,
        time:            data.time,
        type:            data.type,
        status:          'scheduled',
      };
      appointments.push(newAppt);
      Modal.close();
      Toast.success('Appointment booked successfully');
      if (onSave) onSave();
    });
  }, 50);
}
