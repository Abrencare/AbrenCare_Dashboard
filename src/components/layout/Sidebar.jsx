import { useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useDoctor } from '../../hooks/useDoctor.js';
import { useWorkspace } from '../../hooks/useWorkspace.js';
import { BrandLogo } from '../common/BrandLogo.jsx';

export function Sidebar() {
  const { S, act } = useDoctor();
  const { doctor } = useAuth();
  const { leavePortal } = useWorkspace();
  const sections = useMemo(() => {
    const items = [
      ['START HERE', [['today', '⌂', 'Today']]],
      ['THREE SERVICES', [['family', '♥', 'Family Care'], ['executive', '◆', 'Executive Health'], ['digital', '▣', 'Digital Consultation']]],
      ['SCHEDULE', [['availability', '▦', 'My Availability'], ['appointments', '◷', 'Appointments']]],
      ['CLINICAL TOOLS', [['patients', '♙', 'My Patients'], ['records', '▤', 'Medical Records'], ['documentation', '✎', 'Clinical Notes'], ['prescriptions', '✚', 'Prescriptions'], ['plans', '◈', 'Clinical Care Plans'], ['messages', '◌', 'Care Team Messages']]],
      ['ACCOUNT', [['settings', '⚙', 'Settings']]],
    ];
    if (S.lead) items[3][1].push(['lead', '✓', 'Clinical Lead Reviews']);
    return items;
  }, [S.lead]);

  return (
    <aside className={`sidebar ${S.navOpen ? 'open' : ''}`}>
      <div className="brand">
        <BrandLogo size={48} />
        <div>
          <b>AbrenCare</b>
          <small>ETHIOPIA · DOCTOR WORKSPACE</small>
        </div>
      </div>
      <div className="person">
        <b>{doctor.name}</b>
        <small>{S.lead ? doctor.leadTitle || 'Doctor + Clinical Lead' : doctor.title}</small>
      </div>
      <button className="backportal" onClick={leavePortal}>← Back to portals</button>
      <div className="nav">
        {sections.map(([title, links]) => (
          <div key={title}>
            <div className="navtitle">{title}</div>
            {links.map(([key, sym, label]) => (
              <button key={key} className={`navbtn ${key === S.page ? 'on' : ''} ${['family', 'executive', 'digital'].includes(key) ? key : ''}`} onClick={() => act('nav', key)}>
                <span className="sym">{sym}</span>
                {label}
                {key === 'digital' ? <span className="pillmini">VIDEO</span> : null}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="sidefoot">
        <strong>AbrenCare Ethiopia</strong>
        Doctor workspace for assigned patients and clinical work.
      </div>
    </aside>
  );
}
