import { useDoctor } from '../../hooks/useDoctor.js';
import { FollowupPanel } from '../followups/FollowupPanel.jsx';
import { Badge, Btn, ValV8 } from '../ui.jsx';

export function PatientTreatmentSection({ patient, info }) {
  const { S, act } = useDoctor();
  const plans = S.clinicalPlans.filter((x) => x.pid === patient.id);
  return (
    <>
      <div className="grid g2">
        <div className="card">
          <h2>Current treatment and nursing care</h2>
          <p className="smalltxt">What the care team has agreed to provide, and who is responsible.</p>
          {info.treatments.map((t) => (
            <div className="v8-treatment" key={t.name}>
              <b>{t.name}</b>
              <p className="smalltxt">{t.frequency}</p>
              <ValV8 label="Responsible" value={t.responsible} />
              <Badge>{t.status}</Badge>
            </div>
          ))}
        </div>
        <div className="card">
          <h2>Clinical care plans</h2>
          {plans.length ? plans.map((plan) => (
            <div className="v8-treatment" key={plan.id}>
              <b>{plan.title}</b>
              <p className="smalltxt">{plan.goals}</p>
              <Badge>{plan.status}</Badge>
              <div style={{ marginTop: 9 }}><Btn label="Review clinical plan" cls="small" onClick={() => act('openPlan', plan.id)} /></div>
            </div>
          )) : <p className="smalltxt">No signed clinical plan on file.</p>}
          <div className="soft" style={{ marginTop: 14 }}>Monthly pricing, invoices and commercial care agreements belong to the customer and Finance workflows, not the clinical treatment plan.</div>
        </div>
      </div>
      <div style={{ marginTop: 15 }}><FollowupPanel followups={S.followups} pid={patient.id} /></div>
    </>
  );
}
