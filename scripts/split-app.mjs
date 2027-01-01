import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = fs.readFileSync(path.join(root, 'src/App.jsx'), 'utf8');

function extract(name) {
  const start = src.search(new RegExp(`^function ${name}\\(`, 'm'));
  if (start < 0) throw new Error(`Missing function ${name}`);
  const rest = src.slice(start);
  const nextFn = rest.slice(1).search(/^function /m);
  const nextExport = rest.slice(1).search(/^export default function /m);
  const candidates = [nextFn, nextExport].filter((n) => n >= 0);
  const cut = candidates.length ? Math.min(...candidates) + 1 : rest.length;
  return rest.slice(0, cut).trimEnd() + '\n';
}

function write(rel, contents) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

function hookBlock(hookPath) {
  return `import { useDoctor } from '${hookPath}';\n`;
}

function rewrite(code, { name, keep = [], isDefault = false, replaceOnClose = false }) {
  const sigEnd = code.indexOf(')');
  const bodyStart = code.indexOf('{', sigEnd);
  let inner = code.slice(bodyStart + 1);
  if (replaceOnClose) inner = inner.replaceAll('{onClose}', '{closeOverlay}').replaceAll('onClose={onClose}', 'onClose={closeOverlay}');
  const signature = keep.length ? `{ ${keep.join(', ')} }` : '';
  const header = `${isDefault ? 'export default' : 'export'} function ${name}(${signature}) {`;
  return `${header}
  const {
    S,
    act,
    setSearch,
    setFocus,
    noteDraft,
    setNoteDraft,
    overlay,
    closeOverlay,
    patients: patientCatalog,
    patientById,
  } = useDoctor();
  const P = patientCatalog;
  const byId = patientById;
${inner}`;
}

const pageData = `import {
  AV_DATES,
  AV_TIMES,
  LABS0,
  PATIENT_DETAILS_V8,
  SERVICES,
  VITALS0,
  ageV8,
  fmtDate,
  serviceName,
  timeLabel,
} from '../data.js';
`;
const pageUi = `import { Badge, Btn, Field, KeyValue, Metric, MiniVitalTable, PageHead, ServiceBadge, TrendChart, ValV8 } from '../components/ui.jsx';\n`;
const nestedData = pageData.replaceAll('../data.js', '../../data.js');

write('src/components/ui.jsx', fs.readFileSync(path.join(root, 'src/ui.jsx'), 'utf8').replace("from './data.js'", "from '../data.js'"));

write('src/components/appointments/AppointmentTable.jsx', `${hookBlock('../../hooks/useDoctor.js')}import { fmtDate } from '../../data.js';
import { Badge, Btn, ServiceBadge } from '../ui.jsx';

${rewrite(extract('AppointmentTable'), { name: 'AppointmentTable', keep: ['appointments'] })}`);

write('src/components/reports/ReportList.jsx', `${hookBlock('../../hooks/useDoctor.js')}import { Badge, Btn, ServiceBadge } from '../ui.jsx';

${rewrite(extract('ReportList'), { name: 'ReportList', keep: ['reports'] })}`);

write('src/components/common/ServiceFilters.jsx', `${hookBlock('../../hooks/useDoctor.js')}
${rewrite(extract('ServiceFilters'), { name: 'ServiceFilters', keep: ['filter'] })}`);

write('src/components/followups/FollowupCard.jsx', `${hookBlock('../../hooks/useDoctor.js')}import { Badge, Btn, ServiceBadge } from '../ui.jsx';

${rewrite(extract('FollowupCard'), { name: 'FollowupCard', keep: ['followup'] })}`);

write('src/components/followups/FollowupPanel.jsx', `${hookBlock('../../hooks/useDoctor.js')}import { Badge } from '../ui.jsx';
import { FollowupCard } from './FollowupCard.jsx';

${rewrite(extract('FollowupPanel'), { name: 'FollowupPanel', keep: ['followups', 'pid = null', 'bare = false'] })}`);

write('src/components/records/ServiceHeader.jsx', `${hookBlock('../../hooks/useDoctor.js')}import { SERVICES } from '../../data.js';
import { Btn } from '../ui.jsx';

${rewrite(extract('ServiceHeader'), { name: 'ServiceHeader', keep: ['service'] })}`);

write('src/components/records/PatientSelect.jsx', `${hookBlock('../../hooks/useDoctor.js')}import { serviceName } from '../../data.js';
import { Btn } from '../ui.jsx';

${rewrite(extract('PatientSelect'), { name: 'PatientSelect' })}`);

write('src/components/records/PatientHeader.jsx', `${hookBlock('../../hooks/useDoctor.js')}import { PATIENT_DETAILS_V8, ageV8 } from '../../data.js';
import { Badge, ServiceBadge, ValV8 } from '../ui.jsx';

${rewrite(extract('PatientHeader'), { name: 'PatientHeader', keep: ['pid'] })}`);

write('src/components/records/ClinicalRecords.jsx', `${hookBlock('../../hooks/useDoctor.js')}${nestedData}import { Badge, Btn, KeyValue, Metric, MiniVitalTable, ServiceBadge, TrendChart } from '../ui.jsx';
import { FollowupPanel } from '../followups/FollowupPanel.jsx';
import { ReportList } from '../reports/ReportList.jsx';

${rewrite(extract('ClinicalRecords'), { name: 'ClinicalRecords', keep: ['pid'] })}`);

write('src/pages/RecordsPage.jsx', `${hookBlock('../hooks/useDoctor.js')}${pageData}import { Badge, Btn, PageHead, ServiceBadge, ValV8 } from '../components/ui.jsx';
import { ClinicalRecords } from '../components/records/ClinicalRecords.jsx';
import { FollowupPanel } from '../components/followups/FollowupPanel.jsx';
import { PatientHeader } from '../components/records/PatientHeader.jsx';
import { PatientSelect } from '../components/records/PatientSelect.jsx';

${rewrite(extract('RecordsPage'), { name: 'RecordsPage', isDefault: true })}`);

const pages = {
  TodayPage: `import { FollowupPanel } from '../components/followups/FollowupPanel.jsx';\n`,
  CareServicePage: `import { AppointmentTable } from '../components/appointments/AppointmentTable.jsx';\nimport { ServiceHeader } from '../components/records/ServiceHeader.jsx';\nimport { ReportList } from '../components/reports/ReportList.jsx';\n`,
  DigitalServicePage: `import { AppointmentTable } from '../components/appointments/AppointmentTable.jsx';\nimport { ServiceHeader } from '../components/records/ServiceHeader.jsx';\n`,
  AppointmentsPage: `import { AppointmentTable } from '../components/appointments/AppointmentTable.jsx';\nimport { ServiceFilters } from '../components/common/ServiceFilters.jsx';\n`,
  AvailabilityPage: '',
  PatientsPage: `import { ServiceFilters } from '../components/common/ServiceFilters.jsx';\n`,
  ReportsPage: `import { ServiceFilters } from '../components/common/ServiceFilters.jsx';\nimport { ReportList } from '../components/reports/ReportList.jsx';\n`,
  DocumentationPage: `import { ServiceFilters } from '../components/common/ServiceFilters.jsx';\n`,
  PrescriptionsPage: `import { ServiceFilters } from '../components/common/ServiceFilters.jsx';\n`,
  PlansPage: `import { ServiceFilters } from '../components/common/ServiceFilters.jsx';\n`,
  MessagesPage: '',
  LeadPage: '',
  SettingsPage: '',
  NotePage: '',
};

const keep = {
  CareServicePage: ['service'],
};

for (const [name, extra] of Object.entries(pages)) {
  write(`src/pages/${name}.jsx`, `${hookBlock('../hooks/useDoctor.js')}${pageData}${pageUi}${extra}
${rewrite(extract(name), { name, isDefault: true, keep: keep[name] || [] })}`);
}

write('src/pages/FamilyCarePage.jsx', `import CareServicePage from './CareServicePage.jsx';

export default function FamilyCarePage() {
  return <CareServicePage service="family" />;
}
`);

write('src/pages/ExecutiveHealthPage.jsx', `import CareServicePage from './CareServicePage.jsx';

export default function ExecutiveHealthPage() {
  return <CareServicePage service="executive" />;
}
`);

write('src/pages/DigitalConsultationPage.jsx', `import DigitalServicePage from './DigitalServicePage.jsx';

export default function DigitalConsultationPage() {
  return <DigitalServicePage />;
}
`);

write('src/components/overlays/ModalShell.jsx', extract('ModalShell').replace('function ModalShell', 'export function ModalShell'));

write('src/components/overlays/Overlay.jsx', `${hookBlock('../../hooks/useDoctor.js')}${nestedData}import { Badge, Btn, Field, KeyValue, ServiceBadge } from '../ui.jsx';
import { FollowupPanel } from '../followups/FollowupPanel.jsx';
import { ModalShell } from './ModalShell.jsx';

${rewrite(extract('Overlay'), { name: 'Overlay', replaceOnClose: true })}`);

console.log('split complete');
