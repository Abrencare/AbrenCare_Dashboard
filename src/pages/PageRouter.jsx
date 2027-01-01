import { useDoctor } from '../hooks/useDoctor.js';
import AppointmentsPage from './AppointmentsPage.jsx';
import AvailabilityPage from './AvailabilityPage.jsx';
import DigitalConsultationPage from './DigitalConsultationPage.jsx';
import DocumentationPage from './DocumentationPage.jsx';
import ExecutiveHealthPage from './ExecutiveHealthPage.jsx';
import FamilyCarePage from './FamilyCarePage.jsx';
import LeadPage from './LeadPage.jsx';
import MessagesPage from './MessagesPage.jsx';
import NotePage from './NotePage.jsx';
import PatientsPage from './PatientsPage.jsx';
import PlansPage from './PlansPage.jsx';
import PrescriptionsPage from './PrescriptionsPage.jsx';
import RecordsPage from './RecordsPage.jsx';
import ReportsPage from './ReportsPage.jsx';
import SettingsPage from './SettingsPage.jsx';
import TodayPage from './TodayPage.jsx';

export default function PageRouter() {
  const { S } = useDoctor();
  switch (S.page) {
    case 'today': return <TodayPage />;
    case 'family': return <FamilyCarePage />;
    case 'executive': return <ExecutiveHealthPage />;
    case 'digital': return <DigitalConsultationPage />;
    case 'availability': return <AvailabilityPage />;
    case 'appointments': return <AppointmentsPage />;
    case 'patients': return <PatientsPage />;
    case 'records': return <RecordsPage />;
    case 'reports': return <ReportsPage />;
    case 'documentation': return <DocumentationPage />;
    case 'prescriptions': return <PrescriptionsPage />;
    case 'plans': return <PlansPage />;
    case 'messages': return <MessagesPage />;
    case 'lead': return S.lead ? <LeadPage /> : <SettingsPage />;
    case 'settings': return <SettingsPage />;
    case 'note': return <NotePage />;
    default: return <TodayPage />;
  }
}
