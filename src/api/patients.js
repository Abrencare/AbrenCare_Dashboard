import { apiRequest } from './client.js';

export function fetchPatients() {
  return apiRequest('/api/patients/');
}

export function fetchPatient(id) {
  return apiRequest(`/api/patients/${id}/`);
}

export function fetchPatientMedicalRecords() {
  return apiRequest('/api/patients/me/medical-records/');
}
