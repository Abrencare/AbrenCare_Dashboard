import { usePlatform } from '../../hooks/usePlatform.js';
import { PBtn, PFilters, PMetric, PNotice, PRow, PortalHead, PSearch, PService, PSteps, PTable, PKV, ServiceTiles, money } from '../../components/portals/PortalKit.jsx';
import { customerById, matches, patientName, personById, serviceName, staffName } from '../../platform/helpers.js';
import { portalById } from '../../platform/portals.js';

function useStaff() {
  const ctx = usePlatform();
  const { db, ui, act, portal } = ctx;
  const profile = portalById(portal);
  const pn = (id) => patientName(db, id);
  const filteredService = (items) => (ui.filter === 'all' ? items : items.filter((item) => item.service === ui.filter));
  return { ...ctx, profile, pn, filteredService };
}

function Head({ title, desc, action }) {
  const { profile } = useStaff();
  return <PortalHead eyebrow={`ABRENCARE · ${profile.name.toUpperCase()}`} title={title} desc={desc} action={action} />;
}

export function StaffTodayPage() {
  const { portal, db, act, pn } = useStaff();
  if (portal === 'coordinator') return <CoordinatorToday />;
  if (portal === 'operations') return <OperationsToday />;
  if (portal === 'finance') return <FinanceToday />;
  if (portal === 'bookings') return <BookingsToday />;
  if (portal === 'admin') return <AdminToday />;
  if (portal === 'leadership') return <LeadershipToday />;
  return null;
}

function CoordinatorToday() {
  const { db, act, pn } = useStaff();
  const urgent = db.incidents.find((item) => item.severity === 'Urgent' && item.status !== 'Resolved');
  const items = db.requests.filter((item) => item.status !== 'Booking confirmed');
  return (
    <>
      <Head title="Today’s care operations" desc="Who needs attention, what comes next and who is responsible." action={<PBtn label="Review care requests" cls="primary" onClick={() => act('nav', 'requests')} />} />
      <div className="grid g4">
        <PMetric icon="requests" tone="sage" title="New customer requests" value={db.requests.filter((item) => item.status === 'New').length} desc="Need first response" />
        <PMetric icon="visits" tone="ice" title="Visits needing assignment" value={db.visits.filter((item) => item.status === 'Needs assignment').length} desc="Qualified staff required" />
        <PMetric icon="proposals" tone="sand" title="Proposals awaiting customer" value={db.plans.filter((item) => item.status === 'Proposal sent').length} desc="Private agreement sent" />
        <PMetric icon="reviews" tone="rose" title="Clinical / price reviews pending" value={db.plans.filter((item) => !item.clinical || !item.finance).length} desc="For authorized reviewers" />
      </div>
      {urgent ? <div className="soft warn" style={{ marginTop: 15 }}><b>Urgent concern needs attention, {pn(urgent.patientId)}</b><p>{urgent.description} · Owner: {urgent.owner}</p><PBtn label="Review concern" cls="small" onClick={() => act('open', `incident:${urgent.id}`)} /></div> : null}
      <div className="grid split" style={{ marginTop: 15 }}>
        <div className="card">
          <div className="row spread"><h2>What needs action today</h2><PBtn label="All tasks" cls="small" onClick={() => act('nav', 'tasks')} /></div>
          {items.map((item) => <PRow key={item.id} title={`${pn(item.patientId)} · ${serviceName(item.service)}`} desc={`${item.next} · ${item.owner} · Due ${item.due}`} marker={item.status === 'New' ? 'red' : ''} action={<PBtn label="Open" cls="small" onClick={() => act('open', `request:${item.id}`)} />} />)}
          {db.visits.filter((item) => item.status === 'Needs assignment').slice(0, 2).map((item) => <PRow key={item.id} title={`Unassigned visit · ${pn(item.patientId)}`} desc={`${item.type} · ${item.date}`} action={<PBtn label="Open" cls="small" onClick={() => act('open', `visit:${item.id}`)} />} />)}
        </div>
        <div className="stack">
          <div className="card">
            <h2>Customer-to-care journey</h2>
            <PSteps items={[['Request received', 'Family or executive customer asks for care.', true], ['Assess and propose', 'Clinician reviews needs. Finance checks private terms.', false], ['Approve and arrange', 'Customer accepts, staffing and billing setup are confirmed.', false], ['Deliver and document', 'Actual visits and authorized reports.', false]]} />
          </div>
          <div className="card">
            <h2>Safety & follow-ups</h2>
            <PKV label="Unresolved issues">{db.incidents.filter((item) => item.status !== 'Resolved').length}</PKV>
            <PKV label="Open coordinator tasks">{db.tasks.filter((item) => item.status === 'Open' && item.role === 'coordinator').length}</PKV>
            <div className="row" style={{ marginTop: 12 }}><PBtn label="Incidents" onClick={() => act('nav', 'incidents')} /><PBtn label="Tasks" onClick={() => act('nav', 'tasks')} /></div>
            <div style={{ marginTop: 10 }}><PBtn label="Preview customer app" cls="small" onClick={() => act('open', 'customer:app')} /></div>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 20 }}><ServiceTiles onOpen={(id) => act('nav', id)} /></div>
    </>
  );
}

function OperationsToday() {
  const { db, act } = useStaff();
  return (
    <>
      <Head title="Today’s service operations" desc="Monitor delivery, staff coverage and service problems across all three services." action={<PBtn label="Review coverage" cls="primary" onClick={() => act('nav', 'staff')} />} />
      <div className="grid g4">
        <PMetric title="Visits needing staff" value={db.visits.filter((item) => item.status === 'Needs assignment').length} desc="Assign a qualified professional" />
        <PMetric title="Missed visits" value={db.visits.filter((item) => item.status === 'Missed').length} desc="Customer recovery required" />
        <PMetric title="Plans in setup" value={db.plans.filter((item) => item.customer && item.status !== 'Active').length} desc="Check every readiness gate" />
        <PMetric title="Unresolved incidents" value={db.incidents.filter((item) => item.status !== 'Resolved').length} desc="Requires owner and documented action" />
      </div>
      <div className="grid split" style={{ marginTop: 15 }}>
        <div className="card">
          <h2>Operational work queue</h2>
          <PRow title="Grace Williams · missed visit" desc="Arrange replacement and inform authorized contact" marker="red" action={<PBtn label="Open" cls="small" onClick={() => act('open', 'visit:VIS-204')} />} />
          <PRow title="Noah Wilson · approved plan" desc="Qualified staff and first visit not yet confirmed" action={<PBtn label="Open" cls="small" onClick={() => act('open', 'plan:CP-302')} />} />
          <PRow title="Almaz Bekele · assessment unassigned" desc="Qualified assessor needed" action={<PBtn label="Open" cls="small" onClick={() => act('open', 'visit:VIS-202')} />} />
        </div>
        <div className="card">
          <h2>Service readiness</h2>
          <PSteps items={[['Private proposal approved', 'Separate clinical, price and customer approvals.', true], ['Staff confirmed', 'Qualified professional and availability.', false], ['Billing arrangement & consent', 'Finance and consent status are recorded separately.', false], ['First visit confirmed', 'Only then is care ready for activation.', false]]} />
          <PBtn label="Service Oversight" cls="primary" onClick={() => act('nav', 'followthrough')} />
        </div>
      </div>
      <div style={{ marginTop: 20 }}><ServiceTiles onOpen={(id) => act('nav', id)} /></div>
    </>
  );
}

function FinanceToday() {
  const { db, act, pn } = useStaff();
  return (
    <>
      <Head title="Billing that is easy to follow" desc="Know what was agreed, invoiced, reported and actually verified." action={<PBtn label="Open invoices" cls="primary" onClick={() => act('nav', 'invoices')} />} />
      <div className="grid g4">
        <PMetric title="Invoices issued" value={db.invoices.filter((item) => item.status === 'Issued').length} desc="Need customer follow-up" />
        <PMetric title="Reported transfers" value={db.payments.filter((item) => item.status === 'Reported').length} desc="Not proof of payment" />
        <PMetric title="Unmatched bank lines" value={(db.bankLines || []).filter((item) => item.status !== 'Matched').length} desc="Need reconciliation" />
        <PMetric title="Refunds to review" value={db.refunds.filter((item) => !/Closed|Rejected|Paid/.test(item.status)).length} desc="Approval still required" />
      </div>
      <div className="grid split" style={{ marginTop: 15 }}>
        <div className="card">
          <h2>Financial work queue</h2>
          {db.invoices.filter((item) => item.status !== 'Paid').map((item) => <PRow key={item.id} title={`${pn(item.patientId)} · ${money(item.amount)}`} desc={`${item.id} · ${item.status} · ${serviceName(item.service)}`} action={<PBtn label="Open" cls="small" onClick={() => act('open', `invoice:${item.id}`)} />} />)}
          <PRow title="Reported bank transfer · Ethan Brown" desc="Review evidence before marking as paid" action={<PBtn label="Open" cls="small" onClick={() => act('open', 'payment:PAY-201')} />} />
          <PRow title="Unmatched statement line · SIM-BANK-4410" desc="Reconcile against an issued invoice" action={<PBtn label="Open" cls="small" onClick={() => act('nav', 'reconciliation')} />} />
        </div>
        <div className="card">
          <h2>Keep these separate</h2>
          <PSteps items={[['Customer approved care plan', 'Agreement exists.', true], ['Invoice issued', 'Customer owes the specified amount.', false], ['Payment verified', 'Evidence matched to the received amount.', false], ['Service ready', 'Operations, not Finance, activates care.', false]]} />
        </div>
      </div>
      <div style={{ marginTop: 20 }}><ServiceTiles onOpen={(id) => act('nav', id)} /></div>
    </>
  );
}

function BookingsToday() {
  const { db, act, pn } = useStaff();
  return (
    <>
      <Head title="Support & Bookings" desc="Help customers, confirm real availability and keep appointment requests moving." action={<PBtn label="Open appointments" cls="primary" onClick={() => act('nav', 'appointments')} />} />
      <div className="grid g4">
        <PMetric title="Digital requests" value={db.requests.filter((item) => item.service === 'digital').length} desc="One-time consultations" />
        <PMetric title="Awaiting doctor confirmation" value={db.visits.filter((item) => item.service === 'digital' && String(item.status).includes('Doctor')).length} desc="Do not promise a slot yet" />
        <PMetric title="Open customer messages" value={db.messages.filter((item) => item.status === 'Open').length} desc="Route to the correct team" />
        <PMetric title="Booked and confirmed" value={db.visits.filter((item) => item.service === 'digital' && item.status === 'Confirmed').length} desc="Confirmed booking state" />
      </div>
      <div className="grid split" style={{ marginTop: 15 }}>
        <div className="card">
          <h2>Bookings needing action</h2>
          {db.visits.filter((item) => item.service === 'digital').map((item) => <PRow key={item.id} title={`${pn(item.patientId)} · ${item.type}`} desc={`${item.date} · ${item.status}`} action={<PBtn label="Open" cls="small" onClick={() => act('open', `visit:${item.id}`)} />} />)}
        </div>
        <div className="card">
          <h2>Consultation process</h2>
          <PSteps items={[['Request', 'Customer chooses video consultation.', true], ['Doctor & time', 'Confirm availability with doctor.', false], ['Payment', 'Finance verifies one-time payment.', false], ['Booking confirmed', 'Customer sees the final appointment.', false], ['Clinical consultation', 'Doctor documents and signs a summary.', false]]} />
        </div>
      </div>
    </>
  );
}

function AdminToday() {
  const { db, act } = useStaff();
  return (
    <>
      <Head title="Technical administration" desc="Manage staff accounts and technical access. Clinical and financial records remain restricted." action={<PBtn label="Staff accounts" cls="primary" onClick={() => act('nav', 'accounts')} />} />
      <div className="grid g4">
        <PMetric title="Staff accounts" value={db.accounts.length} desc="Approved access records" />
        <PMetric title="Pending credential checks" value={1} desc="Needs authorized verification" />
        <PMetric title="Audit events" value={db.audit.length} desc="Recorded activity" />
        <PMetric title="External integrations" value="0" desc="Bank, video and medical systems not connected" />
      </div>
      <div className="grid split" style={{ marginTop: 15 }}>
        <div className="card">
          <h2>Access to review</h2>
          <PRow title="Emma Clark · nurse account" desc="Credentials pending, no clinical assignment allowed" action={<PBtn label="Open" cls="small" onClick={() => act('nav', 'accounts')} />} />
          <PRow title="Authentication and MFA" desc="Enforced by the staff sign-in service" action={<PBtn label="Open" cls="small" onClick={() => act('nav', 'permissions')} />} />
          <PRow title="Bank and video integrations" desc="Not connected" action={<PBtn label="Open" cls="small" onClick={() => act('nav', 'integrations')} />} />
        </div>
        <div className="card">
          <h2>Security boundaries</h2>
          <p className="smalltxt">Server permissions and access logs apply to every workspace. Administrators do not automatically see full medical notes or financial evidence.</p>
        </div>
      </div>
    </>
  );
}

function LeadershipToday() {
  const { db, act } = useStaff();
  const invoiced = db.invoices.reduce((sum, item) => sum + item.amount, 0);
  const paid = db.invoices.filter((item) => item.status === 'Paid').reduce((sum, item) => sum + item.amount, 0);
  return (
    <>
      <Head title="AbrenCare leadership overview" desc="A high-level view of three services, delivery, quality and finances, without unnecessary patient details." />
      <div className="grid g4">
        <PMetric title="Care requests" value={db.requests.length} desc="Across three services" />
        <PMetric title="Active plans" value={db.plans.filter((item) => item.status === 'Active').length} desc="Monthly Family and Executive care" />
        <PMetric title="Completed visits" value={db.visits.filter((item) => item.status === 'Completed').length} desc="Documented" />
        <PMetric title="Open quality issues" value={db.incidents.filter((item) => item.status !== 'Resolved').length} desc="Requires follow-up" />
      </div>
      <div style={{ marginTop: 15 }}><ServiceTiles onOpen={(id) => act('nav', id)} /></div>
      <div className="grid g2" style={{ marginTop: 15 }}>
        <div className="card">
          <h2>Revenue status</h2>
          <PKV label="Invoiced">{money(invoiced)}</PKV>
          <PKV label="Verified paid">{money(paid)}</PKV>
        </div>
        <div className="card">
          <h2>Operational quality</h2>
          <PKV label="Open incidents">{db.incidents.filter((item) => item.status !== 'Resolved').length}</PKV>
          <PKV label="Missed visits">{db.visits.filter((item) => item.status === 'Missed').length}</PKV>
          <PKV label="Unassigned visits">{db.visits.filter((item) => item.status === 'Needs assignment').length}</PKV>
        </div>
      </div>
    </>
  );
}

export function ServicePage({ service }) {
  const { portal, db, act, pn } = useStaff();
  const requests = db.requests.filter((item) => item.service === service);
  const visits = db.visits.filter((item) => item.service === service);
  const plans = db.plans.filter((item) => item.service === service);
  const invoices = db.invoices.filter((item) => item.service === service);
  const hint = service === 'family' ? 'Care requested by relatives, private monthly agreement, qualified home visits and approved updates.' : service === 'executive' ? 'Private health assessments, tailored services, office or home visits and discreet clinical follow-up.' : 'One-time video consultation, doctor availability, verified payment and signed clinical summary.';
  return (
    <>
      <Head title={serviceName(service)} desc={hint} />
      <div className={`servicehero ${service}`}>
        <div>
          <small>ONE PLATFORM · {serviceName(service).toUpperCase()}</small>
          <h1>{service === 'digital' ? 'One-time online care' : service === 'executive' ? 'Private executive care' : 'Peace of mind for families'}</h1>
          <p>{hint}</p>
        </div>
        <PService service={service} />
      </div>
      <div className="grid g3" style={{ marginBottom: 15 }}>
        <PMetric title="Requests" value={requests.length} desc="Current requests" />
        <PMetric title="Visits / appointments" value={visits.length} desc="Across all statuses" />
        <PMetric title={service === 'digital' ? 'One-time invoices' : 'Private agreements'} value={service === 'digital' ? invoices.length : plans.length} desc="Individually agreed terms" />
      </div>
      {portal === 'finance' ? (
        <div className="card">
          <h2>Private agreements & invoices</h2>
          <PTable headers={['Patient / payer', 'Agreement or billing', 'Status', 'Action']} rows={[
            ...plans.map((plan) => (
              <tr key={plan.id}><td><b>{pn(plan.patientId)}</b><small>{customerById(db, plan.customerId)?.name}</small></td><td>{money(plan.price)} / month</td><td>{plan.status}</td><td><PBtn label="Open agreement" cls="small" onClick={() => act('open', `plan:${plan.id}`)} /></td></tr>
            )),
            ...invoices.map((invoice) => (
              <tr key={invoice.id}><td>{pn(invoice.patientId)}</td><td>{money(invoice.amount)} · {invoice.id}</td><td>{invoice.status}</td><td><PBtn label="Open invoice" cls="small" onClick={() => act('open', `invoice:${invoice.id}`)} /></td></tr>
            )),
          ]} />
        </div>
      ) : (
        <div className="card">
          <h2>{portal === 'bookings' ? 'Booking queue' : portal === 'operations' ? 'Service delivery & setup' : 'Requests and coordination'}</h2>
          {portal === 'operations' || portal === 'bookings' ? (
            <PTable headers={['Patient', 'Work', 'When', 'Status', 'Open']} rows={visits.map((visit) => (
              <tr key={visit.id}><td><b>{pn(visit.patientId)}</b><PService service={visit.service} /></td><td>{visit.type}</td><td>{visit.date}</td><td>{visit.status}</td><td><PBtn label="Open" cls="small" onClick={() => act('open', `visit:${visit.id}`)} /></td></tr>
            ))} />
          ) : (
            <PTable headers={['Request', 'Patient / requester', 'Coordinator', 'Status', 'Action']} rows={requests.map((request) => (
              <tr key={request.id}><td><b>{request.id}</b></td><td><b>{pn(request.patientId)}</b><small>By {customerById(db, request.customerId)?.name}</small></td><td>{request.owner}</td><td>{request.status}</td><td><PBtn label="View request" cls="small" onClick={() => act('open', `request:${request.id}`)} /></td></tr>
            ))} />
          )}
        </div>
      )}
    </>
  );
}

export function RequestsPage() {
  const { db, ui, act, pn, filteredService } = useStaff();
  const rows = filteredService(db.requests).filter((item) => matches(ui.search, pn(item.patientId), item.id, item.status, item.owner));
  return (
    <>
      <Head title="Care requests" desc="Every customer inquiry has an owner, status and next step." />
      <div className="grid g4">
        <PMetric title="New" value={db.requests.filter((item) => item.status === 'New').length} desc="Uncontacted inquiries" />
        <PMetric title="Needs assessment" value={db.requests.filter((item) => /assessment/i.test(item.status) || item.assessment === 'Scheduled').length} desc="Gather care needs" />
        <PMetric title="Proposal sent" value={db.requests.filter((item) => item.status === 'Proposal sent').length} desc="Waiting for customer" />
        <PMetric title="Digital / payment" value={db.requests.filter((item) => item.service === 'digital').length} desc="Consultation requests" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <div className="row spread"><PFilters value={ui.filter} onChange={(value) => act('filter', value)} /><PSearch value={ui.search} onChange={(value) => act('search', value)} placeholder="Search requests, customer, patient..." /></div>
        <PTable headers={['Request', 'Patient / requester', 'Service', 'Coordinator', 'Status', 'Action']} rows={rows.map((item) => (
          <tr key={item.id}><td><b>{item.id}</b></td><td><b>{pn(item.patientId)}</b><small>By {customerById(db, item.customerId)?.name}</small></td><td><PService service={item.service} /></td><td>{item.owner}</td><td>{item.status}</td><td><PBtn label="View request" cls="small" onClick={() => act('open', `request:${item.id}`)} /></td></tr>
        ))} />
      </div>
      <div style={{ marginTop: 14 }}><PNotice>A customer request does not create a diagnosis or activate care. The coordinator records the next step.</PNotice></div>
    </>
  );
}

export function PatientsPage() {
  const { db, ui, act, portal } = useStaff();
  let list = db.patients.filter((item) => item.status !== 'Archived');
  if (portal === 'nurse') list = list.filter((item) => item.nurseId === 'sarah');
  if (ui.filter !== 'all') list = list.filter((item) => (item.service || []).includes(ui.filter));
  list = list.filter((item) => matches(ui.search, item.name, item.id, item.location));
  return (
    <>
      <Head title={portal === 'nurse' ? 'My assigned patients' : 'Patients & family relationships'} desc="One patient identity, linked services, separate relatives and payers." />
      <div className="grid g3">
        <PMetric title="Patient profiles" value={list.length} desc="Across AbrenCare services" />
        <PMetric title="Multiple services" value={db.patients.filter((item) => (item.service || []).length > 1).length} desc="One record, multiple care types" />
        <PMetric title="Access relationships" value={db.patients.reduce((sum, item) => sum + (item.family || []).length, 0)} desc="Authorized family connections" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <div className="row spread"><PFilters value={ui.filter} onChange={(value) => act('filter', value)} /><PSearch value={ui.search} onChange={(value) => act('search', value)} placeholder="Search patient, ID, city..." /></div>
        <PTable headers={['Patient', 'Services', 'Location', 'Status', 'Action']} rows={list.map((item) => (
          <tr key={item.id}><td><b>{item.name}</b><small>{item.id}</small></td><td>{(item.service || []).map((service) => <PService key={service} service={service} />)}</td><td>{item.location}</td><td>{item.status || 'Active'}</td><td><PBtn label="Open profile" cls="small" onClick={() => act('open', `patient:${item.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function VisitsPage() {
  const { db, ui, act, pn, filteredService, portal } = useStaff();
  const items = filteredService(db.visits).filter((item) => matches(ui.search, pn(item.patientId), item.type, item.status, item.id));
  const title = ui.page === 'appointments' ? 'Appointments & bookings' : ui.page === 'assignments' ? 'My care assignments' : 'Schedule & visits';
  return (
    <>
      <Head title={title} desc="Home visits and video consultations in a single, filterable work queue." />
      <div className="grid g3">
        <PMetric title="Scheduled / assigned" value={db.visits.filter((item) => ['Assigned', 'Needs assignment', 'Confirmed'].includes(item.status)).length} desc="Home and office care" />
        <PMetric title="Unassigned visits" value={db.visits.filter((item) => item.status === 'Needs assignment').length} desc="Staff coordination needed" />
        <PMetric title="Video consultations" value={db.visits.filter((item) => item.service === 'digital').length} desc="Availability and payment required" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <div className="row spread"><PFilters value={ui.filter} onChange={(value) => act('filter', value)} /><PSearch value={ui.search} onChange={(value) => act('search', value)} placeholder="Search patient, service, visit..." /></div>
        <PTable headers={['Patient & service', 'Visit type', 'Time · location', 'Assigned to', 'Status', 'Action']} rows={items.map((item) => (
          <tr key={item.id}><td><b>{pn(item.patientId)}</b><PService service={item.service} /></td><td>{item.type}</td><td>{item.date}<small>{personById(db, item.patientId)?.location}</small></td><td>{staffName(item.staff)}</td><td>{item.status}</td><td><PBtn label={portal === 'bookings' ? 'Open booking' : 'Manage'} cls="small" onClick={() => act('open', `visit:${item.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function PlansPage() {
  const { db, ui, act, pn, filteredService } = useStaff();
  const rows = filteredService(db.plans).filter((item) => matches(ui.search, pn(item.patientId), item.id, item.status));
  const title = ui.page === 'agreements' ? 'Private terms & approvals' : ui.page === 'readiness' ? 'Care setup and readiness' : 'Private care plans & proposals';
  return (
    <>
      <Head title={title} desc="Customized Family and Executive care, with prices shared only in individual proposals." action={<PBtn label="Open customer preview" cls="primary" onClick={() => act('open', 'customer:app')} />} />
      <div className="grid g3">
        <PMetric title="Draft proposals" value={db.plans.filter((item) => item.status === 'Draft').length} desc="Not shared with customer" />
        <PMetric title="Sent to customer" value={db.plans.filter((item) => item.status === 'Proposal sent').length} desc="Awaiting explicit approval" />
        <PMetric title="Approved" value={db.plans.filter((item) => item.customer).length} desc="Payment and readiness tracked separately" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <h2>Patient-specific private proposals</h2>
        <div className="row spread"><PFilters value={ui.filter} onChange={(value) => act('filter', value)} /><PSearch value={ui.search} onChange={(value) => act('search', value)} placeholder="Search patient or care plan" /></div>
        <PTable headers={['Patient', 'Service', 'Custom price', 'Payer', 'Approval', 'Readiness', 'Action']} rows={rows.map((item) => (
          <tr key={item.id}><td><b>{pn(item.patientId)}</b><small>{item.id}</small></td><td><PService service={item.service} /></td><td>{money(item.price)}<small>monthly</small></td><td>{customerById(db, item.customerId)?.name}</td><td>{item.customer ? 'Approved' : item.status}</td><td>{item.operationallyReady ? 'Ready' : 'Not ready'}</td><td><PBtn label="Open proposal" cls="small" onClick={() => act('open', `plan:${item.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function TasksPage() {
  const { db, ui, act, pn, portal } = useStaff();
  const rows = db.tasks.filter((item) => (portal === 'coordinator' ? item.role === 'coordinator' : portal === 'bookings' ? item.role === 'bookings' || item.link === 'VIS-206' : true)).filter((item) => matches(ui.search, item.title, item.owner, pn(item.patientId), item.status));
  return (
    <>
      <Head title="Tasks & follow-ups" desc="Every task has a named owner, a due date, a linked record and a written outcome." />
      <div className="card">
        <div className="row spread"><PSearch value={ui.search} onChange={(value) => act('search', value)} placeholder="Search task, owner or patient" /><span className="pill warn">{rows.filter((item) => item.status === 'Open').length} open tasks</span></div>
        <PTable headers={['Task', 'Patient / linked record', 'Responsible', 'Due', 'Status', 'Action']} rows={rows.map((item) => (
          <tr key={item.id}><td><b>{item.title}</b><small>{item.id}</small></td><td>{pn(item.patientId)}<small>{item.link}</small></td><td>{item.owner}</td><td>{item.due}</td><td>{item.status}</td><td><PBtn label="Open task" cls="small" onClick={() => act('open', `task:${item.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function IncidentsPage() {
  const { db, ui, act, pn, portal } = useStaff();
  const rows = db.incidents.filter((item) => matches(ui.search, pn(item.patientId), item.description, item.status, item.owner));
  const title = portal === 'operations' ? 'Quality & Safety' : portal === 'leadership' ? 'Quality overview' : 'Urgent issues & incidents';
  return (
    <>
      <Head title={title} desc="Operational problems and clinical concerns have different owners and closure rules." />
      <PNotice tone="warn"><b>Medical emergency?</b> Follow the immediate local emergency procedure first. A dashboard record is not an emergency response.</PNotice>
      <div className="grid g3" style={{ margin: '15px 0' }}>
        <PMetric title="Unresolved" value={rows.filter((item) => item.status !== 'Resolved').length} desc="Owner and next action required" />
        <PMetric title="Clinical review needed" value={rows.filter((item) => item.kind === 'Clinical concern' && !item.clinicalReviewed).length} desc="Authorized clinician must review" />
        <PMetric title="Resolved" value={rows.filter((item) => item.status === 'Resolved').length} desc="Outcome recorded" />
      </div>
      <div className="card">
        <PSearch value={ui.search} onChange={(value) => act('search', value)} placeholder="Search patient or issue" />
        <PTable headers={['Incident', 'Patient', 'Type / severity', 'Owner', 'Status', 'Action']} rows={rows.map((item) => (
          <tr key={item.id}><td><b>{item.id}</b><small>{item.description}</small></td><td>{pn(item.patientId)}</td><td>{item.kind}<small>{item.severity}</small></td><td>{item.owner}</td><td>{item.status}</td><td><PBtn label="Open incident" cls="small" onClick={() => act('open', `incident:${item.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function StaffPage() {
  const { db, act, portal } = useStaff();
  const staff = [
    { id: 'sarah', name: 'Sarah Anderson', role: 'Nurse', verified: true, available: true, area: 'Bole / Kazanchis', capacity: 4 },
    { id: 'selamN', name: 'Selam Tesfaye', role: 'Nurse', verified: true, available: true, area: 'CMC / Bole', capacity: 4 },
    { id: 'emma', name: 'Emma Clark', role: 'Nurse', verified: false, available: false, area: 'Bole', capacity: 3 },
    { id: 'okafor', name: 'Dr. Samuel Okafor', role: 'Doctor', verified: true, available: true, area: 'Addis / Video', capacity: 8 },
    { id: 'amina', name: 'Dr. Amina Yusuf', role: 'Doctor', verified: true, available: true, area: 'Video / Addis', capacity: 8 },
  ];
  return (
    <>
      <Head title={portal === 'operations' ? 'Team & Coverage' : 'Team & assignments'} desc="Verified credentials, availability, areas, assigned patients and current visits determine who can receive care." />
      <div className="grid g4">
        <PMetric title="Professionals" value={staff.length} desc="Doctor and nurse profiles" />
        <PMetric title="Verified" value={staff.filter((item) => item.verified).length} desc="Credentials checked" />
        <PMetric title="Available" value={staff.filter((item) => item.available).length} desc="Currently available" />
        <PMetric title="Pending verification" value={staff.filter((item) => !item.verified).length} desc="Cannot receive assignments" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <h2>Care workforce</h2>
        <PTable headers={['Name', 'Profession', 'Credentials', 'Area / availability', 'Workload']} rows={staff.map((item) => (
          <tr key={item.id}><td><b>{item.name}</b></td><td>{item.role}</td><td>{item.verified ? 'Verified' : 'Pending verification'}</td><td>{item.area}<small>{item.available ? 'On duty' : 'Off duty'}</small></td><td>{db.visits.filter((visit) => visit.staff === item.id && visit.status !== 'Completed').length} / {item.capacity} assigned</td></tr>
        ))} />
      </div>
      <div style={{ marginTop: 14 }}><PNotice>Do not assign unverified professionals, even if a slot appears free.</PNotice></div>
    </>
  );
}

export function MessagesPage() {
  const { db, ui, act, pn, portal } = useStaff();
  const folder = ui.mailFolder || 'inbox';
  const list = db.messages.filter((item) => {
    if (folder === 'starred') return item.starred;
    if (folder === 'sent') return item.folder === 'sent';
    if (folder === 'drafts') return item.folder === 'drafts';
    return item.folder !== 'sent' && item.folder !== 'drafts';
  }).filter((item) => matches(ui.search, item.subject, item.from, item.category, item.body));
  const current = db.messages.find((item) => item.id === ui.mailId) || list[0];
  const title = portal === 'finance' ? 'Billing Support' : portal === 'bookings' ? 'Customer Support' : portal === 'operations' ? 'Customer Experience' : 'Messages';
  return (
    <>
      <Head title={title} desc="Inbox, starred mail, sent items and a reading pane, linked to the patient record." />
      <div className="gmail">
        <aside className="gmailSide">
          {[['inbox', 'Inbox'], ['starred', 'Starred'], ['sent', 'Sent'], ['drafts', 'Drafts']].map(([id, label]) => (
            <button key={id} className={`gmailFolder ${folder === id ? 'on' : ''}`} onClick={() => act('mailFolder', id)}><span>{label}</span></button>
          ))}
          <div style={{ margin: '14px 8px 0' }}><PNotice>Clinical detail stays with authorized clinical roles. Finance sees billing conversations only.</PNotice></div>
        </aside>
        <section className="gmailList">
          <div className="gmailSearch"><PSearch value={ui.search} onChange={(value) => act('search', value)} placeholder="Search mail" /></div>
          {list.map((item) => (
            <div key={item.id} className={`gmailRow ${item.unread ? 'unread' : 'read'} ${current && current.id === item.id ? 'on' : ''}`} onClick={() => act('mailOpen', item.id)}>
              <button className="btn ghost small" onClick={(event) => { event.stopPropagation(); act('mailStar', item.id); }}>{item.starred ? '★' : '☆'}</button>
              <b>{item.from}</b>
              <div><div className="subj">{item.subject}</div><small>{(item.body || '').slice(0, 72)}</small></div>
              <small>{item.when || ''}</small>
            </div>
          ))}
        </section>
        <section className="gmailRead">
          {current ? (
            <>
              <div className="mailMeta"><div><div className="eyebrow">{current.category}</div><h2>{current.subject}</h2><p>{current.from} · {pn(current.patientId)}</p></div><span className="pill">{current.status}</span></div>
              <div className="mailBody">{current.body}</div>
              <div className="row" style={{ marginTop: 16 }}>
                <PBtn label="Open patient" onClick={() => act('open', `patient:${current.patientId}`)} />
                {current.status === 'Open' ? <PBtn label="Mark resolved" cls="primary" onClick={() => act('mailResolve', current.id)} /> : null}
              </div>
            </>
          ) : <p className="smalltxt">Select a conversation.</p>}
        </section>
      </div>
    </>
  );
}

export function InsightsPage() {
  const { db, portal } = useStaff();
  const counts = ['family', 'executive', 'digital'].map((service) => db.requests.filter((item) => item.service === service).length);
  const max = Math.max(...counts, 1);
  return (
    <>
      <Head title={portal === 'finance' ? 'Financial Reports' : 'Service insights'} desc="Measures for leadership and operational follow-up." />
      <div className="grid g4">
        <PMetric title="Care requests" value={db.requests.length} desc="New and ongoing" />
        <PMetric title="Completed visits" value={db.visits.filter((item) => item.status === 'Completed').length} desc="Professionally documented" />
        <PMetric title="Unresolved tasks" value={db.tasks.filter((item) => item.status === 'Open').length} desc="Follow-up ownership" />
        <PMetric title="Active monthly care" value={db.plans.filter((item) => item.status === 'Active').length} desc="Excludes Digital Consultation" />
      </div>
      <div className="grid g2" style={{ marginTop: 15 }}>
        <div className="card">
          <h2>Demand across services</h2>
          <div className="chartBars">{counts.map((count, index) => <div key={index} style={{ height: `${Math.max(14, (count / max) * 100)}%`, background: ['#93b7a0', '#d3b275', '#8ab4cd'][index] }} />)}</div>
          <div className="chartLabels"><span>Family</span><span>Executive</span><span>Consultation</span></div>
        </div>
        <div className="card">
          <h2>Measures worth tracking</h2>
          <PKV label="Open clinical reviews">{db.reports.filter((item) => item.doctorReview === 'Needs review').length}</PKV>
          <PKV label="Missed visits">{db.visits.filter((item) => item.status === 'Missed').length}</PKV>
          <PKV label="Pending staff assignments">{db.visits.filter((item) => item.status === 'Needs assignment').length}</PKV>
          <PKV label="Unpaid invoices">{db.invoices.filter((item) => item.status === 'Issued').length}</PKV>
        </div>
      </div>
    </>
  );
}

export function HelpPage() {
  return (
    <>
      <Head title="How this platform works" desc="Connected workspaces on the same customer, patient and service records." />
      <div className="grid g2">
        <div className="card">
          <h2>Start with the customer</h2>
          <PSteps items={[['Request', 'Customer chooses Family, Executive or Consultation.', true], ['Assessment or booking', 'Care Coordinator or Booking team takes responsibility.', true], ['Private proposal or one-time price', 'Family and Executive are individually priced.', true], ['Customer agreement & payment handling', 'Customer approval and paid status are different.', true], ['Care readiness & delivery', 'Staff, consent, first visit and clinical care are verified.', true], ['Documentation & updates', 'Clinical notes and authorized family summaries.', true]]} />
        </div>
        <div className="card">
          <h2>Who does what?</h2>
          <PKV label="Care Coordinator">Requests & care setup</PKV>
          <PKV label="Doctor">Medical decisions</PKV>
          <PKV label="Nurse">Visits & reports</PKV>
          <PKV label="Operations Manager">Service delivery</PKV>
          <PKV label="Finance Officer">Invoices & reconciliation</PKV>
          <PKV label="Support & Bookings">Booking & support</PKV>
          <PKV label="System Administrator">Technical access</PKV>
          <PKV label="Leadership">Aggregate oversight</PKV>
        </div>
      </div>
    </>
  );
}
