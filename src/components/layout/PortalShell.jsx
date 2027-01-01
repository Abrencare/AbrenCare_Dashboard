import { PORTALS, ROLE_PAGES, portalById } from '../../platform/portals.js';
import { usePlatform } from '../../hooks/usePlatform.js';
import { useWorkspace } from '../../hooks/useWorkspace.js';
import { pageLabel } from '../../lib/platformActions.js';
import PortalRouter from '../../pages/portals/PortalRouter.jsx';
import PortalOverlay from '../portals/PortalOverlay.jsx';
import CustomerPreview from '../portals/CustomerPreview.jsx';
import { PBtn } from '../portals/PortalKit.jsx';
import { BrandLogo } from '../common/BrandLogo.jsx';

export function PortalShell() {
  const { portal, db, ui, overlay, toast, act } = usePlatform();
  const { leavePortal, openPortal } = useWorkspace();
  const profile = portalById(portal);
  const pages = groupPages(ROLE_PAGES[portal] || []);
  const counts = {
    requests: db.requests.filter((item) => item.status === 'New').length,
    tasks: db.tasks.filter((item) => item.status === 'Open' && (portal === 'coordinator' ? item.role === 'coordinator' : portal === 'bookings' ? item.role === 'bookings' : true)).length,
    incidents: db.incidents.filter((item) => item.status !== 'Resolved').length,
    reconciliation: (db.discrepancies || []).filter((item) => item.status !== 'Resolved').length,
    followthrough: db.tasks.filter((item) => item.status === 'Open').length,
  };

  return (
    <>
      <div className={`scrim ${ui.navOpen ? 'on' : ''}`} onClick={() => act('closeNav')} />
      <div className="app">
        <aside className={`sidebar ${ui.navOpen ? 'open' : ''}`}>
          <div className="brand">
            <BrandLogo size={48} />
            <div>
              <b>AbrenCare</b>
              <small>ETHIOPIA · CARE CONNECTED</small>
            </div>
          </div>
          <div className="person">
            <small className="workspace-label">YOUR WORKSPACE</small>
            <b>{profile.name}</b>
            <small>One platform, permission-based views</small>
          </div>
          <button className="backportal" onClick={leavePortal}>← Back to portals</button>
          <div className="nav">
            {pages.map(([title, links]) => (
              <div key={title}>
                <div className="navtitle">{title}</div>
                {links.map(([key, sym, label]) => (
                  <button key={key} className={`navbtn ${key === ui.page ? 'on' : ''} ${['family', 'executive', 'digital'].includes(key) ? key : ''}`} onClick={() => act('nav', key)}>
                    <span className="sym">{sym}</span>
                    {label}
                    {counts[key] ? <span className="pillmini">{counts[key]}</span> : null}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div className="sidefoot">
            <strong>AbrenCare Ethiopia</strong>
            Care records stay connected across every workspace.
          </div>
        </aside>
        <div className="mainlayout">
          <header className="topbar">
            <div className="row">
              <button className="hamb" onClick={() => act('toggleNav')}>☰</button>
              <span className="breadcrumb">Workspace / <b>{pageLabel(portal, ui.page, ROLE_PAGES[portal])}</b></span>
            </div>
            <div className="topright">
              <PBtn label="Customer app" cls="small" onClick={() => act('open', 'customer:app')} />
              <select className="roleSelect" aria-label="Switch workspace" value={portal} onChange={(event) => openPortal(event.target.value)}>
                {PORTALS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              <PBtn label="← Back to portals" cls="small" onClick={leavePortal} />
            </div>
          </header>
          <main className="page">
            <PortalRouter />
            <footer className="footer">AbrenCare Ethiopia · {profile.name}</footer>
          </main>
        </div>
      </div>
      {overlay?.kind === 'customer' ? <CustomerPreview /> : overlay ? <PortalOverlay /> : null}
      {toast ? <div className="toast" role="status">{toast}</div> : null}
    </>
  );
}

function groupPages(pages) {
  const sections = [];
  pages.forEach(([group, id, label, icon]) => {
    if (group || !sections.length) sections.push([group || 'WORKSPACE', []]);
    sections[sections.length - 1][1].push([id, icon, label]);
  });
  return sections;
}
