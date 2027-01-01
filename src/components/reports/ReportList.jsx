import { useDoctor } from '../../hooks/useDoctor.js';
import { Badge, Btn, ServiceBadge } from '../ui.jsx';

export function ReportList({ reports }) {
  const {
    act,
    patientById,
  } = useDoctor();
  const byId = patientById;

  const waiting = reports.filter((r) => r.status === 'Needs doctor review').length;
  return (
    <div className="card">
      <div className="row spread">
        <h2>Nurse visit documentation</h2>
        <Badge type="warn">{waiting} awaiting doctor review</Badge>
      </div>
      {reports.length ? reports.map((r) => (
        <div className="listrow" key={r.id}>
          <span className="round">☷</span>
          <div className="info">
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <b>{byId(r.pid).name}</b>
              <ServiceBadge service={r.service} />
              <Badge>{r.status}</Badge>
            </div>
            <p>{r.type} · {r.date} · {r.author}</p>
            <p>{r.observations}</p>
          </div>
          <div className="tail">
            <Btn label="Read report" cls="small" onClick={() => act('openReport', r.id)} />
            <Btn label="Full record" cls="small" onClick={() => act('recordPatient', r.pid)} />
          </div>
        </div>
      )) : <p className="smalltxt">No reports found for this service.</p>}
    </div>
  );
}
