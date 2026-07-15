/**
 * Medical Document Archive — demo mode with working preview.
 */
import { setPageContent } from '../../layouts/app-layout.js';
import { Toast } from '../../components/toast.js';
import { Modal } from '../../components/modal.js';
import { FileUpload } from '../../components/file-upload.js';
import { docCategoryColor, formatDateTime, formatFileSize, escHtml, debounce } from '../../utils/helpers.js';
import { SAMPLE_DOCUMENTS, SAMPLE_PATIENTS, DOCUMENT_CATEGORY_DATA } from '../../config/sample-data.js';
import { DOC_CATEGORIES } from '../../config/app.js';
import { Auth } from '../../js/auth.js';
import { createPieChart } from '../../charts/charts.js';

// Mutable in-memory copy
let docs = SAMPLE_DOCUMENTS.map(d => ({ ...d }));

export function renderDocuments({ patientId } = {}) {
  const canUpload = Auth.hasRole('admin', 'doctor', 'records_officer');
  let filtered = patientId
    ? docs.filter(d => String(d.patient_id) === String(patientId))
    : [...docs];
  let baseList = [...filtered];
  let activeCategory = 'All';
  let searchTerm = '';

  const patient = patientId ? SAMPLE_PATIENTS.find(p => String(p.id) === String(patientId)) : null;
  const pageTitle = patient ? `Documents — ${patient.first_name} ${patient.last_name}` : 'Medical Document Archive';

  setPageContent(`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">${pageTitle}</h1>
          <p class="page-subtitle" id="doc-subtitle">${baseList.length} documents</p>
        </div>
        <div class="flex gap-2">
          ${patientId ? `<button onclick="window.location.hash='/patients/${patientId}'" class="btn-secondary btn-sm">Back to Patient</button>` : ''}
          ${canUpload ? `<button id="upload-btn" class="btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
              <path d="M9.25 13.25a.75.75 0 001.5 0V4.636l2.955 3.129a.75.75 0 001.09-1.03l-4.25-4.5a.75.75 0 00-1.09 0l-4.25 4.5a.75.75 0 101.09 1.03L9.25 4.636v8.614z"/>
              <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z"/>
            </svg>
            Upload Document
          </button>` : ''}
        </div>
      </div>

      <!-- Stats row -->
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4 mb-6">
        <div class="lg:col-span-2 card-p">
          <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">By Category</p>
          <div style="height:160px"><canvas id="doc-category-chart"></canvas></div>
        </div>
        ${DOC_CATEGORIES.slice(0,3).map(cat => {
          const n = baseList.filter(d => d.category === cat).length;
          return `<div class="card-p text-center">
            <span class="text-2xl font-bold text-slate-800 dark:text-white">${n}</span>
            <p class="text-xs text-slate-400 mt-1">${cat}</p>
          </div>`;
        }).join('')}
        <div class="card-p text-center">
          <span class="text-2xl font-bold text-brand dark:text-primary-400">${baseList.length}</span>
          <p class="text-xs text-slate-400 mt-1">Total</p>
        </div>
      </div>

      <!-- Filter bar -->
      <div class="card-p mb-4">
        <div class="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div class="search-wrap flex-1">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clip-rule="evenodd"/>
            </svg>
            <input type="search" id="doc-search" class="search-input" placeholder="Search by title, patient, or uploader…">
          </div>
          <select id="doc-sort" class="form-select w-auto text-sm">
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>
        <div class="flex flex-wrap gap-2 mt-3" id="cat-chips">
          <button class="doc-cat-chip badge badge-blue cursor-pointer" data-cat="All">All (${baseList.length})</button>
          ${DOC_CATEGORIES.map(cat => {
            const n = baseList.filter(d => d.category === cat).length;
            return n > 0 ? `<button class="doc-cat-chip badge badge-slate cursor-pointer" data-cat="${cat}">${cat} (${n})</button>` : '';
          }).join('')}
        </div>
      </div>

      <!-- Grid -->
      <div id="doc-grid"></div>

      <!-- Timeline -->
      ${patientId && baseList.length > 0 ? `
        <div class="card-p mt-6">
          <h3 class="card-title mb-5">Document Timeline</h3>
          <div class="timeline">
            ${baseList.map(d => `
              <div class="timeline-item">
                <div class="timeline-dot ${docCategoryColor(d.category)} text-xs font-bold">${d.category[0]}</div>
                <div class="flex-1 pb-2">
                  <p class="text-sm font-semibold text-slate-800 dark:text-white">${escHtml(d.title)}</p>
                  <p class="text-xs text-slate-400 mt-0.5">${d.category} · ${escHtml(d.uploaded_by)}</p>
                  <p class="text-[10px] text-slate-400 mt-0.5">${formatDateTime(d.uploaded_at)}</p>
                </div>
              </div>`).join('')}
          </div>
        </div>` : ''}
    </div>`,
    patientId
      ? [{ label: 'Patients', href: '#/patients' }, { label: patient?.first_name || 'Patient', href: `#/patients/${patientId}` }, { label: 'Documents' }]
      : [{ label: 'Document Archive' }]
  );

  // Render grid
  function renderGrid() {
    const grid = document.getElementById('doc-grid');
    if (!grid) return;
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state card-p py-20">
        <svg class="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
        <p class="empty-state-title">No documents found</p>
        <p class="empty-state-desc">Try a different search or category filter.</p>
      </div>`;
      return;
    }

    grid.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        ${filtered.map(d => `
          <div class="card hover:shadow-card-md transition-all cursor-pointer group" onclick="openDocDetail(${d.id})">
            <div class="h-28 rounded-xl mb-0 flex items-center justify-center ${docCategoryColor(d.category)} relative overflow-hidden m-4 mb-0">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="currentColor" class="w-12 h-12 opacity-40">
                <path fill-rule="evenodd" d="M10 6a4 4 0 014-4h12.172a4 4 0 012.829 1.172l7.828 7.828A4 4 0 0138 13.828V42a4 4 0 01-4 4H14a4 4 0 01-4-4V6z" clip-rule="evenodd"/>
              </svg>
              <span class="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white/80 dark:bg-slate-800/80">
                ${d.mime_type === 'application/pdf' ? 'PDF' : 'IMG'}
              </span>
              <div class="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <span class="bg-white rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 shadow-sm">👁 View</span>
              </div>
            </div>
            <div class="p-4">
              <span class="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${docCategoryColor(d.category)}">${d.category}</span>
              <h4 class="text-sm font-semibold text-slate-800 dark:text-white mt-2 line-clamp-2">${escHtml(d.title)}</h4>
              <p class="text-xs text-slate-500 mt-1 truncate">👤 ${escHtml(d.patient)}</p>
              <div class="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                <div>
                  <p class="text-[10px] text-slate-400">${formatDateTime(d.uploaded_at)}</p>
                  <p class="text-[10px] text-slate-400">${formatFileSize(d.file_size)}</p>
                </div>
                <div class="flex gap-1">
                  <button onclick="event.stopPropagation();openDocDetail(${d.id})" class="btn-ghost btn-icon-sm" title="Preview">👁</button>
                  <button onclick="event.stopPropagation();downloadDoc(${d.id})" class="btn-ghost btn-icon-sm" title="Download">⬇️</button>
                  ${canUpload ? `<button onclick="event.stopPropagation();deleteDoc(${d.id})" class="btn-ghost btn-icon-sm text-red-400 hover:text-red-600" title="Delete">🗑</button>` : ''}
                </div>
              </div>
            </div>
          </div>`).join('')}
      </div>`;
  }

  // Init chart
  requestAnimationFrame(() => {
    createPieChart('doc-category-chart', {
      labels: DOCUMENT_CATEGORY_DATA.labels,
      data: DOCUMENT_CATEGORY_DATA.data,
      type: 'doughnut',
    });
    renderGrid();
  });

  // Search
  document.getElementById('doc-search')?.addEventListener('input', debounce(e => {
    searchTerm = e.target.value.toLowerCase();
    applyFilters();
  }, 200));

  // Sort
  document.getElementById('doc-sort')?.addEventListener('change', e => {
    const v = e.target.value;
    if (v === 'newest') filtered.sort((a,b) => b.uploaded_at.localeCompare(a.uploaded_at));
    if (v === 'oldest') filtered.sort((a,b) => a.uploaded_at.localeCompare(b.uploaded_at));
    if (v === 'title')  filtered.sort((a,b) => a.title.localeCompare(b.title));
    renderGrid();
  });

  // Category chips
  document.addEventListener('click', e => {
    const chip = e.target.closest('.doc-cat-chip');
    if (!chip) return;
    activeCategory = chip.dataset.cat;
    document.querySelectorAll('.doc-cat-chip').forEach(c => {
      c.className = `doc-cat-chip badge cursor-pointer ${c.dataset.cat === activeCategory ? 'badge-blue' : 'badge-slate'}`;
    });
    applyFilters();
  });

  function applyFilters() {
    filtered = baseList.filter(d => {
      const catOk = activeCategory === 'All' || d.category === activeCategory;
      const searchOk = !searchTerm || [d.title, d.patient, d.uploaded_by, d.category].some(v => v?.toLowerCase().includes(searchTerm));
      return catOk && searchOk;
    });
    renderGrid();
  }

  // Upload
  document.getElementById('upload-btn')?.addEventListener('click', openUploadModal);

  function openUploadModal() {
    Modal.open({
      title: 'Upload Medical Document',
      size: 'lg',
      content: `
        <div class="space-y-4">
          ${!patientId ? `
            <div class="form-group">
              <label class="form-label">Patient <span class="text-red-500">*</span></label>
              <select id="upload-patient" class="form-select">
                <option value="">Select patient…</option>
                ${SAMPLE_PATIENTS.map(p => `<option value="${p.id}">${p.first_name} ${p.last_name} (${p.hospital_number})</option>`).join('')}
              </select>
            </div>` : `<p class="text-sm font-medium text-slate-700 dark:text-slate-300">Patient: <strong>${patient?.first_name} ${patient?.last_name}</strong></p>`}
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group">
              <label class="form-label">Category <span class="text-red-500">*</span></label>
              <select id="upload-category" class="form-select">
                <option value="">Select category…</option>
                ${DOC_CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Title <span class="text-red-500">*</span></label>
              <input type="text" id="upload-title" class="form-input" placeholder="e.g. Blood Panel CBC">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Notes</label>
            <textarea id="upload-notes" class="form-textarea" rows="2" placeholder="Optional notes"></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">File <span class="text-red-500">*</span></label>
            <div id="file-upload-zone"></div>
          </div>
          <div class="alert alert-info text-xs">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4 flex-shrink-0">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5z" clip-rule="evenodd"/>
            </svg>
            <span>In demo mode, file upload is simulated. In production, files are stored securely outside the webroot.</span>
          </div>
        </div>`,
      footer: `
        <button class="btn-secondary" onclick="Modal.close()">Cancel</button>
        <button id="do-upload-btn" class="btn-primary">Upload Document</button>`,
    });

    setTimeout(() => {
      const uploader = new FileUpload({ container: '#file-upload-zone' });
      document.getElementById('do-upload-btn')?.addEventListener('click', async () => {
        const category = document.getElementById('upload-category')?.value;
        const title    = document.getElementById('upload-title')?.value.trim();
        const pId      = patientId || document.getElementById('upload-patient')?.value;

        if (!category || !title || !pId) {
          Toast.warning('Please fill all required fields and select a patient.');
          return;
        }

        const btn = document.getElementById('do-upload-btn');
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner spinner-sm"></span> Uploading…';

        await new Promise(r => setTimeout(r, 1200));

        // Add to in-memory list
        const p = SAMPLE_PATIENTS.find(pt => String(pt.id) === String(pId));
        const newDoc = {
          id:          docs.length + 1,
          patient:     p ? `${p.first_name} ${p.last_name}` : 'Unknown',
          patient_id:  parseInt(pId),
          title,
          category,
          uploaded_by: Auth.user()?.name || 'Current User',
          uploaded_at: new Date().toISOString().replace('T', ' ').slice(0, 16),
          mime_type:   'application/pdf',
          file_size:   102400,
          deleted_at:  null,
        };
        docs.push(newDoc);
        baseList = patientId ? docs.filter(d => String(d.patient_id) === String(patientId)) : [...docs];
        filtered = [...baseList];

        Modal.close();
        Toast.success(`"${title}" uploaded successfully`);
        renderGrid();
      });
    }, 100);
  }

  // Document detail/preview modal
  window.openDocDetail = (id) => {
    const doc = docs.find(d => d.id === id);
    if (!doc) return;

    const isImage = doc.mime_type?.startsWith('image/');
    const isPdf   = doc.mime_type === 'application/pdf';

    Modal.open({
      title: escHtml(doc.title),
      size: 'lg',
      content: `
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4 text-sm">
            ${[
              ['Category',    doc.category],
              ['Patient',     doc.patient],
              ['Uploaded by', doc.uploaded_by],
              ['Upload Date', formatDateTime(doc.uploaded_at)],
              ['File Size',   formatFileSize(doc.file_size)],
              ['File Type',   doc.mime_type],
            ].map(([k,v]) => `
              <div>
                <p class="text-xs text-slate-400">${k}</p>
                <p class="font-medium text-slate-800 dark:text-white mt-0.5">${v}</p>
              </div>`).join('')}
          </div>

          <!-- Preview area -->
          <div class="rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-700" style="min-height:240px">
            ${isImage
              ? `<div class="flex items-center justify-center p-6">
                   <img src="https://placehold.co/560x360/dbeafe/1d4ed8?text=${encodeURIComponent(doc.category + ' — ' + doc.title.slice(0,20))}"
                        class="max-w-full rounded-xl shadow-card" alt="${escHtml(doc.title)}">
                 </div>`
              : isPdf
              ? `<div class="flex flex-col items-center justify-center h-60 gap-3">
                   <div class="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="currentColor" class="w-9 h-9 text-red-500">
                       <path fill-rule="evenodd" d="M10 6a4 4 0 014-4h12.172a4 4 0 012.829 1.172l7.828 7.828A4 4 0 0138 13.828V42a4 4 0 01-4 4H14a4 4 0 01-4-4V6z" clip-rule="evenodd"/>
                     </svg>
                   </div>
                   <p class="text-base font-semibold text-slate-800 dark:text-white">${escHtml(doc.title)}</p>
                   <p class="text-sm text-slate-500">PDF · ${formatFileSize(doc.file_size)}</p>
                   <div class="alert alert-info text-xs mt-2 max-w-xs text-center">
                     PDF preview requires a connected backend. The file is stored securely and can be downloaded once connected.
                   </div>
                 </div>`
              : `<div class="flex flex-col items-center justify-center h-60 gap-3">
                   <div class="w-16 h-16 rounded-2xl ${docCategoryColor(doc.category)} flex items-center justify-center">
                     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="currentColor" class="w-9 h-9 opacity-70">
                       <path fill-rule="evenodd" d="M10 6a4 4 0 014-4h12.172a4 4 0 012.829 1.172l7.828 7.828A4 4 0 0138 13.828V42a4 4 0 01-4 4H14a4 4 0 01-4-4V6z" clip-rule="evenodd"/>
                     </svg>
                   </div>
                   <p class="text-base font-semibold text-slate-800 dark:text-white">${escHtml(doc.title)}</p>
                   <p class="text-sm text-slate-500">${doc.category} · ${formatFileSize(doc.file_size)}</p>
                 </div>`}
          </div>
        </div>`,
      footer: `
        <button class="btn-secondary" onclick="Modal.close()">Close</button>
        <button class="btn-primary" onclick="downloadDoc(${doc.id});Modal.close()">⬇️ Download</button>`,
    });
  };

  window.downloadDoc = (id) => {
    const doc = docs.find(d => d.id === id);
    if (!doc) return;
    Modal.open({
      title: 'Download — ' + escHtml(doc.title),
      size: 'sm',
      content: `<div class="space-y-4">
        <div class="alert alert-info text-sm">In demo mode, file downloads require a connected backend. The file metadata is shown below.</div>
        <div class="grid grid-cols-2 gap-3 text-sm">
          <div><p class="form-label">File</p><p class="font-medium text-slate-800 dark:text-white">${escHtml(doc.original_filename || doc.title)}</p></div>
          <div><p class="form-label">Size</p><p class="font-medium text-slate-800 dark:text-white">${formatFileSize(doc.file_size)}</p></div>
          <div><p class="form-label">Type</p><p class="font-medium text-slate-800 dark:text-white">${doc.mime_type}</p></div>
          <div><p class="form-label">Category</p><p class="font-medium text-slate-800 dark:text-white">${doc.category}</p></div>
        </div>
        <p class="text-xs text-slate-400 font-mono bg-slate-100 dark:bg-slate-700 p-2 rounded-lg">GET /documents/serve/${doc.id}?action=download</p>
      </div>`,
      footer: `<button class="btn-secondary" onclick="Modal.close()">Close</button>`,
    });
  };


  window.deleteDoc = (id) => {
    Modal.confirm({
      title: 'Delete Document',
      message: 'This document will be soft-deleted. An administrator can recover it.',
      confirmText: 'Delete',
      dangerMode: true,
      onConfirm: () => {
        const idx = docs.findIndex(d => d.id === id);
        if (idx !== -1) {
          docs.splice(idx, 1);
          baseList = patientId ? docs.filter(d => String(d.patient_id) === String(patientId)) : [...docs];
          filtered = [...baseList];
          Toast.success('Document deleted');
          renderGrid();
        }
      },
    });
  };
}
