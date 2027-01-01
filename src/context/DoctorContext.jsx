import { createContext, useEffect, useState } from 'react';
import { confirmAppointment, completeAppointment, rescheduleAppointment } from '../api/appointments.js';
import { isApiConfigured } from '../api/config.js';
import { completeConsultation, createPrescription, startConsultation } from '../api/consultations.js';
import { saveDoctorAvailability } from '../api/doctors.js';
import { mapWorkspace } from '../api/mapWorkspace.js';
import { hasSession } from '../api/session.js';
import { fetchDoctorWorkspace } from '../api/workspace.js';
import { P, byId, loadState } from '../data.js';
import { persist } from '../lib/helpers.js';
import { createDoctorActions } from '../lib/doctorActions.js';
import { useAuth } from '../hooks/useAuth.js';

export const DoctorContext = createContext(null);

function fallbackPatient(id) {
  return byId(id) || { id, name: 'Unknown patient', service: 'digital', city: '', care: '', contact: 'Patient', familyAccess: false };
}

export function DoctorProvider({ children }) {
  const { doctor } = useAuth();
  const [S, setS] = useState(() => loadState());
  const [overlay, setOverlay] = useState(null);
  const [toast, setToast] = useState('');
  const [noteDraft, setNoteDraft] = useState(null);
  const [patients, setPatients] = useState(P);
  const [error, setError] = useState('');
  const [source, setSource] = useState('local');
  const patientById = (id) => patients.find((patient) => String(patient.id) === String(id)) || fallbackPatient(id);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const persistRemote = (kind, id) => {
    if (!isApiConfigured() || !hasSession()) return;
    const doctorId = doctor?.id;
    const run = async () => {
      if (kind === 'availability' && doctorId) {
        await saveDoctorAvailability(doctorId, {
          availability: S.availability,
          rules: S.avRules,
          timeOff: S.timeOff,
        });
      }
      if (kind === 'appointment-confirm' && id) await confirmAppointment(id);
      if (kind === 'appointment-reschedule' && id) await rescheduleAppointment(id, {});
      if (kind === 'appointment-complete' && id) await completeAppointment(id);
      if (kind === 'consultation-start' && id) await startConsultation(id);
      if (kind === 'consultation-complete' && id) await completeConsultation(id);
      if (kind === 'prescription-create' && id) await createPrescription(id, {});
    };
    void run().catch(() => undefined);
  };

  const reloadWorkspace = async () => {
    if (!isApiConfigured() || !hasSession()) return null;
    try {
      const remote = mapWorkspace(await fetchDoctorWorkspace());
      if (remote?.patients?.length) {
        const known = new Set(P.map((patient) => patient.id));
        const compatible = remote.patients.every((patient) => known.has(patient.id));
        if (compatible) setPatients(remote.patients);
      }
      if (remote?.appointments?.length) {
        const knownPatients = new Set((remote.patients.length ? remote.patients : P).map((patient) => String(patient.id)));
        const usable = remote.appointments.filter((appointment) => knownPatients.has(String(appointment.pid)) || byId(appointment.pid));
        if (usable.length) {
          setS((prev) => {
            const next = { ...prev, appointments: usable };
            persist(next);
            return next;
          });
          setSource('api');
        }
      }
      setError('');
      return remote;
    } catch (err) {
      setError(err.message || 'Could not load doctor workspace.');
      setSource('local');
      return null;
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void reloadWorkspace();
    }, 0);
    return () => clearTimeout(timer);
    // Load live records once when the dashboard opens. Local records stay if the API is off.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const actions = createDoctorActions({
    S,
    setS,
    overlay,
    setOverlay,
    noteDraft,
    setNoteDraft,
    notify: (msg) => setToast(msg),
    patientById,
    persistRemote,
  });
  const { act, setSearch, setFocus, closeOverlay } = actions;

  const value = {
    S,
    act,
    overlay,
    toast,
    noteDraft,
    setNoteDraft,
    setSearch,
    setFocus,
    closeOverlay,
    patients,
    patientById,
    loading: false,
    error,
    source,
    reloadWorkspace,
    doctor,
  };

  return <DoctorContext.Provider value={value}>{children}</DoctorContext.Provider>;
}

