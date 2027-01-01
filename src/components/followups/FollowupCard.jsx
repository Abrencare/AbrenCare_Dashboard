import { useDoctor } from '../../hooks/useDoctor.js';
import { Badge, Btn, ServiceBadge } from '../ui.jsx';

export function FollowupCard({ followup }) {
  const {
    act,
    patientById,
  } = useDoctor();
  const byId = patientById;

  const patient = byId(followup.pid);
  const tone = followup.status === 'Reviewed by doctor' ? 'ok' : followup.status === 'Completed by coordinator' ? 'blue' : 'warn';
  return (
    <div className="listrow">
      <span className="round">↗</span>
      <div className="info">
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <b>{followup.title} · {patient.name}</b>
          <ServiceBadge service={patient.service} />
        </div>
        <p>{followup.owner} · Due {followup.due} · {followup.detail}</p>
        <div style={{ marginTop: 5 }}><Badge type={tone}>{followup.status}</Badge></div>
      </div>
      <div className="tail">
        <Btn label="View follow-up" cls="small" onClick={() => act('openFollowup', followup.id)} />
      </div>
    </div>
  );
}
