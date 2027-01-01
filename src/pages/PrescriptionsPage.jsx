import { useDoctor } from '../hooks/useDoctor.js';

import { Badge, Btn, Metric, PageHead, ServiceBadge } from '../components/ui.jsx';
import { ServiceFilters } from '../components/common/ServiceFilters.jsx';

export default function PrescriptionsPage() {
  const {
    S,
    act,
    patientById,
  } = useDoctor();
  const byId = patientById;

  const list = S.prescriptions.filter((x) => S.filter === 'all' || x.service === S.filter);
  return (
    <>
      <PageHead title="Prescriptions" desc="Review medication requests and sign prescriptions after a complete clinical check." />
      <ServiceFilters filter={S.filter} act={act} />
      <div className="grid g3">
        <Metric title="Needs review" value={list.filter((x) => x.status === 'Needs doctor review').length} desc="Renewal requests requiring assessment" />
        <Metric title="Draft" value={list.filter((x) => x.status === 'Draft').length} desc="Not signed" />
        <Metric title="Signed" value={list.filter((x) => x.status === 'Signed').length} desc="Prescriptions signed by the doctor" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <h2>Prescription queue</h2>
        {list.map((x) => (
          <div className="listrow" key={x.id}>
            <span className="round">✚</span>
            <div className="info"><b>{byId(x.pid).name}</b><p>{x.type} · {x.medication} · {x.strength}</p></div>
            <ServiceBadge service={x.service} />
            <Badge>{x.status}</Badge>
            <Btn label="Review" cls="small" onClick={() => act('openPrescription', x.id)} />
          </div>
        ))}
      </div>
      <div className="soft" style={{ marginTop: 14 }}>Prescribing requires a verified authorized prescriber, current medication and allergy checks, a secure signature and any required pharmacy or national-system integration.</div>
    </>
  );
}
