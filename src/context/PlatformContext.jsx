import { createContext, useEffect, useMemo, useState } from 'react';
import { cloneSeed, portalById } from '../platform/portals.js';
import { createPlatformActions } from '../lib/platformActions.js';

export const PlatformContext = createContext(null);

const STORE = 'abrencare-platform-v1';

function loadDb() {
  try {
    const stored = localStorage.getItem(STORE);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return cloneSeed();
}

export function PlatformProvider({ portal, children }) {
  const [db, setDb] = useState(loadDb);
  const [toast, setToast] = useState('');
  const [overlay, setOverlay] = useState(null);
  const [ui, setUi] = useState({
    page: 'today',
    filter: 'all',
    search: '',
    navOpen: false,
    invoiceFilter: 'all',
    oversightFilter: 'all',
    recordType: 'all',
    recordPatient: 'all',
    mailFolder: 'inbox',
    mailId: null,
    patientTab: 'overview',
    focusPatient: 'p-ethan',
    focusVisit: 'VIS-201',
    customerId: 'selam',
    phoneTab: 'home',
    serviceTab: 'overview',
    availabilityType: 'video',
    patientSection: 'overview',
    rxPatient: 'p-ethan',
  });

  useEffect(() => {
    setUi((prev) => ({
      ...prev,
      page: 'today',
      navOpen: false,
      search: '',
      filter: 'all',
      serviceTab: 'overview',
      patientSection: 'overview',
    }));
    setOverlay(null);
  }, [portal]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const act = useMemo(
    () => createPlatformActions({ db, setDb, ui, setUi, setOverlay, notify: setToast, portal }),
    [db, ui, portal],
  );

  const value = useMemo(() => ({
    portal,
    profile: portalById(portal),
    db,
    ui,
    overlay,
    toast,
    act,
    setUi,
  }), [portal, db, ui, overlay, toast, act]);

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}
