import { apiRequest } from './client.js';

export function fetchDoctorMe() {
  return apiRequest('/api/doctors/me/');
}

export function fetchDoctorAvailability(doctorId) {
  return apiRequest(`/api/doctors/${doctorId}/availability/`);
}

export function saveDoctorAvailability(doctorId, payload) {
  return apiRequest(`/api/doctors/${doctorId}/availability/`, {
    method: 'POST',
    body: payload,
  });
}
