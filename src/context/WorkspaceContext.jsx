import { createContext, useMemo, useState } from 'react';
import { isPortalId } from '../platform/portals.js';

const KEY = 'abrencare-active-portal';

export const WorkspaceContext = createContext(null);

function readPortal() {
  try {
    const stored = localStorage.getItem(KEY) || '';
    return isPortalId(stored) ? stored : '';
  } catch {
    return '';
  }
}

export function WorkspaceProvider({ children }) {
  const [portal, setPortalState] = useState(readPortal);

  const value = useMemo(() => ({
    portal,
    openPortal: (id) => {
      if (!isPortalId(id)) return;
      setPortalState(id);
      try { localStorage.setItem(KEY, id); } catch { /* ignore */ }
    },
    leavePortal: () => {
      setPortalState('');
      try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    },
  }), [portal]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}
