/**
 * Shared utility functions used across the HMS frontend.
 */

/**
 * Format a number as Nigerian Naira currency
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(amount);
}

/**
 * Format a date string to readable Nigerian format (e.g. 15 Jul 2025)
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Format datetime string to readable format
 */
export function formatDateTime(dtStr) {
  if (!dtStr) return '—';
  return new Date(dtStr).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/**
 * Calculate age from date of birth string
 */
export function calcAge(dob) {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

/**
 * Format file size in bytes to human-readable
 */
export function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/**
 * Truncate long strings with ellipsis
 */
export function truncate(str, maxLen = 50) {
  if (!str) return '';
  return str.length <= maxLen ? str : str.slice(0, maxLen) + '…';
}

/**
 * Generate consistent avatar initials color from name
 */
export function avatarColor(name = '') {
  const colors = [
    'bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-rose-500',
    'bg-amber-500', 'bg-teal-500', 'bg-indigo-500', 'bg-orange-500',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

/**
 * Get initials from full name
 */
export function getInitials(name = '') {
  return name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

/**
 * Get badge class for appointment status
 */
export function appointmentStatusBadge(status) {
  const map = {
    'scheduled':   'badge-blue',
    'confirmed':   'badge-teal',
    'in-progress': 'badge-purple',
    'completed':   'badge-green',
    'cancelled':   'badge-red',
    'no-show':     'badge-amber',
  };
  return map[status] || 'badge-slate';
}

/**
 * Get badge class for billing status
 */
export function billingStatusBadge(status) {
  const map = { 'pending': 'badge-amber', 'partial': 'badge-blue', 'paid': 'badge-green', 'cancelled': 'badge-red' };
  return map[status] || 'badge-slate';
}

/**
 * Get doc category color/icon class
 */
export function docCategoryColor(cat) {
  const map = {
    'Lab Report': 'bg-blue-100 text-blue-700',
    'X-Ray': 'bg-purple-100 text-purple-700',
    'CT Scan': 'bg-indigo-100 text-indigo-700',
    'MRI': 'bg-violet-100 text-violet-700',
    'Prescription': 'bg-emerald-100 text-emerald-700',
    'Referral': 'bg-orange-100 text-orange-700',
    'Certificate': 'bg-teal-100 text-teal-700',
    'Discharge Summary': 'bg-red-100 text-red-700',
    'Other': 'bg-slate-100 text-slate-600',
  };
  return map[cat] || 'bg-slate-100 text-slate-600';
}

/**
 * Debounce — limits how often a function fires
 */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Simple deep clone
 */
export function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Escape HTML to prevent XSS in dynamically-rendered content
 */
export function escHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

/**
 * Paginate an array
 */
export function paginate(arr, page = 1, perPage = 20) {
  const start = (page - 1) * perPage;
  return { items: arr.slice(start, start + perPage), total: arr.length, pages: Math.ceil(arr.length / perPage) };
}

/**
 * Simple localStorage with JSON support
 */
export const storage = {
  get: (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
  remove: (key) => localStorage.removeItem(key),
};
