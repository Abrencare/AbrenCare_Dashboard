import { isApiConfigured } from './config.js';
import { hasSession } from './session.js';
import { fetchDoctorMe } from './doctors.js';
import { fetchAppointments } from './appointments.js';
import { fetchPatients } from './patients.js';
import { fetchMyConsultations } from './consultations.js';

function asList(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.results)) return value.results;
  return [];
}

/**
 * Loads the doctor workspace from Django when the API and a session are available.
 * Returns null when the dashboard should keep using local workspace data.
 */
export async function fetchDoctorWorkspace() {
  if (!isApiConfigured() || !hasSession()) return null;
  const [doctor, appointments, patients, consultations] = await Promise.all([
    fetchDoctorMe(),
    fetchAppointments().catch(() => []),
    fetchPatients().catch(() => []),
    fetchMyConsultations().catch(() => []),
  ]);
  return {
    doctor,
    appointments: asList(appointments),
    patients: asList(patients),
    consultations: asList(consultations),
  };
}
