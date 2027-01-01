import { P, SERVICES } from '../data.js';

function asList(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.results)) return value.results;
  return [];
}

function pick(row, keys, fallback = '') {
  for (const key of keys) {
    const value = row?.[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return fallback;
}

function serviceKey(value) {
  const text = String(value || '').toLowerCase();
  if (text.includes('family') || text.includes('home')) return 'family';
  if (text.includes('exec')) return 'executive';
  if (text.includes('digital') || text.includes('consult') || text.includes('video')) return 'digital';
  return SERVICES[text] ? text : 'digital';
}

function statusLabel(value) {
  const text = String(value || '').toLowerCase();
  if (!text) return 'Confirmed';
  if (['pending', 'proposed', 'time proposed'].includes(text)) return 'Time proposed';
  if (['accepted', 'doctor accepted'].includes(text)) return 'Doctor accepted';
  if (['completed', 'complete', 'done'].includes(text)) return 'Completed';
  if (['cancelled', 'canceled', 'declined'].includes(text)) return 'Cancelled';
  if (['confirmed', 'approved', 'scheduled'].includes(text)) return 'Confirmed';
  return String(value);
}

export function mapDoctor(row) {
  if (!row || typeof row !== 'object') return null;
  const user = row.user && typeof row.user === 'object' ? row.user : {};
  const name = pick(row, ['full_name', 'name'], pick(user, ['full_name', 'name'], [user.first_name, user.last_name].filter(Boolean).join(' ')));
  if (!name) return null;
  return {
    id: row.id ?? user.id ?? null,
    name: String(name).startsWith('Dr') ? String(name) : `Dr. ${name}`,
    title: pick(row, ['specialty', 'title'], 'Doctor · General Medicine'),
    email: pick(row, ['email'], pick(user, ['email'])),
    role: 'Doctor',
    timezone: 'Africa/Addis_Ababa (EAT)',
  };
}

export function mapPatient(row) {
  if (!row || typeof row !== 'object') return null;
  const user = row.user && typeof row.user === 'object' ? row.user : {};
  const id = String(pick(row, ['id', 'patient_id', 'pk'], ''));
  const name = pick(row, ['full_name', 'name'], pick(user, ['full_name', 'name'], [user.first_name, user.last_name].filter(Boolean).join(' ')));
  if (!id || !name) return null;
  return {
    id,
    name,
    service: serviceKey(pick(row, ['service', 'care_service', 'service_type'])),
    city: pick(row, ['city', 'address'], 'Addis Ababa'),
    care: pick(row, ['care', 'reason', 'care_reason'], 'Clinical care'),
    contact: pick(row, ['contact', 'phone'], 'Patient'),
    familyAccess: Boolean(row.family_access || row.familyAccess),
  };
}

export function mapAppointment(row) {
  if (!row || typeof row !== 'object') return null;
  const patient = row.patient && typeof row.patient === 'object' ? row.patient : null;
  const id = String(pick(row, ['id', 'pk'], ''));
  const pid = String(pick(row, ['patient_id', 'pid'], patient?.id || row.patient || ''));
  const date = String(pick(row, ['date', 'appointment_date', 'start_date'], '')).slice(0, 10);
  const time = String(pick(row, ['time', 'start_time', 'appointment_time'], '')).slice(0, 5);
  if (!id || !pid || !date) return null;
  const service = serviceKey(pick(row, ['service', 'service_type'], patient?.service));
  return {
    id,
    pid,
    service,
    date,
    time: time || '09:00',
    type: pick(row, ['type', 'reason', 'appointment_type'], service === 'digital' ? 'Online doctor consultation' : 'Medical visit'),
    status: statusLabel(pick(row, ['status', 'doctor_status'])),
    channel: pick(row, ['channel'], service === 'digital' ? 'Video' : 'In person'),
  };
}

export function mapWorkspace(workspace) {
  if (!workspace) return null;
  const patients = asList(workspace.patients).map(mapPatient).filter(Boolean);
  const appointments = [
    ...asList(workspace.appointments).map(mapAppointment),
    ...asList(workspace.consultations).map(mapAppointment),
  ].filter(Boolean);
  const doctor = mapDoctor(workspace.doctor);
  const patientIds = new Set(patients.map((patient) => patient.id));
  const usableAppointments = appointments.filter((appointment) => patientIds.has(appointment.pid));
  if (!patients.length && !usableAppointments.length && !doctor) return null;
  return { doctor, patients, appointments: usableAppointments };
}

export function fallbackPatients() {
  return P;
}
