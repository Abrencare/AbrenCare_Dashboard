import { useAuth } from '../hooks/useAuth.js';
import { useDoctor } from '../hooks/useDoctor.js';

import { Btn, KeyValue, PageHead } from '../components/ui.jsx';

export default function SettingsPage() {
  const { doctor } = useAuth();
  const {
    S,
    act,
  } = useDoctor();

  return (
    <>
      <PageHead title="Settings & role information" desc="Doctor profile, workspace details and Clinical Lead responsibility." />
      <div className="grid g2">
        <div className="card">
          <h2>Doctor profile</h2>
          <KeyValue label="Name">{doctor.name}</KeyValue>
          <KeyValue label="Role">{doctor.role || 'Doctor'}</KeyValue>
          <KeyValue label="Time zone">{doctor.timezone || 'Africa/Addis_Ababa (EAT)'}</KeyValue>
          <KeyValue label="Booking management">Booking team</KeyValue>
          <Btn label="Edit availability" cls="block" onClick={() => act('nav', 'availability')} />
        </div>
        <div className="card">
          <h2>Extra responsibility, Clinical Lead</h2>
          <p className="smalltxt">Clinical Lead is an additional authorized responsibility, not a separate public dashboard.</p>
          <div className="soft gold"><p style={{ fontSize: 12 }}>Clinical Lead access is assigned by AbrenCare. Staff cannot select this permission themselves.</p></div>
          {S.lead ? <Btn label="Return to Doctor workspace" cls="block" onClick={() => act('switchLead')} /> : null}
        </div>
      </div>
    </>
  );
}
