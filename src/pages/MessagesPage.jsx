import { useDoctor } from '../hooks/useDoctor.js';

import { Btn, PageHead } from '../components/ui.jsx';

export default function MessagesPage() {
  const {
    S,
    act,
    patientById,
  } = useDoctor();
  const byId = patientById;

  return (
    <>
      <PageHead title="Care Team Messages" desc="Secure staff communication about assigned patients, never a public chat room." />
      <div className="grid split">
        <div className="card">
          <h2>Inbox</h2>
          {S.messages.map((m) => (
            <div className="listrow" key={m.id}>
              <div className="round">◌</div>
              <div className="info">
                <b>{m.person}</b>
                <p>{m.body}</p>
                <span className="smalltxt">{byId(m.pid)?.name || ''} · {m.at}</span>
              </div>
              <Btn label="Reply" cls="small" onClick={() => act('reply', m.id)} />
            </div>
          ))}
        </div>
        <div className="card">
          <h2>Care-team communication rules</h2>
          <div className="soft">Send patient-specific information only through approved secure channels. The coordinator receives logistics tasks; a nurse or doctor handles clinical questions.</div>
          <div className="divider" />
          <Btn label="Review clinical tasks" cls="block" onClick={() => act('nav', 'today')} />
        </div>
      </div>
    </>
  );
}
