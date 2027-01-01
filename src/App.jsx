import { PlatformProvider } from './context/PlatformContext.jsx';
import { WorkspaceProvider } from './context/WorkspaceContext.jsx';
import { PortalShell } from './components/layout/PortalShell.jsx';
import { useWorkspace } from './hooks/useWorkspace.js';
import PortalHome from './pages/PortalHome.jsx';

function WorkspaceRouter() {
  const { portal } = useWorkspace();
  if (!portal) return <PortalHome />;
  return (
    <PlatformProvider portal={portal}>
      <PortalShell />
    </PlatformProvider>
  );
}

export default function App() {
  return (
    <WorkspaceProvider>
      <WorkspaceRouter />
    </WorkspaceProvider>
  );
}
