/**
 * Billing, Payments, Reports, Audit Logs, Notifications, Profile, Settings
 * All fully functional in demo mode — in-memory stores, real forms, real actions.
 */
import { setPageContent } from '../layouts/app-layout.js';
import { DataTable } from '../components/data-table.js';
import { Modal } from '../components/modal.js';
import { Toast } from '../components/toast.js';
import { formatCurrency, formatDate, formatDateTime, billingStatusBadge, escHtml } from '../utils/helpers.js';
import { SAMPLE_BILLING, SAMPLE_AUDIT_LOGS, SAMPLE_NOTIFICATIONS, REVENUE_DATA, APPOINTMENT_STATUS_DATA, PATIENT_REGISTRATION_DATA, DOCUMENT_CATEGORY_DATA, SAMPLE_PATIENTS } from '../config/sample-data.js';
import { createLineChart, createBarChart, createPieChart } from '../charts/charts.js';
import { Auth } from '../js/auth.js';
import { Theme } from '../utils/theme.js';
import { validateForm, validators, applyFormErrors, clearFormErrors } from '../utils/validation.js';
import { PAYMENT_METHODS } from '../config/app.js';

// ── In-memory stores ──────────────────────────────────────────
let billings      = SAMPLE_BILLING.map(b => ({ ...b }));
let notifications = SAMPLE_NOTIFICATIONS.map(n => ({ ...n }));

// ══════════════════════════════════════════════════════════════
// BILLING
// ══════════════════════════════════════════════════════════════
export function renderBilling() {
  const canCreate = Auth.hasRole('admin', 'receptionist', 'doctor');

  function render() {
    const totalInvoiced  = billings.reduce((s,b) => s + b.total_amount, 0);
    const totalCollected = billings.reduce((s,b) => s + b.amount_paid, 0);
    const pending        = billings.filter(b => b.status === 'pending').length;
    const paid           = billings.filter(b => b.status === 'paid').length;

    setPageContent(`
      <div class="page-container">
        <div class="page-header">
          <div><h1 class="page-title">Billing & Invoices</h1><p class="page-subtitle">${billings.length} invoices total</p></div>
          ${canCreate ? `<button id="new-invoice-btn" class="btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z"/></svg>
            New Invoice
          </button>` : ''}
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div class="card-p text-center"><p class="text-xl font-bold text-slate-800 dark:text-white">${formatCurrency(totalInvoiced)}</p><p class="text-xs text-slate-400 mt-1">Total Invoiced</p></div>
          <div class="card-p text-center"><p class="text-xl font-bold text-emerald-600">${formatCurrency(totalCollected)}</p><p class="text-xs text-slate-400 mt-1">Collected</p></div>
          <div class="card-p text-center"><p class="text-2xl font-bold text-amber-500">${pending}</p><p class="text-xs text-slate-400 mt-1">Pending</p></div>
          <div class="card-p text-center"><p class="text-2xl font-bold text-teal-600">${paid}</p><p class="text-xs text-slate-400 mt-1">Paid</p></div>
        </div>

        <div class="card-p"><div id="billing-table"></div></div>
      </div>`, [{ label: 'Billing' }]);

    new DataTable({
      container: '#billing-table',
      columns: [
        { key: 'invoice_number', label: 'Invoice No.', render: v => `<span class="font-mono text-xs text-brand dark:text-primary-400">${v}</span>` },
        { key: 'patient',        label: 'Patient',     render: v => `<span class="font-medium">${escHtml(v)}</span>` },
        { key: 'services',       label: 'Services',    render: v => `<span class="text-slate-500 text-xs">${escHtml(v)}</span>` },
        { key: 'total_amount',   label: 'Total',       render: v => `<span class="font-semibold">${formatCurrency(v)}</span>` },
        { key: 'amount_paid',    label: 'Paid',        render: v => `<span class="text-emerald-600 font-medium">${formatCurrency(v)}</span>` },
        { key: 'status',         label: 'Status',      render: v => `<span class="badge ${billingStatusBadge(v)}">${v}</span>` },
        { key: 'created_at',     label: 'Date',        render: v => formatDate(v) },
      ],
      data: billings,
      actions: (row) => `
        <div class="flex gap-1 justify-end">
          <button class="btn-ghost btn-sm" onclick="event.stopPropagation();viewInvoice(${row.id})">View</button>
          ${row.status !== 'paid' ? `<button class="btn-success btn-sm" onclick="event.stopPropagation();recordPayment(${row.id})">Record Payment</button>` : ''}
        </div>`,
    });

    document.getElementById('new-invoice-btn')?.addEventListener('click', () => openNewInvoice(render));

    window.viewInvoice = (id) => {
      const b = billings.find(x => x.id === id);
      if (!b) return;
      Modal.open({
        title: `Invoice ${b.invoice_number}`,
        size: 'md',
        content: `
          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-3 text-sm">
              ${[['Patient', b.patient], ['Invoice No.', b.invoice_number], ['Services', b.services], ['Date', formatDate(b.created_at)]].map(([k,v]) =>
                `<div><p class="text-xs text-slate-400">${k}</p><p class="font-medium text-slate-800 dark:text-white mt-0.5">${v}</p></div>`
              ).join('')}
            </div>
            <div class="border-t border-slate-200 dark:border-slate-700 pt-4">
              <div class="flex justify-between text-sm mb-2"><span class="text-slate-500">Total Amount</span><span class="font-bold">${formatCurrency(b.total_amount)}</span></div>
              <div class="flex justify-between text-sm mb-2"><span class="text-slate-500">Amount Paid</span><span class="font-bold text-emerald-600">${formatCurrency(b.amount_paid)}</span></div>
              <div class="flex justify-between text-sm"><span class="text-slate-500">Balance</span><span class="font-bold text-red-500">${formatCurrency(b.total_amount - b.amount_paid)}</span></div>
            </div>
            <div class="flex justify-center"><span class="badge ${billingStatusBadge(b.status)} text-sm px-4 py-1">${b.status.toUpperCase()}</span></div>
          </div>`,
        footer: `
          <button class="btn-secondary" onclick="Modal.close()">Close</button>
          ${b.status !== 'paid' ? `<button class="btn-success" onclick="Modal.close();recordPayment(${b.id})">Record Payment</button>` : ''}`,
      });
    };

    window.recordPayment = (id) => {
      const b = billings.find(x => x.id === id);
      if (!b) return;
      const balance = b.total_amount - b.amount_paid;
      Modal.open({
        title: `Record Payment — ${b.invoice_number}`,
        size: 'sm',
        content: `
          <div class="space-y-4">
            <div class="alert alert-info text-sm">
              Balance due: <strong>${formatCurrency(balance)}</strong>
            </div>
            <div class="form-group">
              <label class="form-label">Amount (₦) <span class="text-red-500">*</span></label>
              <input type="number" id="pay-amount" class="form-input" placeholder="${balance}" max="${balance}" min="1" value="${balance}">
            </div>
            <div class="form-group">
              <label class="form-label">Payment Method <span class="text-red-500">*</span></label>
              <select id="pay-method" class="form-select">
                ${PAYMENT_METHODS.map(m => `<option value="${m}">${m}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Reference / Receipt No.</label>
              <input type="text" id="pay-ref" class="form-input" placeholder="Optional reference">
            </div>
          </div>`,
        footer: `
          <button class="btn-secondary" onclick="Modal.close()">Cancel</button>
          <button id="confirm-payment-btn" class="btn-success">Confirm Payment</button>`,
      });

      setTimeout(() => {
        document.getElementById('confirm-payment-btn')?.addEventListener('click', async () => {
          const amount = parseFloat(document.getElementById('pay-amount').value);
          if (!amount || amount <= 0) { Toast.warning('Enter a valid amount'); return; }
          const btn = document.getElementById('confirm-payment-btn');
          btn.disabled = true; btn.textContent = 'Processing…';
          await new Promise(r => setTimeout(r, 700));

          const idx = billings.findIndex(x => x.id === id);
          if (idx !== -1) {
            billings[idx].amount_paid = Math.min(billings[idx].amount_paid + amount, billings[idx].total_amount);
            if (billings[idx].amount_paid >= billings[idx].total_amount) billings[idx].status = 'paid';
            else if (billings[idx].amount_paid > 0) billings[idx].status = 'partial';
          }
          Modal.close();
          Toast.success(`Payment of ${formatCurrency(amount)} recorded for ${b.invoice_number}`);
          render();
        });
      }, 50);
    };
  }

  render();
}

function openNewInvoice(onSave) {
  Modal.open({
    title: 'New Invoice',
    size: 'lg',
    content: `
      <form id="invoice-form" class="space-y-4">
        <div class="form-group">
          <label class="form-label">Patient <span class="text-red-500">*</span></label>
          <select id="inv-patient" class="form-select">
            <option value="">Select patient…</option>
            ${SAMPLE_PATIENTS.map(p => `<option value="${p.first_name} ${p.last_name}">${p.first_name} ${p.last_name} (${p.hospital_number})</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Services / Description <span class="text-red-500">*</span></label>
          <input type="text" id="inv-services" class="form-input" placeholder="e.g. Consultation + Lab Tests">
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="form-group">
            <label class="form-label">Total Amount (₦) <span class="text-red-500">*</span></label>
            <input type="number" id="inv-amount" class="form-input" placeholder="15000" min="0">
          </div>
          <div class="form-group">
            <label class="form-label">Due Date</label>
            <input type="date" id="inv-due" class="form-input">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Notes</label>
          <textarea id="inv-notes" class="form-textarea" rows="2" placeholder="Optional notes"></textarea>
        </div>
      </form>`,
    footer: `
      <button class="btn-secondary" onclick="Modal.close()">Cancel</button>
      <button id="save-invoice-btn" class="btn-primary">Create Invoice</button>`,
  });

  setTimeout(() => {
    document.getElementById('save-invoice-btn')?.addEventListener('click', async () => {
      const patient  = document.getElementById('inv-patient').value;
      const services = document.getElementById('inv-services').value.trim();
      const amount   = parseFloat(document.getElementById('inv-amount').value);
      if (!patient || !services || !amount) { Toast.warning('Please fill all required fields'); return; }

      const btn = document.getElementById('save-invoice-btn');
      btn.disabled = true; btn.textContent = 'Creating…';
      await new Promise(r => setTimeout(r, 700));

      const year = new Date().getFullYear();
      const seq  = String(billings.length + 1).padStart(5, '0');
      billings.push({
        id:             billings.length + 1,
        invoice_number: `INV-${year}-${seq}`,
        patient,
        services,
        total_amount:   amount,
        amount_paid:    0,
        status:         'pending',
        created_at:     new Date().toISOString().split('T')[0],
      });
      Modal.close();
      Toast.success(`Invoice INV-${year}-${seq} created for ${patient}`);
      if (onSave) onSave();
    });
  }, 50);
}

// ══════════════════════════════════════════════════════════════
// PAYMENTS
// ══════════════════════════════════════════════════════════════
export function renderPayments() {
  // Derive payments from billings that have been partially/fully paid
  const payments = billings
    .filter(b => b.amount_paid > 0)
    .map(b => ({
      id:             b.id,
      invoice_number: b.invoice_number,
      patient:        b.patient,
      amount:         b.amount_paid,
      method:         'Cash',
      status:         b.status,
      date:           b.created_at,
    }));

  setPageContent(`
    <div class="page-container">
      <div class="page-header">
        <div><h1 class="page-title">Payments</h1><p class="page-subtitle">${payments.length} payment records</p></div>
        <button onclick="window.location.hash='/billing'" class="btn-secondary">View Invoices</button>
      </div>

      <div class="grid grid-cols-3 gap-4 mb-6">
        <div class="card-p text-center">
          <p class="text-xl font-bold text-emerald-600">${formatCurrency(payments.reduce((s,p) => s + p.amount, 0))}</p>
          <p class="text-xs text-slate-400 mt-1">Total Collected</p>
        </div>
        <div class="card-p text-center">
          <p class="text-2xl font-bold text-brand dark:text-primary-400">${payments.length}</p>
          <p class="text-xs text-slate-400 mt-1">Transactions</p>
        </div>
        <div class="card-p text-center">
          <p class="text-xl font-bold text-amber-500">${formatCurrency(billings.reduce((s,b) => s + (b.total_amount - b.amount_paid), 0))}</p>
          <p class="text-xs text-slate-400 mt-1">Outstanding</p>
        </div>
      </div>

      <div class="card-p">
        <div id="payments-table"></div>
      </div>
    </div>`, [{ label: 'Payments' }]);

  new DataTable({
    container: '#payments-table',
    columns: [
      { key: 'invoice_number', label: 'Invoice',  render: v => `<span class="font-mono text-xs text-brand dark:text-primary-400">${v}</span>` },
      { key: 'patient',        label: 'Patient',  render: v => escHtml(v) },
      { key: 'amount',         label: 'Amount',   render: v => `<span class="font-semibold text-emerald-600">${formatCurrency(v)}</span>` },
      { key: 'method',         label: 'Method',   render: v => `<span class="badge badge-blue">${v}</span>` },
      { key: 'status',         label: 'Status',   render: v => `<span class="badge ${billingStatusBadge(v)}">${v}</span>` },
      { key: 'date',           label: 'Date',     render: v => formatDate(v) },
    ],
    data: payments,
  });
}

// ══════════════════════════════════════════════════════════════
// REPORTS
// ══════════════════════════════════════════════════════════════
export function renderReports() {
  setPageContent(`
    <div class="page-container">
      <div class="page-header">
        <div><h1 class="page-title">Reports & Analytics</h1><p class="page-subtitle">Hospital performance overview</p></div>
        <div class="flex gap-2">
          <select id="period-filter" class="form-select text-sm">
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year" selected>This Year</option>
          </select>
          <button id="export-csv-btn" class="btn-secondary btn-sm">📥 Export CSV</button>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div class="card-p text-center"><p class="text-2xl font-bold text-brand dark:text-primary-400">₦24.1M</p><p class="text-xs text-slate-400 mt-1">Revenue YTD</p></div>
        <div class="card-p text-center"><p class="text-2xl font-bold text-emerald-600">503</p><p class="text-xs text-slate-400 mt-1">Appointments</p></div>
        <div class="card-p text-center"><p class="text-2xl font-bold text-purple-600">1,248</p><p class="text-xs text-slate-400 mt-1">Patients</p></div>
        <div class="card-p text-center"><p class="text-2xl font-bold text-teal-600">534</p><p class="text-xs text-slate-400 mt-1">Documents</p></div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Monthly Revenue (₦)</h3></div>
          <div style="height:260px"><canvas id="rep-revenue"></canvas></div>
        </div>
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Patient Registrations</h3></div>
          <div style="height:260px"><canvas id="rep-patients"></canvas></div>
        </div>
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Appointment Status</h3></div>
          <div style="height:260px"><canvas id="rep-appt-status"></canvas></div>
        </div>
        <div class="card-p">
          <div class="card-header"><h3 class="card-title">Document Categories</h3></div>
          <div style="height:260px"><canvas id="rep-doc-cats"></canvas></div>
        </div>
      </div>

      <div class="card-p">
        <div class="card-header"><h3 class="card-title">Monthly Revenue Breakdown</h3></div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Month</th><th>Revenue</th><th>Appointments</th><th>New Patients</th><th>Collection Rate</th></tr></thead>
            <tbody>
              ${REVENUE_DATA.labels.slice(0,7).map((m,i) => `
                <tr>
                  <td class="font-medium">${m} 2025</td>
                  <td class="font-semibold">${formatCurrency(REVENUE_DATA.data[i] || 0)}</td>
                  <td>${[78,91,84,96,103,115,98][i]}</td>
                  <td>${PATIENT_REGISTRATION_DATA.data[i]}</td>
                  <td>
                    <div class="flex items-center gap-2">
                      <div class="progress-bar flex-1"><div class="progress-fill bg-brand" style="width:${[88,92,85,94,96,97,95][i]}%"></div></div>
                      <span class="text-xs text-slate-500 w-8">${[88,92,85,94,96,97,95][i]}%</span>
                    </div>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>`, [{ label: 'Reports' }]);

  requestAnimationFrame(() => {
    createLineChart('rep-revenue', { labels: REVENUE_DATA.labels, datasets: [{ label: 'Revenue (₦)', data: REVENUE_DATA.data }] });
    createBarChart('rep-patients', { labels: PATIENT_REGISTRATION_DATA.labels, datasets: [{ label: 'New Patients', data: PATIENT_REGISTRATION_DATA.data }] });
    createPieChart('rep-appt-status', { labels: APPOINTMENT_STATUS_DATA.labels, data: APPOINTMENT_STATUS_DATA.data, type: 'doughnut' });
    createBarChart('rep-doc-cats', { labels: DOCUMENT_CATEGORY_DATA.labels, datasets: [{ label: 'Documents', data: DOCUMENT_CATEGORY_DATA.data }], horizontal: true });
  });

  document.getElementById('export-csv-btn')?.addEventListener('click', () => {
    // Generate real CSV from revenue data
    const rows = [['Month','Revenue','Appointments','New Patients']];
    REVENUE_DATA.labels.slice(0,7).forEach((m,i) => {
      rows.push([`${m} 2025`, REVENUE_DATA.data[i], [78,91,84,96,103,115,98][i], PATIENT_REGISTRATION_DATA.data[i]]);
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'hms_revenue_report.csv'; a.click();
    URL.revokeObjectURL(url);
    Toast.success('CSV exported successfully');
  });

  document.getElementById('period-filter')?.addEventListener('change', e => {
    Toast.info(`Showing data for: ${e.target.options[e.target.selectedIndex].text}`);
  });
}

// ══════════════════════════════════════════════════════════════
// AUDIT LOGS
// ══════════════════════════════════════════════════════════════
export function renderAuditLogs() {
  const logs = [...SAMPLE_AUDIT_LOGS];

  setPageContent(`
    <div class="page-container">
      <div class="page-header">
        <div><h1 class="page-title">Audit Logs</h1><p class="page-subtitle">System activity trail — append-only</p></div>
        <button id="export-audit-btn" class="btn-secondary btn-sm">📥 Export CSV</button>
      </div>
      <div class="alert alert-warning mb-5">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-5 h-5 flex-shrink-0">
          <path fill-rule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/>
        </svg>
        <span>Audit logs are <strong>read-only and append-only</strong>. The database user has no DELETE privilege on this table.</span>
      </div>
      <div class="card-p"><div id="audit-table"></div></div>
    </div>`, [{ label: 'Audit Logs' }]);

  new DataTable({
    container: '#audit-table',
    columns: [
      { key: 'created_at',  label: 'Timestamp',   render: v => `<span class="font-mono text-xs">${formatDateTime(v)}</span>` },
      { key: 'user',        label: 'User',         render: v => escHtml(v) },
      { key: 'action',      label: 'Action',       render: v => `<span class="font-mono text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded-lg">${v}</span>` },
      { key: 'entity',      label: 'Entity',       render: (v, row) => `${v}${row.entity_id ? ` #${row.entity_id}` : ''}` },
      { key: 'description', label: 'Description',  render: v => `<span class="text-xs text-slate-500 dark:text-slate-400">${escHtml(v)}</span>` },
      { key: 'ip_address',  label: 'IP Address',   render: v => `<span class="font-mono text-xs text-slate-400">${v}</span>` },
    ],
    data: logs,
    perPage: 10,
  });

  document.getElementById('export-audit-btn')?.addEventListener('click', () => {
    const rows = [['Timestamp','User','Action','Entity','Description','IP']];
    logs.forEach(l => rows.push([l.created_at, l.user, l.action, `${l.entity} #${l.entity_id||''}`, l.description, l.ip_address]));
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'hms_audit_logs.csv'; a.click();
    Toast.success('Audit log exported');
  });
}

// ══════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ══════════════════════════════════════════════════════════════
export function renderNotifications() {
  function render() {
    const unread = notifications.filter(n => !n.is_read).length;

    setPageContent(`
      <div class="page-container max-w-3xl">
        <div class="page-header">
          <div><h1 class="page-title">Notifications</h1><p class="page-subtitle">${unread} unread</p></div>
          <button id="mark-all-read-btn" class="btn-secondary btn-sm" ${unread === 0 ? 'disabled' : ''}>Mark all read</button>
        </div>
        <div class="space-y-3" id="notif-list">
          ${notifications.map(n => `
            <div class="card-p flex items-start gap-4 ${n.is_read ? 'opacity-70' : 'border-l-4 border-l-brand dark:border-l-primary-400'}" id="notif-${n.id}">
              <div class="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center text-xl
                ${n.type==='appointment' ? 'bg-blue-100 dark:bg-blue-900/30' :
                  n.type==='document'    ? 'bg-purple-100 dark:bg-purple-900/30' :
                  n.type==='billing'     ? 'bg-amber-100 dark:bg-amber-900/30' :
                                           'bg-slate-100 dark:bg-slate-700'}">
                ${n.type==='appointment'?'📅':n.type==='document'?'📄':n.type==='billing'?'💰':'🔔'}
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-2">
                  <p class="text-sm font-semibold text-slate-800 dark:text-white">${escHtml(n.title)}</p>
                  ${!n.is_read ? '<span class="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5"></span>' : ''}
                </div>
                <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">${escHtml(n.message)}</p>
                <p class="text-xs text-slate-400 mt-1">${formatDateTime(n.created_at)}</p>
              </div>
              ${!n.is_read ? `<button class="btn-ghost btn-sm flex-shrink-0 mark-read-btn" data-id="${n.id}">Mark read</button>` : ''}
            </div>`).join('')}
        </div>
      </div>`, [{ label: 'Notifications' }]);

    document.getElementById('mark-all-read-btn')?.addEventListener('click', () => {
      notifications.forEach(n => n.is_read = true);
      Toast.success('All notifications marked as read');
      render();
    });

    document.querySelectorAll('.mark-read-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id  = parseInt(btn.dataset.id);
        const idx = notifications.findIndex(n => n.id === id);
        if (idx !== -1) { notifications[idx].is_read = true; render(); }
      });
    });
  }

  render();
}

// ══════════════════════════════════════════════════════════════
// PROFILE
// ══════════════════════════════════════════════════════════════
export function renderProfile() {
  const user = Auth.user() || {};
  const initials = (user.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);

  // Local profile state
  let profileData = {
    first_name: user.name?.split(' ')[0] || '',
    last_name:  user.name?.split(' ').slice(1).join(' ') || '',
    email:      user.email || '',
    phone:      '08012345678',
  };

  function render() {
    setPageContent(`
      <div class="page-container max-w-3xl">
        <div class="page-header"><div><h1 class="page-title">My Profile</h1><p class="page-subtitle">Manage your account settings</p></div></div>
        <div class="space-y-6">

          <!-- Avatar card -->
          <div class="card-p flex items-center gap-6">
            <div class="avatar avatar-xl bg-brand text-3xl flex-shrink-0">${initials}</div>
            <div>
              <h2 class="text-xl font-bold text-slate-900 dark:text-white">${escHtml(user.name || 'User')}</h2>
              <p class="text-slate-500 text-sm">${escHtml(user.email || '')}</p>
              <span class="badge badge-blue mt-1">${(user.role || 'unknown').replace('_',' ')}</span>
            </div>
            <button id="change-photo-btn" class="btn-secondary btn-sm ml-auto">Change Photo</button>
          </div>

          <!-- Edit profile -->
          <div class="card-p">
            <h3 class="card-title mb-5">Personal Information</h3>
            <form id="profile-form" novalidate class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="form-group">
                <label class="form-label">First Name <span class="text-red-500">*</span></label>
                <input type="text" id="pf-first" data-field="first_name" class="form-input" value="${escHtml(profileData.first_name)}" required>
              </div>
              <div class="form-group">
                <label class="form-label">Last Name <span class="text-red-500">*</span></label>
                <input type="text" id="pf-last" data-field="last_name" class="form-input" value="${escHtml(profileData.last_name)}" required>
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" id="pf-email" class="form-input" value="${escHtml(profileData.email)}">
              </div>
              <div class="form-group">
                <label class="form-label">Phone</label>
                <input type="tel" id="pf-phone" data-field="phone" class="form-input" value="${escHtml(profileData.phone)}" placeholder="08012345678">
              </div>
              <div class="col-span-2 flex justify-end">
                <button type="submit" id="save-profile-btn" class="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>

          <!-- Change password -->
          <div class="card-p">
            <h3 class="card-title mb-5">Change Password</h3>
            <form id="password-form" novalidate class="space-y-4">
              <div class="form-group">
                <label class="form-label">Current Password <span class="text-red-500">*</span></label>
                <input type="password" id="pw-current" data-field="current_password" class="form-input" placeholder="Enter current password" required>
              </div>
              <div class="form-group">
                <label class="form-label">New Password <span class="text-red-500">*</span></label>
                <input type="password" id="pw-new" data-field="new_password" class="form-input" placeholder="Minimum 8 characters" required>
              </div>
              <div class="form-group">
                <label class="form-label">Confirm New Password <span class="text-red-500">*</span></label>
                <input type="password" id="pw-confirm" data-field="confirm_password" class="form-input" placeholder="Repeat new password" required>
              </div>
              <div class="flex justify-end">
                <button type="submit" id="save-password-btn" class="btn-primary">Update Password</button>
              </div>
            </form>
          </div>

          <!-- Notification preferences -->
          <div class="card-p">
            <h3 class="card-title mb-5">Notification Preferences</h3>
            <div class="space-y-3" id="notif-prefs">
              ${[
                ['appt-pref',   'Appointment reminders',  'Get notified before appointments',           true],
                ['doc-pref',    'Document uploads',        'When documents are uploaded for your patients', true],
                ['bill-pref',   'Billing updates',         'Invoice and payment notifications',           true],
                ['system-pref', 'System alerts',           'System maintenance and updates',              false],
              ].map(([id, label, desc, on]) => `
                <div class="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <div>
                    <p class="text-sm font-medium text-slate-800 dark:text-white">${label}</p>
                    <p class="text-xs text-slate-400">${desc}</p>
                  </div>
                  <button id="${id}" data-on="${on}" onclick="togglePref('${id}')"
                    class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${on ? 'bg-brand' : 'bg-slate-200 dark:bg-slate-600'}">
                    <span class="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${on ? 'translate-x-6' : 'translate-x-1'}"></span>
                  </button>
                </div>`).join('')}
            </div>
          </div>
        </div>
      </div>`, [{ label: 'My Profile' }]);

    // Profile form submit
    document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const data = {
        first_name: document.getElementById('pf-first').value.trim(),
        last_name:  document.getElementById('pf-last').value.trim(),
        phone:      document.getElementById('pf-phone').value.trim(),
      };
      clearFormErrors(form);
      const { valid, errors } = validateForm(data, {
        first_name: [validators.required, validators.minLength(2)],
        last_name:  [validators.required, validators.minLength(2)],
        phone:      [validators.phone],
      });
      if (!valid) { applyFormErrors(form, errors); return; }

      const btn = document.getElementById('save-profile-btn');
      btn.disabled = true; btn.textContent = 'Saving…';
      await new Promise(r => setTimeout(r, 700));

      profileData = { ...profileData, ...data };
      btn.disabled = false; btn.textContent = 'Save Changes';
      Toast.success('Profile updated successfully');
    });

    // Password form submit
    document.getElementById('password-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const current = document.getElementById('pw-current').value;
      const newPw   = document.getElementById('pw-new').value;
      const confirm = document.getElementById('pw-confirm').value;

      clearFormErrors(form);
      if (newPw.length < 8) { applyFormErrors(form, { new_password: 'Password must be at least 8 characters' }); return; }
      if (newPw !== confirm) { applyFormErrors(form, { confirm_password: 'Passwords do not match' }); return; }
      if (!current) { applyFormErrors(form, { current_password: 'Enter your current password' }); return; }

      const btn = document.getElementById('save-password-btn');
      btn.disabled = true; btn.textContent = 'Updating…';
      await new Promise(r => setTimeout(r, 700));
      btn.disabled = false; btn.textContent = 'Update Password';
      form.reset();
      Toast.success('Password updated successfully');
    });

    // Photo upload
    document.getElementById('change-photo-btn')?.addEventListener('click', () => {
      Toast.info('In production this opens a file picker to upload a new profile photo');
    });

    window.togglePref = (id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const isOn = btn.dataset.on === 'true';
      btn.dataset.on = String(!isOn);
      btn.className = `relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${!isOn ? 'bg-brand' : 'bg-slate-200 dark:bg-slate-600'}`;
      btn.querySelector('span').className = `inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${!isOn ? 'translate-x-6' : 'translate-x-1'}`;
      Toast.success(`Preference ${!isOn ? 'enabled' : 'disabled'}`);
    };
  }

  render();
}

// ══════════════════════════════════════════════════════════════
// SETTINGS
// ══════════════════════════════════════════════════════════════
export function renderSettings() {
  let hospitalInfo = {
    name:    'General Hospital Lagos',
    phone:   '01-234-5678',
    email:   'info@ghl.ng',
    address: '123 Medical Road, Lagos Island, Lagos State',
    tagline: 'Quality Healthcare for All',
  };

  function render() {
    setPageContent(`
      <div class="page-container max-w-3xl">
        <div class="page-header"><div><h1 class="page-title">System Settings</h1><p class="page-subtitle">Administrator configuration</p></div></div>
        <div class="space-y-6">

          <!-- Hospital Info -->
          <div class="card-p">
            <h3 class="card-title mb-5">Hospital Information</h3>
            <form id="hospital-form" class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="form-group col-span-2">
                <label class="form-label">Hospital Name <span class="text-red-500">*</span></label>
                <input type="text" id="h-name" class="form-input" value="${escHtml(hospitalInfo.name)}">
              </div>
              <div class="form-group">
                <label class="form-label">Phone</label>
                <input type="tel" id="h-phone" class="form-input" value="${escHtml(hospitalInfo.phone)}">
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" id="h-email" class="form-input" value="${escHtml(hospitalInfo.email)}">
              </div>
              <div class="form-group col-span-2">
                <label class="form-label">Address</label>
                <textarea id="h-address" class="form-textarea" rows="2">${escHtml(hospitalInfo.address)}</textarea>
              </div>
              <div class="form-group col-span-2">
                <label class="form-label">Tagline</label>
                <input type="text" id="h-tagline" class="form-input" value="${escHtml(hospitalInfo.tagline)}">
              </div>
              <div class="col-span-2 flex justify-end">
                <button type="submit" id="save-hospital-btn" class="btn-primary">Save Hospital Info</button>
              </div>
            </form>
          </div>

          <!-- Appearance -->
          <div class="card-p">
            <h3 class="card-title mb-5">Appearance</h3>
            <div class="flex gap-3">
              ${['light','dark','system'].map(t => `
                <button onclick="Theme.set('${t}');document.querySelectorAll('.theme-opt').forEach(b=>b.classList.remove('border-brand','text-brand','bg-primary-50','dark:bg-primary-900/20'));this.classList.add('border-brand','text-brand','bg-primary-50','dark:bg-primary-900/20');Toast.success('Theme set to ${t}')"
                  class="theme-opt flex-1 py-3 rounded-2xl border-2 text-sm font-medium capitalize transition-all
                    ${Theme.get()===t ? 'border-brand text-brand bg-primary-50 dark:bg-primary-900/20' : 'border-slate-200 dark:border-slate-700 text-slate-500'}">
                  ${t==='system'?'🖥 System':t==='dark'?'🌙 Dark':'☀️ Light'}
                </button>`).join('')}
            </div>
          </div>

          <!-- Session & Security -->
          <div class="card-p">
            <h3 class="card-title mb-5">Security Settings</h3>
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <div><p class="text-sm font-medium text-slate-800 dark:text-white">Session Timeout</p><p class="text-xs text-slate-400">Auto-logout after inactivity</p></div>
                <select id="session-timeout" class="form-select w-auto text-sm">
                  <option value="15">15 minutes</option>
                  <option value="30" selected>30 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="120">2 hours</option>
                </select>
              </div>
              <div class="flex items-center justify-between border-t border-slate-100 dark:border-slate-700 pt-4">
                <div><p class="text-sm font-medium text-slate-800 dark:text-white">Audit Log Retention</p><p class="text-xs text-slate-400">How long to keep audit log entries</p></div>
                <select id="log-retention" class="form-select w-auto text-sm">
                  <option>30 days</option>
                  <option>90 days</option>
                  <option selected>1 year</option>
                  <option>Forever</option>
                </select>
              </div>
              <div class="flex items-center justify-between border-t border-slate-100 dark:border-slate-700 pt-4">
                <div><p class="text-sm font-medium text-slate-800 dark:text-white">Require Strong Passwords</p><p class="text-xs text-slate-400">Min 8 characters, mixed case</p></div>
                <button id="strong-pw-toggle" data-on="true" onclick="toggleSettingToggle('strong-pw-toggle')"
                  class="relative inline-flex h-6 w-11 items-center rounded-full bg-brand transition-colors">
                  <span class="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform translate-x-6"></span>
                </button>
              </div>
            </div>
            <div class="flex justify-end mt-4">
              <button id="save-security-btn" class="btn-primary">Save Security Settings</button>
            </div>
          </div>

          <!-- Danger Zone -->
          <div class="card-p border-red-200 dark:border-red-900">
            <h3 class="card-title mb-4 text-red-600 dark:text-red-400">Danger Zone</h3>
            <div class="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-center justify-between gap-4">
              <div>
                <p class="text-sm font-semibold text-red-800 dark:text-red-200">Purge Deleted Documents</p>
                <p class="text-xs text-red-600 dark:text-red-400 mt-0.5">Permanently remove all soft-deleted documents older than 30 days. Cannot be undone.</p>
              </div>
              <button id="purge-btn" class="btn-danger btn-sm flex-shrink-0">Purge</button>
            </div>
          </div>
        </div>
      </div>`, [{ label: 'Settings' }]);

    // Hospital form
    document.getElementById('hospital-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('save-hospital-btn');
      btn.disabled = true; btn.textContent = 'Saving…';
      await new Promise(r => setTimeout(r, 700));
      hospitalInfo = {
        name:    document.getElementById('h-name').value.trim(),
        phone:   document.getElementById('h-phone').value.trim(),
        email:   document.getElementById('h-email').value.trim(),
        address: document.getElementById('h-address').value.trim(),
        tagline: document.getElementById('h-tagline').value.trim(),
      };
      btn.disabled = false; btn.textContent = 'Save Hospital Info';
      Toast.success('Hospital information updated');
    });

    // Security save
    document.getElementById('save-security-btn')?.addEventListener('click', async () => {
      const btn = document.getElementById('save-security-btn');
      btn.disabled = true; btn.textContent = 'Saving…';
      await new Promise(r => setTimeout(r, 600));
      btn.disabled = false; btn.textContent = 'Save Security Settings';
      Toast.success('Security settings saved');
    });

    // Purge
    document.getElementById('purge-btn')?.addEventListener('click', () => {
      Modal.confirm({
        title: 'Purge Deleted Documents',
        message: 'This permanently deletes all soft-deleted documents older than 30 days. This cannot be undone.',
        confirmText: 'Purge',
        dangerMode: true,
        onConfirm: () => Toast.success('Purge completed — 0 documents removed (demo mode)'),
      });
    });

    window.toggleSettingToggle = (id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const isOn = btn.dataset.on === 'true';
      btn.dataset.on = String(!isOn);
      btn.className = `relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${!isOn ? 'bg-brand' : 'bg-slate-200 dark:bg-slate-600'}`;
      btn.querySelector('span').className = `inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${!isOn ? 'translate-x-6' : 'translate-x-1'}`;
    };
  }

  render();
}
