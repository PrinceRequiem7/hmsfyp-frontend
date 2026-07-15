/**
 * Patient Profile — tabbed view, fully functional in demo mode.
 * Edit navigates to the list page edit modal. Documents open real preview modal.
 */
import { setPageContent } from '../../layouts/app-layout.js';
import { Modal } from '../../components/modal.js';
import { Toast } from '../../components/toast.js';
import { formatDate, calcAge, formatCurrency, appointmentStatusBadge, billingStatusBadge, docCategoryColor, formatDateTime, formatFileSize, escHtml } from '../../utils/helpers.js';
import { SAMPLE_APPOINTMENTS, SAMPLE_DOCUMENTS, SAMPLE_BILLING } from '../../config/sample-data.js';
import { Auth } from '../../js/auth.js';
import { patientStore } from './list.js';

export function renderPatientProfile({ id }) {
  const patient = patientStore.find(p => String(p.id) === String(id)) || patientStore[0];
  const fullName = `${patient.first_name} ${patient.last_name}`;
  const appointments = SAMPLE_APPOINTMENTS.filter(a => a.patient === fullName);
  const documents    = SAMPLE_DOCUMENTS.filter(d => d.patient_id === patient.id);
  const billing      = SAMPLE_BILLING.filter(b => b.patient === fullName);
  const initials     = (patient.first_name[0] + patient.last_name[0]).toUpperCase();

  setPageContent(`
    <div class="page-container max-w-6xl">
      <!-- Header card -->
      <div class="card-p mb-6">
        <div class="flex flex-col sm:flex-row gap-5 items-start">
          <div class="avatar avatar-xl bg-brand text-2xl flex-shrink-0">${initials}</div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escHtml(fullName)}</h1>
                <p class="text-sm text-slate-500 mt-0.5">
                  <span class="font-mono">${patient.hospital_number}</span> · ${patient.gender} · ${calcAge(patient.date_of_birth)} years old
                </p>
              </div>
              <div class="flex gap-2 flex-wrap">
                ${Auth.hasRole('admin','receptionist') ? `
                  <button id="edit-patient-btn" class="btn-secondary btn-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-3.5 h-3.5">
                      <path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z"/>
                    </svg>
                    Edit Patient
                  </button>` : ''}
                <span class="badge ${patient.status === 'active' ? 'badge-green' : 'badge-slate'} self-center">${patient.status}</span>
              </div>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
              ${[
                ['Phone',       patient.phone],
                ['Blood Group', patient.blood_group || 'Unknown'],
                ['Date of Birth', formatDate(patient.date_of_birth)],
                ['Registered',  formatDate(patient.created_at)],
              ].map(([l,v]) => `
                <div>
                  <p class="text-xs text-slate-400">${l}</p>
                  <p class="text-sm font-semibold text-slate-800 dark:text-white mt-0.5">${v}</p>
                </div>`).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs" id="profile-tabs">
        <button class="tab-btn active" data-tab="demographics">Demographics</button>
        <button class="tab-btn" data-tab="appointments">Appointments (${appointments.length})</button>
        <button class="tab-btn" data-tab="emr">Medical Records</button>
        <button class="tab-btn" data-tab="documents">Documents (${documents.length})</button>
        ${Auth.hasRole('admin','receptionist','doctor') ? `<button class="tab-btn" data-tab="billing">Billing (${billing.length})</button>` : ''}
      </div>

      <div id="tab-panel"></div>
    </div>`,
    [{ label: 'Patients', href: '#/patients' }, { label: fullName }]
  );

  // Edit patient button
  document.getElementById('edit-patient-btn')?.addEventListener('click', () => {
    // Navigate to list and trigger edit modal
    window.location.hash = '/patients';
    setTimeout(() => {
      if (window.editPatient) window.editPatient(patient.id);
    }, 300);
  });

  function showTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    const panel = document.getElementById('tab-panel');

    if (tab === 'demographics') {
      panel.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="card-p">
            <h3 class="card-title mb-4">Personal Details</h3>
            <dl class="space-y-0">
              ${[
                ['Full Name',    fullName],
                ['Date of Birth',formatDate(patient.date_of_birth)],
                ['Age',          `${calcAge(patient.date_of_birth)} years`],
                ['Gender',       patient.gender],
                ['Blood Group',  patient.blood_group || '—'],
                ['Genotype',     patient.genotype    || '—'],
              ].map(([k,v]) => `
                <div class="flex justify-between py-2.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <dt class="text-sm text-slate-500">${k}</dt>
                  <dd class="text-sm font-medium text-slate-800 dark:text-white">${v}</dd>
                </div>`).join('')}
            </dl>
          </div>
          <div class="card-p">
            <h3 class="card-title mb-4">Contact & Insurance</h3>
            <dl class="space-y-0">
              ${[
                ['Phone',        patient.phone],
                ['Email',        patient.email || '—'],
                ['Address',      patient.address || '15 Adeola Odeku St, VI, Lagos'],
                ['HMO Provider', patient.hmo_name   || '—'],
                ['HMO Number',   patient.hmo_number || '—'],
                ['Next of Kin',  patient.next_of_kin_name  || '—'],
                ['NOK Phone',    patient.next_of_kin_phone || '—'],
              ].map(([k,v]) => `
                <div class="flex justify-between py-2.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <dt class="text-sm text-slate-500">${k}</dt>
                  <dd class="text-sm font-medium text-slate-800 dark:text-white text-right max-w-[60%] truncate" title="${v}">${v}</dd>
                </div>`).join('')}
            </dl>
          </div>
        </div>`;
    }

    else if (tab === 'appointments') {
      panel.innerHTML = `
        <div class="card-p">
          <div class="card-header">
            <h3 class="card-title">Appointment History</h3>
            ${Auth.hasRole('admin','receptionist') ? `<button onclick="window.location.hash='/appointments'" class="btn-primary btn-sm">Book New</button>` : ''}
          </div>
          ${appointments.length === 0
            ? `<div class="empty-state py-12">
                <svg class="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                <p class="empty-state-title">No appointments yet</p>
                <p class="empty-state-desc">No appointment history found for this patient.</p>
              </div>`
            : `<div class="data-table-wrap"><table class="data-table">
                <thead><tr><th>Date & Time</th><th>Doctor</th><th>Type</th><th>Status</th></tr></thead>
                <tbody>
                  ${appointments.map(a => `<tr>
                    <td><p class="font-medium">${formatDate(a.date)}</p><p class="text-xs text-slate-400">${a.time}</p></td>
                    <td><p class="text-sm">${escHtml(a.doctor)}</p><p class="text-xs text-slate-400">${a.department}</p></td>
                    <td><span class="badge badge-slate">${a.type}</span></td>
                    <td><span class="badge ${appointmentStatusBadge(a.status)}">${a.status}</span></td>
                  </tr>`).join('')}
                </tbody>
              </table></div>`}
        </div>`;
    }

    else if (tab === 'emr') {
      panel.innerHTML = `
        <div class="card-p">
          <div class="card-header">
            <h3 class="card-title">Medical Records</h3>
            ${Auth.hasRole('admin','doctor','nurse') ? `<button onclick="window.location.hash='/emr'" class="btn-primary btn-sm">New Entry</button>` : ''}
          </div>
          <div class="empty-state py-12">
            <svg class="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            <p class="empty-state-title">No EMR entries yet</p>
            <p class="empty-state-desc">Medical history entries will appear here once recorded by a clinician.</p>
          </div>
        </div>`;
    }

    else if (tab === 'documents') {
      const canUpload = Auth.hasRole('admin','doctor','records_officer');
      panel.innerHTML = `
        <div class="card-p">
          <div class="card-header">
            <h3 class="card-title">Medical Documents (${documents.length})</h3>
            ${canUpload ? `<button onclick="window.location.hash='/patients/${patient.id}/documents'" class="btn-primary btn-sm">Upload / View All</button>` : ''}
          </div>
          ${documents.length === 0
            ? `<div class="empty-state py-12">
                <svg class="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                <p class="empty-state-title">No documents</p>
              </div>`
            : `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                ${documents.map(d => `
                  <div class="border border-slate-200 dark:border-slate-700 rounded-2xl p-4 hover:shadow-card-md transition-shadow cursor-pointer group"
                       onclick="previewDocInProfile(${d.id})">
                    <div class="flex items-start gap-3 mb-3">
                      <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${docCategoryColor(d.category)}">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-5 h-5">
                          <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clip-rule="evenodd"/>
                        </svg>
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-semibold text-slate-800 dark:text-white truncate">${escHtml(d.title)}</p>
                        <span class="text-[10px] px-1.5 py-0.5 rounded-md ${docCategoryColor(d.category)} mt-0.5 inline-block">${d.category}</span>
                      </div>
                    </div>
                    <div class="pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                      <div>
                        <p class="text-[10px] text-slate-400">${formatDateTime(d.uploaded_at)}</p>
                        <p class="text-[10px] text-slate-400">${formatFileSize(d.file_size)}</p>
                      </div>
                      <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="event.stopPropagation();previewDocInProfile(${d.id})" class="btn-ghost btn-icon-sm" title="Preview">👁</button>
                        <button onclick="event.stopPropagation();Toast.info('Download: connect backend for real file')" class="btn-ghost btn-icon-sm" title="Download">⬇️</button>
                      </div>
                    </div>
                  </div>`).join('')}
              </div>`}
        </div>`;

      window.previewDocInProfile = (docId) => {
        const doc = SAMPLE_DOCUMENTS.find(d => d.id === docId);
        if (!doc) return;
        Modal.open({
          title: escHtml(doc.title),
          size: 'lg',
          content: `
            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-4 text-sm">
                ${[
                  ['Category',    doc.category],
                  ['Uploaded by', doc.uploaded_by],
                  ['Date',        formatDateTime(doc.uploaded_at)],
                  ['File Size',   formatFileSize(doc.file_size)],
                  ['File Type',   doc.mime_type === 'application/pdf' ? 'PDF Document' : 'Image File'],
                ].map(([k,v]) => `<div><p class="text-xs text-slate-400">${k}</p><p class="font-medium text-slate-800 dark:text-white mt-0.5">${v}</p></div>`).join('')}
              </div>
              <div class="rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-700 flex flex-col items-center justify-center" style="min-height:220px">
                <div class="w-20 h-20 rounded-2xl ${docCategoryColor(doc.category)} flex items-center justify-center mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="currentColor" class="w-10 h-10 opacity-60">
                    <path fill-rule="evenodd" d="M10 6a4 4 0 014-4h12.172a4 4 0 012.829 1.172l7.828 7.828A4 4 0 0138 13.828V42a4 4 0 01-4 4H14a4 4 0 01-4-4V6z" clip-rule="evenodd"/>
                  </svg>
                </div>
                <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">${escHtml(doc.title)}</p>
                <p class="text-xs text-slate-400 mt-1">${doc.mime_type === 'application/pdf' ? 'PDF' : 'Image'} · ${formatFileSize(doc.file_size)}</p>
                <p class="text-xs text-slate-400 mt-1">Connect backend to enable live file preview & download</p>
              </div>
            </div>`,
          footer: `
            <button class="btn-secondary" onclick="Modal.close()">Close</button>
            <button class="btn-primary" onclick="Toast.info('Download requires backend connection');Modal.close()">⬇️ Download</button>`,
        });
      };
    }

    else if (tab === 'billing') {
      panel.innerHTML = `
        <div class="card-p">
          <div class="card-header">
            <h3 class="card-title">Billing History</h3>
            ${Auth.hasRole('admin','receptionist') ? `<button onclick="window.location.hash='/billing'" class="btn-primary btn-sm">New Invoice</button>` : ''}
          </div>
          ${billing.length === 0
            ? `<div class="empty-state py-12"><p class="empty-state-title">No invoices</p></div>`
            : `<div class="data-table-wrap"><table class="data-table">
                <thead><tr><th>Invoice No.</th><th>Services</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th></tr></thead>
                <tbody>
                  ${billing.map(b => `<tr>
                    <td class="font-mono text-xs text-brand dark:text-primary-400">${b.invoice_number}</td>
                    <td class="text-xs text-slate-500">${b.services}</td>
                    <td class="font-semibold">${formatCurrency(b.total_amount)}</td>
                    <td class="text-emerald-600">${formatCurrency(b.amount_paid)}</td>
                    <td class="text-red-500">${formatCurrency(b.total_amount - b.amount_paid)}</td>
                    <td><span class="badge ${billingStatusBadge(b.status)}">${b.status}</span></td>
                  </tr>`).join('')}
                </tbody>
              </table></div>`}
        </div>`;
    }
  }

  showTab('demographics');
  document.getElementById('profile-tabs')?.addEventListener('click', e => {
    const btn = e.target.closest('.tab-btn');
    if (btn) showTab(btn.dataset.tab);
  });
}
