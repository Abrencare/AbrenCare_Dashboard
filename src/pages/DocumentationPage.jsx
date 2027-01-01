import { useDoctor } from '../hooks/useDoctor.js';
import {
  fmtDate,
  serviceName,
} from '../data.js';
import { Badge, Btn, PageHead, ServiceBadge } from '../components/ui.jsx';
import { ServiceFilters } from '../components/common/ServiceFilters.jsx';

export default function DocumentationPage() {
  const {
    S,
    act,
    patientById,
  } = useDoctor();
  const byId = patientById;

  return (
    <>
      <PageHead title="Clinical Notes" desc="Write and sign a SOAP note after a visit. This is separate from the short update a customer may receive." action={<Btn label="Medical Records" onClick={() => act('nav', 'records')} />} />
      <ServiceFilters filter={S.filter} act={act} />
      <div className="card">
        <h2>Notes for my consultations</h2>
        {S.appointments.filter((a) => S.filter === 'all' || a.service === S.filter).map((a) => {
          const note = S.notes[a.id];
          return (
            <div className="listrow" key={a.id}>
              <div className="info"><b>{byId(a.pid).name} · {a.type}</b><p>{fmtDate(a.date)} · {a.time} EAT · {serviceName(a.service)}</p></div>
              <ServiceBadge service={a.service} />
              <Badge>{note?.signed ? 'Signed' : note?.subjective ? 'Draft' : 'Not started'}</Badge>
              <Btn label={note?.signed ? 'View signed note' : 'Write note'} cls="small" onClick={() => act('openNote', a.id)} />
            </div>
          );
        })}
      </div>
      <div className="soft" style={{ marginTop: 14 }}>A signed note stays read-only. Corrections must be made through a traceable amendment process. Prescriptions and care plans are separate medical actions.</div>
    </>
  );
}
