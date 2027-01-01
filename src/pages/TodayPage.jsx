import { useDoctor } from '../hooks/useDoctor.js';
import {
  SERVICES,
  fmtDate,
  timeLabel,
} from '../data.js';
import { Badge, Btn, PageHead, ServiceBadge } from '../components/ui.jsx';
import { FollowupPanel } from '../components/followups/FollowupPanel.jsx';

export default function TodayPage() {
  const {
    S,
    act,
    patientById,
  } = useDoctor();
  const byId = patientById;

  const tasks = S.tasks.filter((t) => t.status === 'Open');
  const next = S.appointments.find((a) => a.service === 'digital' && a.status === 'Confirmed');
  return (
    <>
      <PageHead
        title="Good morning, Dr. Okafor"
        desc="Start by choosing a service, or open the next task that needs your attention."
        action={<><Btn label="Set my availability" onClick={() => act('nav', 'availability')} /><Btn label="Open Medical Records" onClick={() => act('nav', 'records')} /></>}
      />
      <div className="grid g3">
        {['family', 'executive', 'digital'].map((k) => {
          const info = SERVICES[k];
          const count = S.appointments.filter((a) => a.service === k && a.status === 'Confirmed').length;
          return (
            <div className={`servicecard ${k}`} key={k}>
              <span className="l">{k === 'family' ? 'HOME CARE' : k === 'executive' ? 'PERSONAL CARE' : 'ONLINE DOCTORS'}</span>
              <h2>{info.name}</h2>
              <p>{info.desc}</p>
              <div className="bottom">
                <div>
                  <b style={{ fontSize: 21 }}>{count}</b>
                  <span className="smalltxt"> confirmed appointment{count === 1 ? '' : 's'}</span>
                </div>
                <Btn label={k === 'digital' ? 'Open online consultations' : 'Open service'} cls={k === 'digital' ? 'blue small' : 'small'} onClick={() => act('nav', k)} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid split" style={{ marginTop: 18 }}>
        <div className="card">
          <div className="row spread">
            <h2>What needs your attention?</h2>
            <Badge type="warn">{tasks.length} clinical tasks</Badge>
          </div>
          {tasks.length ? tasks.map((t) => {
            const p = byId(t.pid);
            return (
              <div className="listrow" key={t.id}>
                <span className="round">{SERVICES[t.service].symbol}</span>
                <div className="info">
                  <div className="row" style={{ flexWrap: 'wrap' }}>
                    <b>{t.title} · {p.name}</b>
                    <ServiceBadge service={t.service} />
                  </div>
                  <p>{t.detail}</p>
                </div>
                <div className="tail"><Btn label="Review" cls="small" onClick={() => act('openTask', t.id)} /></div>
              </div>
            );
          }) : <p className="muted">All your tasks are reviewed.</p>}
        </div>
        <div className="card">
          <h2>Online consultation, next confirmed</h2>
          {next ? (
            <>
              <div className="soft blue">
                <div className="row spread">
                  <b>{byId(next.pid).name}</b>
                  <ServiceBadge service="digital" />
                </div>
                <p className="smalltxt" style={{ margin: '7px 0 12px' }}>{fmtDate(next.date)} · {timeLabel(next.time)} · 30-minute video appointment</p>
                <Btn label="Open online consultation room" cls="blue block" onClick={() => act('room', next.id)} />
              </div>
              <div className="subline">Open the consultation room to start the confirmed video visit.</div>
            </>
          ) : <p className="smalltxt">No confirmed online consultations.</p>}
          <div className="divider" />
          <h2>How this Doctor Portal works</h2>
          <div className="steps">
            {[['1', 'Choose a service', 'Family, Executive or Digital'], ['2', 'Open the patient or appointment', 'Only your assigned clinical work'], ['3', 'Document and follow up', 'Coordinator handles arrangements']].map(([n, t, d]) => (
              <div className="step" key={n}><span className="stepno">{n}</span><div><b>{t}</b><p>{d}</p></div></div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 18 }}><FollowupPanel followups={S.followups} act={act} /></div>
    </>
  );
}
