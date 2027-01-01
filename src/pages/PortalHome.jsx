import { PORTALS } from '../platform/portals.js';
import { useWorkspace } from '../hooks/useWorkspace.js';
import { BrandLogo } from '../components/common/BrandLogo.jsx';

export default function PortalHome() {
  const { openPortal } = useWorkspace();
  return (
    <div className="portalhome">
      <header className="portalhome-top">
        <div className="brand">
          <BrandLogo size={56} />
          <div>
            <b>AbrenCare</b>
            <small>ETHIOPIA · CARE CONNECTED</small>
          </div>
        </div>
      </header>
      <main className="portalhome-main">
        <div className="eyebrow">ABRENCARE ETHIOPIA</div>
        <h1>Choose a workspace</h1>
        <p className="portalhome-lead">Choose one of the eight AbrenCare workspaces. Each view shows only the work that role is authorized to do.</p>
        <div className="portalgrid">
          {PORTALS.map((portal) => (
            <button key={portal.id} className="portalcard" onClick={() => openPortal(portal.id)}>
              <span className="l">{portal.brand}</span>
              <h2>{portal.name}</h2>
              <p>{portal.desc}</p>
              <div className="bottom">
                <b>{portal.person}</b>
                <span>Open workspace →</span>
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
