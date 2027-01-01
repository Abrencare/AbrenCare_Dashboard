import { usePlatform } from '../../hooks/usePlatform.js';
import { PBtn, PMetric, PNotice, PortalHead, PService, PTable, PKV, money } from '../../components/portals/PortalKit.jsx';
import { customerById, patientName } from '../../platform/helpers.js';
import { portalById } from '../../platform/portals.js';

function useStaff() {
  const ctx = usePlatform();
  return { ...ctx, profile: portalById(ctx.portal), pn: (id) => patientName(ctx.db, id) };
}

function Head({ title, desc, action }) {
  const { profile } = useStaff();
  return <PortalHead eyebrow={`ABRENCARE · ${profile.name.toUpperCase()}`} title={title} desc={desc} action={action} />;
}

export function InvoicesPage() {
  const { db, ui, act, pn } = useStaff();
  const rows = db.invoices.filter((item) => ui.invoiceFilter === 'all' || item.status === ui.invoiceFilter || (ui.invoiceFilter === 'Overdue' && item.status === 'Issued'));
  return (
    <>
      <Head title="Invoices" desc="Each invoice shows payer, patient, service, period, due date and payment status." />
      <div className="grid g4">
        <PMetric title="Issued" value={db.invoices.filter((item) => item.status === 'Issued').length} desc="Awaiting verified payment" />
        <PMetric title="Paid" value={db.invoices.filter((item) => item.status === 'Paid').length} desc="Verified receipts" />
        <PMetric title="Monthly care" value={db.invoices.filter((item) => item.type === 'Monthly').length} desc="Family / Executive" />
        <PMetric title="One-time" value={db.invoices.filter((item) => item.type === 'One-time').length} desc="Digital Consultation" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <div className="tabs">{[['all', 'All invoices'], ['Issued', 'Issued'], ['Paid', 'Paid'], ['Overdue', 'Issued / due']].map(([key, label]) => <button key={key} className={`tab ${ui.invoiceFilter === key ? 'on' : ''}`} onClick={() => act('invoiceFilter', key)}>{label}</button>)}</div>
        <PTable headers={['Invoice', 'Payer / patient', 'Service / period', 'Amount', 'Due', 'Payment status', 'Open']} rows={rows.map((item) => (
          <tr key={item.id}><td><b>{item.id}</b><small>{item.type}</small></td><td><b>{customerById(db, item.customerId)?.name}</b><small>{pn(item.patientId)}</small></td><td><PService service={item.service} /><small>{item.period}</small></td><td>{money(item.amount)}</td><td>{item.due}</td><td>{item.status}</td><td><PBtn label="View invoice" cls="small" onClick={() => act('open', `invoice:${item.id}`)} /></td></tr>
        ))} />
      </div>
      <div style={{ marginTop: 14 }}><PNotice>Creating an invoice does not mean payment was received or care activated.</PNotice></div>
    </>
  );
}

export function PaymentsPage() {
  const { db, act } = useStaff();
  return (
    <>
      <Head title="Payments" desc="A reported transfer is not proof of payment. Verification and invoice matching happen in Reconciliation." action={<PBtn label="Open reconciliation" cls="primary" onClick={() => act('nav', 'reconciliation')} />} />
      <div className="card">
        <PTable headers={['Payment', 'Invoice', 'Reported method', 'Amount', 'Verification', 'Open']} rows={db.payments.map((item) => (
          <tr key={item.id}><td><b>{item.id}</b></td><td>{item.invoiceId}</td><td>{item.method}</td><td>{money(item.amount)}</td><td>{item.status}</td><td><PBtn label="Review payment" cls="small" onClick={() => act('open', `payment:${item.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function ReconciliationPage() {
  const { db, act } = useStaff();
  const rows = db.invoices.map((invoice) => {
    const payment = db.payments.find((item) => item.invoiceId === invoice.id);
    const discrepancy = (db.discrepancies || []).find((item) => item.invoiceId === invoice.id && item.status !== 'Resolved');
    const state = discrepancy ? 'Discrepancy open' : !payment ? 'No payment received' : !String(payment.status).startsWith('Verified') ? 'Received, not verified' : payment.reconciled ? 'Matched to invoice' : 'Verified, not matched';
    return { invoice, payment, state };
  });
  return (
    <>
      <Head title="Reconciliation" desc="Match received payments against invoices, verify amounts and manage discrepancies." action={<PBtn label="Open payments" cls="primary" onClick={() => act('nav', 'payments')} />} />
      <div className="grid g4">
        <PMetric title="Matched" value={rows.filter((row) => /Matched/.test(row.state)).length} desc="Invoice and received payment agree" />
        <PMetric title="Need verification" value={rows.filter((row) => /not verified/.test(row.state)).length} desc="Reported, not yet checked" />
        <PMetric title="Open discrepancies" value={(db.discrepancies || []).filter((item) => item.status !== 'Resolved').length} desc="Need a recorded resolution" />
        <PMetric title="Unmatched receipts" value={(db.bankLines || []).filter((item) => item.status !== 'Matched').length} desc="Manual statement lines" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <h2>Invoice matching worksheet</h2>
        <PTable headers={['Invoice', 'Invoice amount', 'Received payment', 'Received amount', 'Status', 'Action']} rows={rows.map((row) => (
          <tr key={row.invoice.id}><td>{row.invoice.id}</td><td>{money(row.invoice.amount)}</td><td>{row.payment ? `${row.payment.id} · ${row.payment.status}` : 'None'}</td><td>{row.payment ? money(row.payment.amount) : '—'}</td><td>{row.state}</td><td>{row.payment && !String(row.payment.status).startsWith('Verified') ? <PBtn label="Verify payment" cls="small primary" onClick={() => act('verifyPayment', row.payment.id)} /> : row.payment && !row.payment.reconciled ? <PBtn label="Match to invoice" cls="small primary" onClick={() => act('matchPayment', row.payment.id)} /> : <PBtn label="Open invoice" cls="small" onClick={() => act('open', `invoice:${row.invoice.id}`)} />}</td></tr>
        ))} />
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h2>Manual received-payment lines</h2>
        <PTable headers={['Line', 'Date', 'Reference', 'Amount', 'Matched invoice', 'Status', 'Action']} rows={(db.bankLines || []).map((item) => (
          <tr key={item.id}><td>{item.id}</td><td>{item.date}</td><td>{item.reference}</td><td>{money(item.amount)}</td><td>{item.matchedInvoice || 'Unmatched'}</td><td>{item.status}</td><td>{item.status !== 'Matched' ? <PBtn label="Match line" cls="small" onClick={() => act('matchBank', item.id)} /> : <PBtn label="Open invoice" cls="small" onClick={() => act('open', `invoice:${item.matchedInvoice}`)} />}</td></tr>
        ))} />
      </div>
    </>
  );
}

export function BillingPage() {
  const { db, act, pn } = useStaff();
  return (
    <>
      <Head title="Billing Arrangements" desc="Record how a customer agreed to be billed. This is separate from collecting money." />
      <div className="card">
        <PTable headers={['Patient / payer', 'Service', 'Monthly fee', 'Billing method', 'Approved', 'Open']} rows={db.plans.map((item) => (
          <tr key={item.id}><td><b>{pn(item.patientId)}</b><small>{customerById(db, item.customerId)?.name}</small></td><td><PService service={item.service} /></td><td>{money(item.price)}</td><td>{item.billing}</td><td>{item.customer ? 'Yes' : 'No'}</td><td><PBtn label="Open agreement" cls="small" onClick={() => act('open', `plan:${item.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function RefundsPage() {
  const { db, act } = useStaff();
  return (
    <>
      <Head title="Refunds & Adjustments" desc="A refund has a type, amount, linked invoice, approval decision and processing status." />
      <div className="grid g4">
        <PMetric title="Pending approval" value={db.refunds.filter((item) => /review|Pending/i.test(`${item.status} ${item.approval}`)).length} desc="Finance must approve or reject" />
        <PMetric title="Approved, not paid" value={db.refunds.filter((item) => /Approved/.test(item.status)).length} desc="Waiting for processing" />
        <PMetric title="Adjustments" value={db.refunds.filter((item) => /Adjust/.test(item.type || '')).length} desc="Invoice corrections" />
        <PMetric title="Closed" value={db.refunds.filter((item) => /Closed|Rejected|Paid/.test(item.status)).length} desc="Decision recorded" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <PTable headers={['Refund', 'Invoice', 'Amount', 'Reason', 'Status', 'Action']} rows={db.refunds.map((item) => (
          <tr key={item.id}><td>{item.id}</td><td>{item.invoiceId}</td><td>{money(item.amount)}</td><td>{item.reason}</td><td>{item.status}</td><td><PBtn label="Review" cls="small" onClick={() => act('open', `refund:${item.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function AccountsPage() {
  const { db, act } = useStaff();
  return (
    <>
      <Head title="Staff Accounts" desc="Technical accounts and approved access, separate from clinical competence and operational staffing." action={<PBtn label="View access policy" cls="primary" onClick={() => act('nav', 'permissions')} />} />
      <div className="card">
        <PTable headers={['Account', 'Staff role', 'Account status', 'MFA', 'Action']} rows={db.accounts.map((item, index) => (
          <tr key={item.name}><td><b>{item.name}</b></td><td>{item.role}</td><td>{item.status}</td><td>{item.mfa}</td><td><PBtn label="View account" cls="small" onClick={() => act('open', `account:${index}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function PermissionsPage() {
  return (
    <>
      <Head title="Access & Permissions" desc="Staff accounts and server-enforced role and patient scopes." />
      <div className="card">
        <h2>Access boundaries</h2>
        <PTable headers={['Role', 'Can access', 'Must not access']} rows={[
          ['Care Coordinator', 'Requests, contact and operational details', 'Clinical diagnosis, private medical notes, payment verification'],
          ['Doctor', 'Assigned clinical records, notes, consultations', 'Bank evidence, refund approval'],
          ['Nurse', 'Assigned patient details, visits, treatment instructions', 'Prescribing beyond scope, financial reports'],
          ['Operations Manager', 'Coverage, missed visits, operational risks', 'Unrestricted clinical records'],
          ['Finance Officer', 'Agreements, invoices and payment references', 'Clinical notes and diagnoses'],
          ['Support & Bookings', 'Booking and minimum contacts', 'Clinical record or bank account statements'],
          ['System Administrator', 'Accounts, permissions, technical audit', 'Automatically reading medical and finance contents'],
        ].map((row) => <tr key={row[0]}><td>{row[0]}</td><td>{row[1]}</td><td>{row[2]}</td></tr>)} />
      </div>
    </>
  );
}

export function AuditPage() {
  const { db } = useStaff();
  return (
    <>
      <Head title="Activity History" desc="Events are written by the platform and cannot be erased by ordinary users." />
      <div className="card">
        <PTable headers={['When', 'Role / person', 'Action']} rows={db.audit.slice(0, 40).map((item, index) => (
          <tr key={`${item.at}-${index}`}><td>{item.at}</td><td>{item.who}</td><td>{item.what}</td></tr>
        ))} />
      </div>
    </>
  );
}

export function IntegrationsPage() {
  return (
    <>
      <Head title="Integrations & Readiness" desc="A connected platform needs secure services behind each workspace." />
      <div className="grid g2">
        <div className="card">
          <h2>Planned integrations</h2>
          <PKV label="Company bank account">Not connected</PKV>
          <PKV label="Payment provider">Not connected</PKV>
          <PKV label="Video consultation provider">Not connected</PKV>
          <PKV label="SMS / email delivery">Not connected</PKV>
          <PKV label="Clinician identity verification">Manual processes needed</PKV>
        </div>
        <div className="card">
          <h2>Essential backend work</h2>
          <PKV label="Staff authentication and MFA">Required</PKV>
          <PKV label="One database with patient and customer IDs">Required</PKV>
          <PKV label="Server-enforced permissions">Required</PKV>
          <PKV label="Healthcare information protection">Required</PKV>
        </div>
      </div>
    </>
  );
}

export function FollowthroughPage() {
  const { db, ui, act, pn } = useStaff();
  const items = [];
  db.visits.filter((visit) => visit.status === 'Completed' && !db.reports.some((report) => report.visitId === visit.id && report.status === 'Submitted')).forEach((visit) => items.push({ kind: 'Missing nursing report', patientId: visit.patientId, owner: visit.staff, detail: `${visit.id} completed without a submitted report`, action: `visit:${visit.id}` }));
  db.reports.filter((report) => report.status === 'Draft').forEach((report) => items.push({ kind: 'Missing nursing report', patientId: report.patientId, owner: report.nurse, detail: `${report.id} still in draft`, action: `report:${report.id}` }));
  db.reports.filter((report) => report.status === 'Submitted' && report.doctorReview === 'Needs review').forEach((report) => items.push({ kind: 'Pending doctor review', patientId: report.patientId, owner: 'Dr. Samuel Okafor', detail: `${report.id} · ${report.vitals}`, action: `report:${report.id}` }));
  db.notes.filter((note) => note.status === 'Draft').forEach((note) => items.push({ kind: 'Pending doctor review', patientId: note.patientId, owner: note.doctor, detail: `${note.id} note not signed`, action: `patient:${note.patientId}` }));
  db.visits.filter((visit) => visit.status === 'Missed').forEach((visit) => items.push({ kind: 'Missed visit', patientId: visit.patientId, owner: visit.staff, detail: `${visit.type} · ${visit.date}`, action: `visit:${visit.id}` }));
  db.visits.filter((visit) => visit.status === 'Needs assignment' || !visit.staff).forEach((visit) => items.push({ kind: 'Unassigned staff', patientId: visit.patientId, owner: 'Unassigned', detail: `${visit.type} · ${visit.date}`, action: `visit:${visit.id}` }));
  const rows = items.filter((item) => ui.oversightFilter === 'all' || item.kind === ui.oversightFilter);
  return (
    <>
      <Head title="Service Oversight" desc="Monitor missing nursing reports, pending doctor reviews, overdue tasks, missed visits and unassigned staff." action={<PBtn label="Open visits" cls="primary" onClick={() => act('nav', 'visits')} />} />
      <div className="grid g4">
        <PMetric title="Missing nursing reports" value={items.filter((item) => item.kind === 'Missing nursing report').length} desc="Visit documentation incomplete" />
        <PMetric title="Pending doctor reviews" value={items.filter((item) => item.kind === 'Pending doctor review').length} desc="Clinical response still open" />
        <PMetric title="Overdue tasks" value={db.tasks.filter((item) => item.status === 'Open').length} desc="Still open" />
        <PMetric title="Missed / unassigned" value={items.filter((item) => item.kind === 'Missed visit' || item.kind === 'Unassigned staff').length} desc="Delivery or coverage gap" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <div className="tabs">{['all', 'Missing nursing report', 'Pending doctor review', 'Missed visit', 'Unassigned staff'].map((kind) => <button key={kind} className={`tab ${ui.oversightFilter === kind ? 'on' : ''}`} onClick={() => act('oversightFilter', kind)}>{kind === 'all' ? 'All items' : kind}</button>)}</div>
        <PTable headers={['Issue', 'Patient', 'Owner', 'Detail', 'Action']} rows={rows.map((item, index) => (
          <tr key={`${item.kind}-${index}`}><td>{item.kind}</td><td>{pn(item.patientId)}</td><td>{item.owner}</td><td>{item.detail}</td><td><PBtn label="Open" cls="small" onClick={() => act('open', item.action)} /> <PBtn label="Remind" cls="small" onClick={() => act('remindOwner', item.detail)} /></td></tr>
        ))} />
      </div>
    </>
  );
}
