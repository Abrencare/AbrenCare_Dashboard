import { pageTitle } from '../../data.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDoctor } from '../../hooks/useDoctor.js';
import { useWorkspace } from '../../hooks/useWorkspace.js';
import { Btn } from '../ui.jsx';

export function Topbar() {
  const { S, act } = useDoctor();
  const { doctor } = useAuth();
  const { leavePortal } = useWorkspace();
  return (
    <header className="topbar">
      <div className="row">
        <button className="hamb" onClick={() => act('toggleNav')}>☰</button>
        <span className="breadcrumb">Doctor Workspace &nbsp;/&nbsp; <b>{pageTitle(S.page)}</b></span>
      </div>
      <div className="topright">
        <div className="doctor">{doctor.name}<span>All times shown in Ethiopia time (EAT)</span></div>
        <Btn label="← Back to portals" cls="small" onClick={leavePortal} />
        <Btn label="Customer app" cls="small" onClick={() => act('phone')} />
      </div>
    </header>
  );
}
