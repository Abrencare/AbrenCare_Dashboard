import { useDoctor } from './useDoctor.js';

export function useDoctorWorkspace() {
  const { S, patients, loading, error, reloadWorkspace, source } = useDoctor();
  return {
    state: S,
    patients,
    appointments: S.appointments,
    tasks: S.tasks,
    loading,
    error,
    source,
    reload: reloadWorkspace,
  };
}
