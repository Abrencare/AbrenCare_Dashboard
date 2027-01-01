import { createContext, useEffect, useMemo, useState } from 'react';
import { fetchAuthProfile, loginRemote, logoutRemote } from '../api/auth.js';
import { isApiConfigured } from '../api/config.js';
import { fetchDoctorMe } from '../api/doctors.js';
import { mapDoctor } from '../api/mapWorkspace.js';
import { hasSession } from '../api/session.js';

const DEFAULT_DOCTOR = {
  id: 'doctor',
  name: 'Dr. Samuel Okafor',
  title: 'Doctor · General Medicine',
  leadTitle: 'Doctor + Clinical Lead',
  role: 'Doctor',
  timezone: 'Africa/Addis_Ababa (EAT)',
  email: '',
  source: 'local',
};

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [doctor, setDoctor] = useState(DEFAULT_DOCTOR);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      if (!isApiConfigured() || !hasSession()) return;
      setLoading(true);
      try {
        const [profile, remoteDoctor] = await Promise.all([
          fetchAuthProfile().catch(() => null),
          fetchDoctorMe().catch(() => null),
        ]);
        if (cancelled) return;
        const mapped = mapDoctor(remoteDoctor) || mapDoctor(profile);
        if (mapped) setDoctor({ ...DEFAULT_DOCTOR, ...mapped, source: 'api' });
        setError('');
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load doctor profile.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(() => ({
    doctor,
    loading,
    error,
    isSignedIn: true,
    apiConfigured: isApiConfigured(),
    signIn: async (email, password) => {
      const body = await loginRemote(email, password);
      const mapped = mapDoctor(body?.user || body?.doctor || body);
      if (mapped) setDoctor({ ...DEFAULT_DOCTOR, ...mapped, source: 'api' });
      return body;
    },
    signOut: async () => {
      await logoutRemote().catch(() => undefined);
      setDoctor(DEFAULT_DOCTOR);
    },
  }), [doctor, loading, error]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

