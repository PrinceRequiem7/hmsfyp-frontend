/**
 * Frontend form validation.
 * Returns { valid: bool, errors: {fieldName: message} }
 */

import { APP_CONFIG } from '../config/app.js';

export const validators = {
  required: (val, label = 'This field') => {
    if (val === undefined || val === null || String(val).trim() === '') return `${label} is required`;
    return null;
  },
  email: (val) => {
    if (!val) return null;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(val) ? null : 'Enter a valid email address';
  },
  phone: (val) => {
    if (!val) return null;
    const re = /^(07|08|09)\d{9}$/;
    return re.test(val.replace(/\s/g, '')) ? null : 'Enter a valid Nigerian phone number (e.g. 08012345678)';
  },
  minLength: (min) => (val, label = 'Field') => {
    if (!val) return null;
    return val.length >= min ? null : `${label} must be at least ${min} characters`;
  },
  maxLength: (max) => (val, label = 'Field') => {
    if (!val) return null;
    return val.length <= max ? null : `${label} must be at most ${max} characters`;
  },
  password: (val) => {
    if (!val) return null;
    if (val.length < 8) return 'Password must be at least 8 characters';
    return null;
  },
  confirmPassword: (original) => (val) => {
    return val === original ? null : 'Passwords do not match';
  },
  date: (val, label = 'Date') => {
    if (!val) return null;
    const d = new Date(val);
    return isNaN(d.getTime()) ? `${label} is not a valid date` : null;
  },
  pastDate: (val, label = 'Date') => {
    if (!val) return null;
    return new Date(val) < new Date() ? null : `${label} must be in the past`;
  },
  futureDate: (val, label = 'Date') => {
    if (!val) return null;
    return new Date(val) > new Date() ? null : `${label} must be in the future`;
  },
  positiveNumber: (val, label = 'Value') => {
    if (val === '' || val === null || val === undefined) return null;
    return Number(val) > 0 ? null : `${label} must be a positive number`;
  },
  fileType: (file) => {
    if (!file) return null;
    return APP_CONFIG.ALLOWED_MIME_TYPES.includes(file.type) ? null : 'Only PDF, JPEG, and PNG files are allowed';
  },
  fileSize: (file) => {
    if (!file) return null;
    return file.size <= APP_CONFIG.MAX_FILE_SIZE ? null : `File size must not exceed ${APP_CONFIG.MAX_FILE_SIZE / (1024 * 1024)} MB`;
  },
};

/**
 * Validate a form using a rule map.
 * @param {Object} data - form field values
 * @param {Object} rules - { fieldName: [validatorFn, ...] }
 * @returns {{ valid: boolean, errors: Object }}
 */
export function validateForm(data, rules) {
  const errors = {};
  for (const [field, ruleFns] of Object.entries(rules)) {
    for (const ruleFn of ruleFns) {
      const err = ruleFn(data[field], field);
      if (err) { errors[field] = err; break; }
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Apply validation errors to DOM form inputs.
 * Looks for elements with data-field="fieldName" and adds .error class + sibling .form-error span.
 */
export function applyFormErrors(formEl, errors) {
  // Clear existing errors first
  clearFormErrors(formEl);
  for (const [field, msg] of Object.entries(errors)) {
    const input = formEl.querySelector(`[data-field="${field}"]`);
    if (!input) continue;
    input.classList.add('error');
    const errSpan = document.createElement('span');
    errSpan.className = 'form-error';
    errSpan.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-3.5 h-3.5"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/></svg> ${msg}`;
    input.parentNode.insertBefore(errSpan, input.nextSibling);
  }
}

export function clearFormErrors(formEl) {
  formEl.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
  formEl.querySelectorAll('.form-error').forEach(el => el.remove());
}
