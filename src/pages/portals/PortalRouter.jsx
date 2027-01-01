import { usePlatform } from '../../hooks/usePlatform.js';
import {
  HelpPage,
  IncidentsPage,
  InsightsPage,
  MessagesPage,
  PatientsPage,
  PlansPage,
  RequestsPage,
  ServicePage,
  StaffPage,
  StaffTodayPage,
  TasksPage,
  VisitsPage,
} from './StaffPages.jsx';
import {
  NurseChartPage,
  NurseDoctorUpdatesPage,
  NurseHandoverPage,
  NurseMedicalPage,
  NurseMedsPage,
  NursePatientsPage,
  NurseReportsPage,
  NurseServicePage,
  NurseSettingsPage,
  NurseTodayPage,
  NurseVisitWorkPage,
  NurseVisitsPage,
} from './NursePages.jsx';
import {
  AccountsPage,
  AuditPage,
  BillingPage,
  FollowthroughPage,
  IntegrationsPage,
  InvoicesPage,
  PaymentsPage,
  PermissionsPage,
  ReconciliationPage,
  RefundsPage,
} from './FinanceAdminPages.jsx';
import {
  DoctorAppointmentsPage,
  DoctorAvailabilityPage,
  DoctorMedicalPage,
  DoctorNotesPage,
  DoctorPatientsPage,
  DoctorPlansPage,
  DoctorReportsPage,
  DoctorReviewsPage,
  DoctorRxPage,
  DoctorServicePage,
  DoctorTodayPage,
} from './DoctorPages.jsx';

export default function PortalRouter() {
  const { portal, ui } = usePlatform();
  if (portal === 'doctor') {
    if (['family', 'executive', 'digital'].includes(ui.page)) return <DoctorServicePage service={ui.page} />;
    switch (ui.page) {
      case 'availability': return <DoctorAvailabilityPage />;
      case 'appointments': return <DoctorAppointmentsPage />;
      case 'patients': return <DoctorPatientsPage />;
      case 'medical': return <DoctorMedicalPage />;
      case 'reports': return <DoctorReportsPage />;
      case 'notes': return <DoctorNotesPage />;
      case 'prescriptions': return <DoctorRxPage />;
      case 'careplans': return <DoctorPlansPage />;
      case 'messages': return <MessagesPage />;
      case 'reviews': return <DoctorReviewsPage />;
      default: return <DoctorTodayPage />;
    }
  }
  if (portal === 'nurse') {
    if (['family', 'executive', 'digital'].includes(ui.page)) return <NurseServicePage service={ui.page} />;
    switch (ui.page) {
      case 'visits': return <NurseVisitsPage />;
      case 'patients': return <NursePatientsPage />;
      case 'chart': return <NurseChartPage />;
      case 'visitwork': return <NurseVisitWorkPage />;
      case 'medical': return <NurseMedicalPage />;
      case 'medchecks': return <NurseMedsPage />;
      case 'reports': return <NurseReportsPage />;
      case 'handover': return <NurseHandoverPage />;
      case 'doctorupdates': return <NurseDoctorUpdatesPage />;
      case 'messages': return <MessagesPage />;
      case 'settings': return <NurseSettingsPage />;
      default: return <NurseTodayPage />;
    }
  }
  if (['family', 'executive', 'digital'].includes(ui.page)) return <ServicePage service={ui.page} />;
  switch (ui.page) {
    case 'requests': return <RequestsPage />;
    case 'patients': return <PatientsPage />;
    case 'visits':
    case 'appointments': return <VisitsPage />;
    case 'proposals':
    case 'readiness':
    case 'agreements': return <PlansPage />;
    case 'tasks': return <TasksPage />;
    case 'incidents': return <IncidentsPage />;
    case 'staff': return <StaffPage />;
    case 'messages': return <MessagesPage />;
    case 'insights': return <InsightsPage />;
    case 'help': return <HelpPage />;
    case 'invoices': return <InvoicesPage />;
    case 'payments': return <PaymentsPage />;
    case 'reconciliation': return <ReconciliationPage />;
    case 'billing': return <BillingPage />;
    case 'refunds': return <RefundsPage />;
    case 'accounts': return <AccountsPage />;
    case 'permissions': return <PermissionsPage />;
    case 'audit': return <AuditPage />;
    case 'integrations': return <IntegrationsPage />;
    case 'followthrough': return <FollowthroughPage />;
    default: return <StaffTodayPage />;
  }
}
