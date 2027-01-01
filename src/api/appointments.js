import { apiRequest } from './client.js';

export function fetchAppointments() {
  return apiRequest('/api/appointments/');
}

export function fetchMyAppointments() {
  return apiRequest('/api/appointments/mine/');
}

export function confirmAppointment(id) {
  return apiRequest(`/api/appointments/${id}/confirm/`, { method: 'POST' });
}

export function completeAppointment(id) {
  return apiRequest(`/api/appointments/${id}/complete/`, { method: 'POST' });
}

export function rescheduleAppointment(id, payload) {
  return apiRequest(`/api/appointments/${id}/reschedule/`, { method: 'POST', body: payload });
}
