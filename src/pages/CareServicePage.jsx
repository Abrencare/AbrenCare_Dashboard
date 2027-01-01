import { useDoctor } from '../hooks/useDoctor.js';
import {
  serviceName,
} from '../data.js';
import { Badge, Btn, ServiceBadge } from '../components/ui.jsx';
import { AppointmentTable } from '../components/appointments/AppointmentTable.jsx';
import { ServiceHeader } from '../components/records/ServiceHeader.jsx';
import { ReportList } from '../components/reports/ReportList.jsx';

export default function CareServicePage({ service }) {
  const {
    S,
    act,
    patients: patientCatalog,
    patientById,
  } = useDoctor();
  const P = patientCatalog;
  const byId = patientById;

  const pats = P.filter((p) => p.service === service);
  const appointments = S.appointments.filter((a) => a.service === service);
  const tasks = S.tasks.filter((t) => t.service === service && t.status === 'Open');
  const head = (
    <>
      <ServiceHeader service={service} act={act} />
      <div className="tabs">
        {[['overview', 'Overview'], ['appointments', 'Appointments'], ['plans', 'Clinical care plans'], ['reports', 'Nurse reports']].map(([k, t]) => (
          <button key={k} className={`tab ${S.serviceTab === k ? 'on' : ''}`} onClick={() => act('serviceTab', k)}>{t}</button>
        ))}
      </div>
    </>
  );
  if (S.serviceTab === 'appointments') return <>{head}<AppointmentTable appointments={appointments} act={act} /></>;
  if (S.serviceTab === 'reports') return <>{head}<ReportList reports={S.nurseReports.filter((r) => r.service === service)} act={act} /></>;
  if (S.serviceTab === 'plans') {
    return (
      <>
        {head}
        <div className="grid g2">
          {pats.map((p) => (
            <div className="card" key={p.id}>
              <div className="row spread"><h2>{p.name}</h2><ServiceBadge service={service} /></div>
              <p className="smalltxt">Clinical plan only. Monthly price and contract stay in the coordinator/finance system.</p>
              <div className="soft">{service === 'family' ? 'Document nursing goals, doctor reviews and planned follow-ups.' : 'Document medical assessments, follow-up actions and staff instructions.'}</div>
              <div style={{ marginTop: 13 }}>
                <Btn label="Open clinical plan" cls="small" onClick={() => act('openPlanFor', p.id)} />
                <Btn label="Medical record" cls="small" onClick={() => act('recordPatient', p.id)} />
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }
  return (
    <>
      {head}
      <div className="grid split">
        <div className="card">
          <div className="row spread">
            <h2>Patients in {serviceName(service)}</h2>
            <Badge>{pats.length} assigned patients</Badge>
          </div>
          {pats.map((p) => (
            <div className="listrow" key={p.id}>
              <div className="round">{p.name.split(' ').map((x) => x[0]).join('')}</div>
              <div className="info"><b>{p.name}</b><p>{p.care} · {p.city}</p></div>
              <Btn label="Open record" cls="small" onClick={() => act('recordPatient', p.id)} />
            </div>
          ))}
        </div>
        <div className="card">
          <h2>Clinical work to review</h2>
          {tasks.length ? tasks.map((t) => (
            <div className="listrow" key={t.id}>
              <span className="round">!</span>
              <div className="info"><b>{t.title}</b><p>{byId(t.pid).name}</p></div>
              <Btn label="Review" cls="small" onClick={() => act('openTask', t.id)} />
            </div>
          )) : <p className="smalltxt">Nothing waiting for review.</p>}
          <div className="divider" />
          <h2>What happens next?</h2>
          <div className="steps">
            <div className="step"><span className="stepno">1</span><div><b>Doctor reviews clinical needs</b><p>Diagnosis, assessment and treatment decisions stay with clinical staff.</p></div></div>
            <div className="step"><span className="stepno">2</span><div><b>Care Coordinator arranges follow-up</b><p>Visits, staffing and family contact are handled outside this screen.</p></div></div>
          </div>
        </div>
      </div>
      <div className="sectionlabel">Scheduled {serviceName(service)} appointments</div>
      <AppointmentTable appointments={appointments} act={act} />
    </>
  );
}
