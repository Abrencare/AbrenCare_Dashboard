import { useDoctor } from '../../hooks/useDoctor.js';
import { Overlay } from '../overlays/Overlay.jsx';
import { Sidebar } from './Sidebar.jsx';
import { Topbar } from './Topbar.jsx';
import PageRouter from '../../pages/PageRouter.jsx';

export function AppShell() {
  const { S, act, overlay, toast } = useDoctor();
  return (
    <>
      <div className={`scrim ${S.navOpen ? 'on' : ''}`} onClick={() => act('closeNav')} />
      <div className="app">
        <Sidebar />
        <div className="mainlayout">
          <Topbar />
          <main className="page">
            <PageRouter />
            <footer className="footer">AbrenCare Ethiopia · Doctor Workspace</footer>
          </main>
        </div>
      </div>
      {overlay ? <Overlay /> : null}
      {toast ? <div className="toast" role="status">{toast}</div> : null}
    </>
  );
}
