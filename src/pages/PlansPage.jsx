import { useDoctor } from '../hooks/useDoctor.js';

import { Badge, Btn, PageHead, ServiceBadge } from '../components/ui.jsx';
import { ServiceFilters } from '../components/common/ServiceFilters.jsx';

export default function PlansPage() {
  const {
    S,
    act,
    patientById,
  } = useDoctor();
  const byId = patientById;

  const list = S.clinicalPlans.filter((x) => S.filter === 'all' || x.service === S.filter);
  return (
    <>
      <PageHead title="Clinical Care Plans" desc="A doctor reviews treatment goals and follow-up instructions. These are NOT the customer’s monthly price agreements." />
      <ServiceFilters filter={S.filter} act={act} />
      <div className="card">
        <h2>Doctor and nursing plans</h2>
        {list.map((plan) => (
          <div className="listrow" key={plan.id}>
            <span className="round">◈</span>
            <div className="info"><b>{byId(plan.pid).name} · {plan.title}</b><p>{plan.followup}</p></div>
            <ServiceBadge service={plan.service} />
            <Badge>{plan.status}</Badge>
            <Btn label="Review plan" cls="small" onClick={() => act('openPlan', plan.id)} />
          </div>
        ))}
      </div>
      <div className="soft" style={{ marginTop: 14 }}>The Care Coordinator handles the customer's service agreement and monthly fee. The doctor sees clinical instructions and reviews, not private pricing.</div>
    </>
  );
}
