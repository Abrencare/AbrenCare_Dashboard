import { apiRequest } from './client.js';

export function fetchMyConsultations() {
  return apiRequest('/api/consultations/mine/');
}

export function fetchConsultation(id) {
  return apiRequest(`/api/consultations/${id}/`);
}

export function startConsultation(id) {
  return apiRequest(`/api/consultations/${id}/start/`, { method: 'POST' });
}

export function completeConsultation(id) {
  return apiRequest(`/api/consultations/${id}/complete/`, { method: 'POST' });
}

export function createPrescription(id, payload) {
  return apiRequest(`/api/consultations/${id}/prescriptions/`, { method: 'POST', body: payload });
}
