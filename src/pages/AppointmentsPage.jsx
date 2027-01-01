import { useDoctor } from '../hooks/useDoctor.js';

import { Btn, PageHead } from '../components/ui.jsx';
import { AppointmentTable } from '../components/appointments/AppointmentTable.jsx';
import { ServiceFilters } from '../components/common/ServiceFilters.jsx';

export default function AppointmentsPage() {
  const {
    S,
    act,
  } = useDoctor();

  const list = S.appointments.filter((a) => S.filter === 'all' || a.service === S.filter);
  return (
    <>
      <PageHead title="Appointments" desc="All services appear here, clearly labelled. Select a service to see only its appointments." action={<Btn label="Change availability" onClick={() => act('nav', 'availability')} />} />
      <ServiceFilters filter={S.filter} act={act} />
      <AppointmentTable appointments={list} act={act} />
      <div className="soft" style={{ marginTop: 15 }}>The doctor accepts or declines proposed times. The Booking team manages final confirmation. No payment statuses are shown in this Doctor workspace.</div>
    </>
  );
}
