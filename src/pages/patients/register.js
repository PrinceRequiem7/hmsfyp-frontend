/**
 * Patient Registration — adds to shared patientStore so it appears in the list immediately.
 */
import { setPageContent } from '../../layouts/app-layout.js';
import { Toast } from '../../components/toast.js';
import { validateForm, validators, applyFormErrors, clearFormErrors } from '../../utils/validation.js';
import { BLOOD_GROUPS, GENOTYPES, GENDERS } from '../../config/app.js';
import { patientStore } from './list.js';

export function renderPatientRegister() {
  setPageContent(`
    <div class="page-container max-w-4xl">
      <div class="page-header">
        <div>
          <h1 class="page-title">Register New Patient</h1>
          <p class="page-subtitle">Create a new patient record in the system</p>
        </div>
        <button onclick="window.location.hash='/patients'" class="btn-secondary">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
            <path fill-rule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clip-rule="evenodd"/>
          </svg>
          Back to Patients
        </button>
      </div>

      <form id="register-form" novalidate>

        <!-- 1. Personal Information -->
        <div class="card-p mb-6">
          <h2 class="text-base font-semibold text-slate-800 dark:text-white mb-5 flex items-center gap-2">
            <span class="w-7 h-7 rounded-lg bg-brand text-white text-xs font-bold flex items-center justify-center">1</span>
            Personal Information
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="form-group">
              <label class="form-label" for="first_name">First Name <span class="text-red-500">*</span></label>
              <input type="text" id="first_name" data-field="first_name" class="form-input" placeholder="e.g. Adaeze" autocomplete="given-name" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="last_name">Last Name <span class="text-red-500">*</span></label>
              <input type="text" id="last_name" data-field="last_name" class="form-input" placeholder="e.g. Okonkwo" autocomplete="family-name" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="date_of_birth">Date of Birth <span class="text-red-500">*</span></label>
              <input type="date" id="date_of_birth" data-field="date_of_birth" class="form-input" max="${new Date().toISOString().split('T')[0]}" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="gender">Gender <span class="text-red-500">*</span></label>
              <select id="gender" data-field="gender" class="form-select" required>
                <option value="">Select gender</option>
                ${GENDERS.map(g => `<option value="${g}">${g}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <!-- 2. Contact Information -->
        <div class="card-p mb-6">
          <h2 class="text-base font-semibold text-slate-800 dark:text-white mb-5 flex items-center gap-2">
            <span class="w-7 h-7 rounded-lg bg-brand text-white text-xs font-bold flex items-center justify-center">2</span>
            Contact Information
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="form-group">
              <label class="form-label" for="phone">Phone Number <span class="text-red-500">*</span></label>
              <input type="tel" id="phone" data-field="phone" class="form-input" placeholder="08012345678" required>
              <p class="form-hint">Nigerian format: 07xx / 08xx / 09xx + 8 digits</p>
            </div>
            <div class="form-group">
              <label class="form-label" for="email">Email Address</label>
              <input type="email" id="email" data-field="email" class="form-input" placeholder="patient@email.com">
            </div>
            <div class="form-group md:col-span-2">
              <label class="form-label" for="address">Residential Address <span class="text-red-500">*</span></label>
              <textarea id="address" data-field="address" class="form-textarea" rows="3" placeholder="House number, street, area, state" required></textarea>
            </div>
          </div>
        </div>

        <!-- 3. Medical Information -->
        <div class="card-p mb-6">
          <h2 class="text-base font-semibold text-slate-800 dark:text-white mb-5 flex items-center gap-2">
            <span class="w-7 h-7 rounded-lg bg-brand text-white text-xs font-bold flex items-center justify-center">3</span>
            Medical Information
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div class="form-group">
              <label class="form-label" for="blood_group">Blood Group</label>
              <select id="blood_group" class="form-select">
                <option value="">Unknown</option>
                ${BLOOD_GROUPS.map(b => `<option value="${b}">${b}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="genotype">Genotype</label>
              <select id="genotype" class="form-select">
                <option value="">Unknown</option>
                ${GENOTYPES.map(g => `<option value="${g}">${g}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="hmo_name">HMO / Insurance</label>
              <input type="text" id="hmo_name" class="form-input" placeholder="e.g. NHIS, Hygeia">
            </div>
            <div class="form-group">
              <label class="form-label" for="hmo_number">HMO Number</label>
              <input type="text" id="hmo_number" class="form-input" placeholder="Membership ID">
            </div>
          </div>
        </div>

        <!-- 4. Next of Kin -->
        <div class="card-p mb-6">
          <h2 class="text-base font-semibold text-slate-800 dark:text-white mb-5 flex items-center gap-2">
            <span class="w-7 h-7 rounded-lg bg-brand text-white text-xs font-bold flex items-center justify-center">4</span>
            Next of Kin
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="form-group">
              <label class="form-label" for="next_of_kin_name">Full Name</label>
              <input type="text" id="next_of_kin_name" class="form-input" placeholder="Next of kin full name">
            </div>
            <div class="form-group">
              <label class="form-label" for="next_of_kin_phone">Phone</label>
              <input type="tel" id="next_of_kin_phone" class="form-input" placeholder="08012345678">
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex justify-end gap-3">
          <button type="button" onclick="window.location.hash='/patients'" class="btn-secondary">Cancel</button>
          <button type="reset" class="btn-ghost">Clear Form</button>
          <button type="submit" id="submit-btn" class="btn-primary btn-lg">
            <span id="submit-text">Register Patient</span>
            <span id="submit-spinner" class="spinner spinner-sm hidden"></span>
          </button>
        </div>
      </form>
    </div>`, [{ label: 'Patients', href: '#/patients' }, { label: 'Register' }]);

  document.getElementById('register-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;

    const data = {
      first_name:    form.querySelector('#first_name').value.trim(),
      last_name:     form.querySelector('#last_name').value.trim(),
      date_of_birth: form.querySelector('#date_of_birth').value,
      gender:        form.querySelector('#gender').value,
      phone:         form.querySelector('#phone').value.trim(),
      email:         form.querySelector('#email').value.trim(),
      address:       form.querySelector('#address').value.trim(),
    };

    clearFormErrors(form);
    const { valid, errors } = validateForm(data, {
      first_name:    [validators.required, validators.minLength(2)],
      last_name:     [validators.required, validators.minLength(2)],
      date_of_birth: [validators.required, validators.pastDate],
      gender:        [validators.required],
      phone:         [validators.required, validators.phone],
      email:         [validators.email],
      address:       [validators.required, validators.minLength(10)],
    });

    if (!valid) { applyFormErrors(form, errors); return; }

    document.getElementById('submit-btn').disabled = true;
    document.getElementById('submit-text').textContent = 'Registering…';
    document.getElementById('submit-spinner').classList.remove('hidden');

    await new Promise(r => setTimeout(r, 900));

    // Generate hospital number and add to shared store
    const year = new Date().getFullYear();
    const seq  = String(patientStore.length + 1).padStart(5, '0');
    const hospitalNumber = `HMS-${year}-${seq}`;

    patientStore.push({
      id:              patientStore.length + 1,
      hospital_number: hospitalNumber,
      first_name:      data.first_name,
      last_name:       data.last_name,
      date_of_birth:   data.date_of_birth,
      gender:          data.gender,
      phone:           data.phone,
      email:           data.email || null,
      address:         data.address,
      blood_group:     form.querySelector('#blood_group').value || null,
      genotype:        form.querySelector('#genotype').value || null,
      hmo_name:        form.querySelector('#hmo_name').value.trim() || null,
      hmo_number:      form.querySelector('#hmo_number').value.trim() || null,
      next_of_kin_name:  form.querySelector('#next_of_kin_name').value.trim() || null,
      next_of_kin_phone: form.querySelector('#next_of_kin_phone').value.trim() || null,
      status:          'active',
      created_at:      new Date().toISOString().split('T')[0],
    });

    Toast.success(`${data.first_name} ${data.last_name} registered — Hospital No: ${hospitalNumber}`);
    window.location.hash = '/patients';
  });
}
