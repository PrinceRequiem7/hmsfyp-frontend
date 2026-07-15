/**
 * Modal component — accessible, focus-trapped dialog.
 * Usage:
 *   Modal.open({ title, content, footer, size, onClose })
 *   Modal.close()
 */

let activeModal = null;

function trapFocus(el) {
  const focusable = el.querySelectorAll('a,button,input,select,textarea,[tabindex]:not([tabindex="-1"])');
  const first = focusable[0]; const last = focusable[focusable.length - 1];
  el.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) { if (document.activeElement === first) { e.preventDefault(); last?.focus(); } }
    else { if (document.activeElement === last) { e.preventDefault(); first?.focus(); } }
  });
  first?.focus();
}

export const Modal = {
  open({ title = '', content = '', footer = '', size = 'md', onClose = null } = {}) {
    Modal.close(); // close any existing
    const sizes = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl', full: 'max-w-7xl' };
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', title);
    overlay.innerHTML = `
      <div class="modal-box ${sizes[size] || sizes.md} w-full" id="modal-box">
        <div class="modal-header">
          <h2 class="modal-title">${title}</h2>
          <button id="modal-close-btn" class="btn-icon btn-ghost" aria-label="Close modal">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-5 h-5">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">${content}</div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
      </div>`;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    activeModal = { overlay, onClose };

    overlay.querySelector('#modal-close-btn').addEventListener('click', Modal.close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) Modal.close(); });
    document.addEventListener('keydown', Modal._escListener);
    trapFocus(overlay);
  },

  close() {
    if (!activeModal) return;
    const { overlay, onClose } = activeModal;
    overlay.style.transition = 'opacity .15s';
    overlay.style.opacity = '0';
    setTimeout(() => { overlay.remove(); document.body.style.overflow = ''; }, 150);
    document.removeEventListener('keydown', Modal._escListener);
    if (onClose) onClose();
    activeModal = null;
  },

  _escListener(e) { if (e.key === 'Escape') Modal.close(); },

  /** Update just the content area of the active modal */
  setContent(html) {
    const body = document.querySelector('.modal-box .modal-body');
    if (body) body.innerHTML = html;
  },

  /** Show a simple confirmation dialog */
  confirm({ title = 'Confirm Action', message = 'Are you sure?', confirmText = 'Confirm', dangerMode = false, onConfirm }) {
    Modal.open({
      title,
      size: 'sm',
      content: `<p class="text-slate-600 dark:text-slate-300">${message}</p>`,
      footer: `
        <button class="btn-secondary" onclick="Modal.close()">Cancel</button>
        <button class="btn-${dangerMode ? 'danger' : 'primary'}" id="modal-confirm-btn">${confirmText}</button>`,
    });
    setTimeout(() => {
      document.getElementById('modal-confirm-btn')?.addEventListener('click', () => {
        Modal.close();
        if (onConfirm) onConfirm();
      });
    }, 50);
  },
};

window.Modal = Modal;
