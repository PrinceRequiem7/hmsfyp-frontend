/**
 * Sample data for UI demonstration.
 * All data is replaced by live API calls in C3.
 */

export const SAMPLE_PATIENTS = [
  { id: 1, hospital_number: 'HMS-2025-00001', first_name: 'Adaeze', last_name: 'Okonkwo', date_of_birth: '1990-04-12', gender: 'Female', phone: '08012345678', blood_group: 'O+', status: 'active', created_at: '2025-01-10' },
  { id: 2, hospital_number: 'HMS-2025-00002', first_name: 'Emeka', last_name: 'Nwosu', date_of_birth: '1978-08-23', gender: 'Male', phone: '07056789012', blood_group: 'A+', status: 'active', created_at: '2025-01-15' },
  { id: 3, hospital_number: 'HMS-2025-00003', first_name: 'Fatima', last_name: 'Aliyu', date_of_birth: '2001-12-01', gender: 'Female', phone: '09034567890', blood_group: 'B+', status: 'active', created_at: '2025-01-20' },
  { id: 4, hospital_number: 'HMS-2025-00004', first_name: 'Chidi', last_name: 'Eze', date_of_birth: '1965-06-15', gender: 'Male', phone: '08098765432', blood_group: 'AB+', status: 'active', created_at: '2025-01-22' },
  { id: 5, hospital_number: 'HMS-2025-00005', first_name: 'Ngozi', last_name: 'Igwe', date_of_birth: '1985-03-07', gender: 'Female', phone: '07011223344', blood_group: 'O-', status: 'active', created_at: '2025-01-28' },
  { id: 6, hospital_number: 'HMS-2025-00006', first_name: 'Bello', last_name: 'Musa', date_of_birth: '1972-11-30', gender: 'Male', phone: '08122334455', blood_group: 'B-', status: 'inactive', created_at: '2025-02-03' },
  { id: 7, hospital_number: 'HMS-2025-00007', first_name: 'Yetunde', last_name: 'Adeyemi', date_of_birth: '1995-07-19', gender: 'Female', phone: '09055667788', blood_group: 'A-', status: 'active', created_at: '2025-02-10' },
  { id: 8, hospital_number: 'HMS-2025-00008', first_name: 'Kelechi', last_name: 'Obi', date_of_birth: '2010-01-05', gender: 'Male', phone: '07099887766', blood_group: 'O+', status: 'active', created_at: '2025-02-14' },
];

export const SAMPLE_DOCTORS = [
  { id: 1, name: 'Dr. Oluwaseun Adeleke', specialisation: 'Cardiology', department: 'Cardiology', license_number: 'MDCN-2018-001234', consultation_fee: 15000, status: 'active', patients: 124 },
  { id: 2, name: 'Dr. Amina Suleiman', specialisation: 'Paediatrics', department: 'Paediatrics', license_number: 'MDCN-2015-005678', consultation_fee: 12000, status: 'active', patients: 98 },
  { id: 3, name: 'Dr. Nnamdi Okafor', specialisation: 'General Surgery', department: 'Surgery', license_number: 'MDCN-2012-009012', consultation_fee: 20000, status: 'active', patients: 76 },
  { id: 4, name: 'Dr. Halima Garba', specialisation: 'Obstetrics & Gynaecology', department: 'OB/GYN', license_number: 'MDCN-2019-003456', consultation_fee: 18000, status: 'active', patients: 143 },
  { id: 5, name: 'Dr. Taiwo Afolabi', specialisation: 'Internal Medicine', department: 'Internal Medicine', license_number: 'MDCN-2010-007890', consultation_fee: 10000, status: 'active', patients: 210 },
];

export const SAMPLE_APPOINTMENTS = [
  { id: 1, patient: 'Adaeze Okonkwo', hospital_number: 'HMS-2025-00001', doctor: 'Dr. Adeleke', department: 'Cardiology', date: '2025-07-15', time: '09:00', type: 'Consultation', status: 'scheduled' },
  { id: 2, patient: 'Emeka Nwosu', hospital_number: 'HMS-2025-00002', doctor: 'Dr. Suleiman', department: 'Paediatrics', date: '2025-07-15', time: '10:30', type: 'Follow-up', status: 'confirmed' },
  { id: 3, patient: 'Fatima Aliyu', hospital_number: 'HMS-2025-00003', doctor: 'Dr. Garba', department: 'OB/GYN', date: '2025-07-15', time: '11:00', type: 'Consultation', status: 'in-progress' },
  { id: 4, patient: 'Chidi Eze', hospital_number: 'HMS-2025-00004', doctor: 'Dr. Afolabi', department: 'Internal Medicine', date: '2025-07-14', time: '14:00', type: 'Follow-up', status: 'completed' },
  { id: 5, patient: 'Ngozi Igwe', hospital_number: 'HMS-2025-00005', doctor: 'Dr. Okafor', department: 'Surgery', date: '2025-07-14', time: '09:30', type: 'Procedure', status: 'completed' },
  { id: 6, patient: 'Bello Musa', hospital_number: 'HMS-2025-00006', doctor: 'Dr. Adeleke', department: 'Cardiology', date: '2025-07-13', time: '08:00', type: 'Consultation', status: 'no-show' },
  { id: 7, patient: 'Yetunde Adeyemi', hospital_number: 'HMS-2025-00007', doctor: 'Dr. Suleiman', department: 'Paediatrics', date: '2025-07-16', time: '10:00', type: 'Consultation', status: 'scheduled' },
];

export const SAMPLE_DOCUMENTS = [
  { id: 1, patient: 'Adaeze Okonkwo', patient_id: 1, title: 'Blood Panel - Full CBC', category: 'Lab Report', uploaded_by: 'Dr. Adeleke', uploaded_at: '2025-07-14 09:23', mime_type: 'application/pdf', file_size: 245760, deleted_at: null },
  { id: 2, patient: 'Adaeze Okonkwo', patient_id: 1, title: 'Chest X-Ray AP View', category: 'X-Ray', uploaded_by: 'Records Officer Bisi', uploaded_at: '2025-07-12 14:11', mime_type: 'image/jpeg', file_size: 1843200, deleted_at: null },
  { id: 3, patient: 'Emeka Nwosu', patient_id: 2, title: 'Echocardiogram Report', category: 'CT Scan', uploaded_by: 'Dr. Adeleke', uploaded_at: '2025-07-10 11:05', mime_type: 'application/pdf', file_size: 512000, deleted_at: null },
  { id: 4, patient: 'Fatima Aliyu', patient_id: 3, title: 'Prescription - Antenatal', category: 'Prescription', uploaded_by: 'Dr. Garba', uploaded_at: '2025-07-09 16:30', mime_type: 'application/pdf', file_size: 98304, deleted_at: null },
  { id: 5, patient: 'Chidi Eze', patient_id: 4, title: 'Discharge Summary - Admission #003', category: 'Discharge Summary', uploaded_by: 'Dr. Afolabi', uploaded_at: '2025-07-08 10:00', mime_type: 'application/pdf', file_size: 307200, deleted_at: null },
  { id: 6, patient: 'Ngozi Igwe', patient_id: 5, title: 'Referral to Cardiology', category: 'Referral', uploaded_by: 'Dr. Okafor', uploaded_at: '2025-07-07 09:15', mime_type: 'application/pdf', file_size: 76800, deleted_at: null },
  { id: 7, patient: 'Yetunde Adeyemi', patient_id: 7, title: 'MRI Brain Scan', category: 'MRI', uploaded_by: 'Records Officer Bisi', uploaded_at: '2025-07-05 13:00', mime_type: 'image/png', file_size: 4194304, deleted_at: null },
];

export const SAMPLE_BILLING = [
  { id: 1, invoice_number: 'INV-2025-00001', patient: 'Adaeze Okonkwo', services: 'Consultation + Lab Tests', total_amount: 28500, amount_paid: 28500, status: 'paid', created_at: '2025-07-14' },
  { id: 2, invoice_number: 'INV-2025-00002', patient: 'Emeka Nwosu', services: 'Cardiology Consultation', total_amount: 15000, amount_paid: 0, status: 'pending', created_at: '2025-07-15' },
  { id: 3, invoice_number: 'INV-2025-00003', patient: 'Fatima Aliyu', services: 'Antenatal Consultation', total_amount: 18000, amount_paid: 9000, status: 'partial', created_at: '2025-07-09' },
  { id: 4, invoice_number: 'INV-2025-00004', patient: 'Chidi Eze', services: 'Inpatient Admission 3 days', total_amount: 95000, amount_paid: 95000, status: 'paid', created_at: '2025-07-08' },
  { id: 5, invoice_number: 'INV-2025-00005', patient: 'Ngozi Igwe', services: 'Surgical Procedure', total_amount: 250000, amount_paid: 0, status: 'pending', created_at: '2025-07-07' },
];

export const SAMPLE_NOTIFICATIONS = [
  { id: 1, type: 'appointment', title: 'New appointment booked', message: 'Adaeze Okonkwo has an appointment today at 09:00', is_read: false, created_at: '2025-07-15 08:30' },
  { id: 2, type: 'document', title: 'Document uploaded', message: 'Lab report uploaded for patient Emeka Nwosu', is_read: false, created_at: '2025-07-15 08:15' },
  { id: 3, type: 'billing', title: 'Payment received', message: 'INV-2025-00001 fully settled — ₦28,500', is_read: true, created_at: '2025-07-14 16:45' },
  { id: 4, type: 'system', title: 'System update', message: 'HMS was updated to version 1.0.1 successfully', is_read: true, created_at: '2025-07-13 09:00' },
];

export const SAMPLE_AUDIT_LOGS = [
  { id: 1, user: 'admin@hms.ng', action: 'patient_created', entity: 'patients', entity_id: 8, description: 'Created patient: Kelechi Obi (HMS-2025-00008)', ip_address: '192.168.1.100', created_at: '2025-07-15 09:02' },
  { id: 2, user: 'dr.adeleke@hms.ng', action: 'document_upload', entity: 'medical_documents', entity_id: 1, description: 'Uploaded: Blood Panel - Full CBC for patient #1', ip_address: '192.168.1.105', created_at: '2025-07-14 09:23' },
  { id: 3, user: 'reception@hms.ng', action: 'appointment_created', entity: 'appointments', entity_id: 7, description: 'Booked appointment for Yetunde Adeyemi on 2025-07-16', ip_address: '192.168.1.102', created_at: '2025-07-14 16:30' },
  { id: 4, user: 'admin@hms.ng', action: 'user_login', entity: 'sessions', entity_id: null, description: 'Login successful from 192.168.1.100', ip_address: '192.168.1.100', created_at: '2025-07-15 08:00' },
  { id: 5, user: 'dr.garba@hms.ng', action: 'document_download', entity: 'medical_documents', entity_id: 4, description: 'Downloaded: Prescription - Antenatal for patient #3', ip_address: '192.168.1.108', created_at: '2025-07-15 10:12' },
];

export const SAMPLE_STAFF = [
  { id: 1, name: 'Chioma Obi', role: 'Nurse', department: 'Paediatrics', email: 'c.obi@hms.ng', phone: '08011223344', status: 'active', joined: '2022-03-15' },
  { id: 2, name: 'Ibrahim Lawal', role: 'Receptionist', department: 'Front Desk', email: 'i.lawal@hms.ng', phone: '07066778899', status: 'active', joined: '2023-01-10' },
  { id: 3, name: 'Blessing Eze', role: 'Pharmacist', department: 'Pharmacy', email: 'b.eze@hms.ng', phone: '09044556677', status: 'active', joined: '2021-07-01' },
  { id: 4, name: 'Amara Nwosu', role: 'Records Officer', department: 'Medical Records', email: 'a.nwosu@hms.ng', phone: '08033445566', status: 'active', joined: '2020-11-20' },
];

export const DASHBOARD_STATS = {
  admin: { total_patients: 1248, appointments_today: 34, revenue_today: 487500, pending_bills: 12, active_doctors: 18, staff_count: 67 },
  doctor: { appointments_today: 8, completed_today: 3, pending_notes: 2, patients_this_month: 45 },
  receptionist: { appointments_today: 34, checked_in: 12, new_registrations: 3, pending_queue: 8 },
  nurse: { assigned_patients: 15, vitals_due: 5, completed_tasks: 22 },
};

// Monthly revenue data for charts
export const REVENUE_DATA = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  data: [2850000, 3120000, 2980000, 3450000, 3800000, 4100000, 3950000, 0, 0, 0, 0, 0],
};

export const PATIENT_REGISTRATION_DATA = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
  data: [42, 58, 51, 67, 73, 88, 65],
};

export const APPOINTMENT_STATUS_DATA = {
  labels: ['Completed', 'Scheduled', 'Cancelled', 'No-show'],
  data: [312, 89, 24, 18],
};

export const DOCUMENT_CATEGORY_DATA = {
  labels: ['Lab Report', 'X-Ray', 'Prescription', 'MRI', 'CT Scan', 'Discharge', 'Referral', 'Other'],
  data: [145, 87, 123, 34, 29, 56, 42, 18],
};
