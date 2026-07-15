/**
 * FileUpload — drag-and-drop + click-to-browse upload zone.
 * Validates type and size client-side before submission.
 */
import { APP_CONFIG } from '../config/app.js';
import { formatFileSize } from '../utils/helpers.js';

export class FileUpload {
  constructor({ container, onFile, accept = '.pdf,.jpg,.jpeg,.png', label = 'Drop file here or click to browse' }) {
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    this.onFile = onFile;
    this.accept = accept;
    this.label = label;
    this.file = null;
    if (this.container) this.render();
  }

  render() {
    this.container.innerHTML = `
      <div class="upload-zone" id="upload-zone" tabindex="0" role="button" aria-label="File upload zone">
        <div id="upload-prompt">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3">
            <path fill-rule="evenodd" d="M10.5 3.75a6 6 0 00-5.98 6.496A5.25 5.25 0 006.75 20.25H18a4.5 4.5 0 002.206-8.423 3.75 3.75 0 00-4.133-4.303A6.001 6.001 0 0010.5 3.75zm2.03 5.47a.75.75 0 00-1.06 0l-3 3a.75.75 0 101.06 1.06l1.72-1.72v4.94a.75.75 0 001.5 0v-4.94l1.72 1.72a.75.75 0 101.06-1.06l-3-3z" clip-rule="evenodd"/>
          </svg>
          <p class="text-sm font-medium text-slate-600 dark:text-slate-300">${this.label}</p>
          <p class="text-xs text-slate-400 mt-1">PDF, JPG, PNG — max ${APP_CONFIG.MAX_FILE_SIZE / (1024*1024)} MB</p>
        </div>
        <div id="upload-preview" class="hidden w-full">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0" id="file-thumb">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-8 h-8 text-red-400">
                <path fill-rule="evenodd" d="M5.625 1.5H9a3.75 3.75 0 013.75 3.75v1.875c0 1.036.84 1.875 1.875 1.875H16.5a3.75 3.75 0 013.75 3.75v7.875c0 1.035-.84 1.875-1.875 1.875H5.625a1.875 1.875 0 01-1.875-1.875V3.375c0-1.036.84-1.875 1.875-1.875z" clip-rule="evenodd"/>
              </svg>
            </div>
            <div class="flex-1 min-w-0 text-left">
              <p class="text-sm font-semibold text-slate-800 dark:text-white truncate" id="file-name"></p>
              <p class="text-xs text-slate-400 mt-0.5" id="file-meta"></p>
              <div class="progress-bar mt-2"><div class="progress-fill bg-emerald-500" id="file-progress" style="width:0%"></div></div>
            </div>
            <button type="button" id="remove-file" class="btn-icon btn-ghost text-red-400 hover:text-red-600" aria-label="Remove file">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-5 h-5">
                <path fill-rule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zm0 1.5h2.5A1.25 1.25 0 0112.5 3.75v.21a49.353 49.353 0 00-5 0v-.21A1.25 1.25 0 018.75 2.5z" clip-rule="evenodd"/>
              </svg>
            </button>
          </div>
        </div>
        <div id="upload-error" class="hidden mt-3 text-xs text-red-500"></div>
      </div>
      <input type="file" id="file-input" class="hidden" accept="${this.accept}">`;

    const zone = this.container.querySelector('#upload-zone');
    const input = this.container.querySelector('#file-input');

    zone.addEventListener('click', () => input.click());
    zone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') input.click(); });
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('dragover'); const f = e.dataTransfer.files[0]; if (f) this.handleFile(f); });
    input.addEventListener('change', () => { if (input.files[0]) this.handleFile(input.files[0]); });
    this.container.querySelector('#remove-file')?.addEventListener('click', e => { e.stopPropagation(); this.clearFile(); });
  }

  handleFile(file) {
    const errEl = this.container.querySelector('#upload-error');
    errEl.classList.add('hidden');

    const typeOk = APP_CONFIG.ALLOWED_MIME_TYPES.includes(file.type);
    const sizeOk = file.size <= APP_CONFIG.MAX_FILE_SIZE;

    if (!typeOk) { errEl.textContent = 'Invalid file type. Only PDF, JPEG, and PNG are allowed.'; errEl.classList.remove('hidden'); return; }
    if (!sizeOk) { errEl.textContent = `File too large. Maximum size is ${APP_CONFIG.MAX_FILE_SIZE / (1024*1024)} MB.`; errEl.classList.remove('hidden'); return; }

    this.file = file;
    const zone = this.container.querySelector('#upload-zone');
    zone.classList.add('has-file');

    this.container.querySelector('#upload-prompt').classList.add('hidden');
    const preview = this.container.querySelector('#upload-preview');
    preview.classList.remove('hidden');
    this.container.querySelector('#file-name').textContent = file.name;
    this.container.querySelector('#file-meta').textContent = `${formatFileSize(file.size)} · ${file.type}`;

    // Show image preview if applicable
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const thumb = this.container.querySelector('#file-thumb');
        thumb.innerHTML = `<img src="${e.target.result}" class="w-full h-full object-cover rounded-xl" alt="Preview">`;
      };
      reader.readAsDataURL(file);
    }

    // Simulate progress bar animation
    let p = 0;
    const bar = this.container.querySelector('#file-progress');
    const interval = setInterval(() => {
      p += 10;
      if (bar) bar.style.width = p + '%';
      if (p >= 100) clearInterval(interval);
    }, 60);

    if (this.onFile) this.onFile(file);
  }

  clearFile() {
    this.file = null;
    const zone = this.container.querySelector('#upload-zone');
    zone.classList.remove('has-file', 'dragover');
    this.container.querySelector('#upload-prompt').classList.remove('hidden');
    this.container.querySelector('#upload-preview').classList.add('hidden');
    const input = this.container.querySelector('#file-input');
    if (input) input.value = '';
    const bar = this.container.querySelector('#file-progress');
    if (bar) bar.style.width = '0%';
  }

  getFile() { return this.file; }
}
