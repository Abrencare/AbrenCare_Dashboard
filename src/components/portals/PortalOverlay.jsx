import { useState } from 'react';
import { usePlatform } from '../../hooks/usePlatform.js';
import { customerById, money, patientName, personById, serviceName, staffName } from '../../platform/helpers.js';
import { PBtn, PKV, PService } from './PortalKit.jsx';

export default function PortalOverlay() {
  const { db, overlay, act, portal } = usePlatform();
  const [tab, setTab] = useState(overlay.tab || 'overview');
  if (!overlay) return null;
  const close = () => act('close');
  const title = overlayTitle(overlay);
  return (
    <div className="sidepanel" onClick={close}>
      <aside className="drawer" onClick={(event) => event.stopPropagation()}>
        <div className="drawhead">
          <div>
            <div className="eyebrow">CONNECTED ABRENCARE RECORD</div>
            <h2>{title}</h2>
          </div>
          <button className="close" onClick={close} aria-label="Close panel">×</button>
        </div>
        <OverlayBody db={db} overlay={overlay} act={act} portal={portal} tab={tab} setTab={setTab} />
      </aside>
    </div>
  );
}

function overlayTitle(overlay) {
  const labels = {
    patient: 'Patient identity', request: 'Care request', plan: 'Care plan', visit: 'Visit',
    task: 'Task', incident: 'Incident', report: 'Nursing report', invoice: 'Invoice',
    payment: 'Payment', refund: 'Refund', medcheck: 'Medication check', handover: 'Handover',
    account: 'Staff account', note: 'Clinical note', room: 'Consultation room',
  };
  return `${labels[overlay.kind] || 'Record'} · ${overlay.id}`;
}

function OverlayBody({ db, overlay, act, portal, tab, setTab }) {
  const pn = (id) => patientName(db, id);
  if (overlay.kind === 'patient') {
    const patient = personById(db, overlay.id);
    if (!patient) return <p>Record not found.</p>;
    const next = db.visits.find((visit) => visit.patientId === patient.id && !['Completed', 'Missed'].includes(visit.status));
    return (
      <>
        <PKV label="Date of birth">{patient.dob}</PKV>
        <PKV label="City">{patient.location}</PKV>
        <PKV label="Assigned doctor">{staffName(patient.doctorId)}</PKV>
        <PKV label="Assigned nurse">{staffName(patient.nurseId)}</PKV>
        <PKV label="Next visit">{next ? `${next.type} · ${next.date}` : 'No upcoming visit'}</PKV>
        {portal === 'doctor' ? <PBtn label="Open medical record" cls="primary" onClick={() => act('recordPatient', patient.id)} /> : null}
        {portal === 'nurse' ? <PBtn label="Open medical record" cls="primary" onClick={() => act('open', `chart:${patient.id}`)} /> : null}
        {!['doctor', 'nurse'].includes(portal) ? <p className="smalltxt">Coordination view only. Diagnoses and medical notes require a clinical staff role.</p> : null}
      </>
    );
  }
  if (overlay.kind === 'request') {
    const request = db.requests.find((item) => item.id === overlay.id);
    if (!request) return <p>Record not found.</p>;
    const plan = db.plans.find((item) => item.id === request.proposalId);
    return (
      <>
        <div className="row"><PService service={request.service} /><span className="pill">{request.status}</span></div>
        <div className="tabs">{[['overview', 'Overview'], ['assessment', 'Assessment'], ['proposal', 'Proposal'], ['history', 'History']].map(([id, label]) => <button key={id} className={`tab ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}>{label}</button>)}</div>
        {tab === 'overview' ? (
          <>
            <PKV label="Patient">{pn(request.patientId)}</PKV>
            <PKV label="Request submitted by">{customerById(db, request.customerId)?.name}</PKV>
            <PKV label="Coordinator">{request.owner}</PKV>
            <PKV label="Next action">{request.next}</PKV>
            <PKV label="Due">{request.due}</PKV>
            {portal === 'coordinator' ? <div className="row" style={{ marginTop: 12 }}><PBtn label="Record first contact" cls="primary" onClick={() => act('actContact', request.id)} /></div> : null}
          </>
        ) : null}
        {tab === 'assessment' ? (
          <>
            <PKV label="Assessment stage">{request.assessment}</PKV>
            {portal === 'coordinator' && request.assessment !== 'Scheduled' && request.assessment !== 'Completed' ? <PBtn label="Arrange assessment" cls="primary" onClick={() => act('arrangeAssessment', request.id)} /> : null}
          </>
        ) : null}
        {tab === 'proposal' ? (plan ? <><PKV label="Monthly fee">{money(plan.price)}</PKV><PKV label="Includes">{plan.scope}</PKV><PBtn label="Open proposal" onClick={() => act('open', `plan:${plan.id}`)} /></> : <p className="smalltxt">No proposal yet.</p>) : null}
        {tab === 'history' ? (request.history || []).map((item, index) => <p key={index} className="smalltxt">{item[0]} · {item[1]}</p>) : null}
      </>
    );
  }
  if (overlay.kind === 'plan') {
    const plan = db.plans.find((item) => item.id === overlay.id);
    if (!plan) return <p>Record not found.</p>;
    return (
      <>
        <div className="row"><PService service={plan.service} /><span className="pill">{plan.status}</span></div>
        <PKV label="Patient">{pn(plan.patientId)}</PKV>
        <PKV label="Customer / payer">{customerById(db, plan.customerId)?.name}</PKV>
        {portal !== 'nurse' ? <PKV label="Private monthly fee">{money(plan.price)}</PKV> : null}
        <PKV label="Services included">{plan.scope}</PKV>
        <PKV label="Frequency">{plan.frequency}</PKV>
        <PKV label="Clinical approval">{plan.clinical ? 'Approved' : 'Pending'}</PKV>
        <PKV label="Finance approval">{plan.finance ? 'Approved' : 'Pending'}</PKV>
        <PKV label="Customer approval">{plan.customer ? 'Approved' : 'Awaiting customer'}</PKV>
        <div className="row" style={{ marginTop: 12 }}>
          {portal === 'coordinator' && plan.status !== 'Proposal sent' && plan.clinical && plan.finance ? <PBtn label="Send private proposal" cls="primary" onClick={() => act('sendProposal', plan.id)} /> : null}
          {portal === 'finance' && !plan.finance ? <PBtn label="Approve terms" cls="primary" onClick={() => act('approveFinance', plan.id)} /> : null}
          {portal === 'doctor' && !plan.clinical ? <PBtn label="Approve clinical scope" cls="primary" onClick={() => act('approveClinical', plan.id)} /> : null}
          {['coordinator', 'operations'].includes(portal) ? <PBtn label="Activate plan" cls="primary" onClick={() => act('activatePlan', plan.id)} /> : null}
        </div>
      </>
    );
  }
  if (overlay.kind === 'visit') {
    const visit = db.visits.find((item) => item.id === overlay.id);
    if (!visit) return <p>Record not found.</p>;
    return (
      <>
        <div className="row"><PService service={visit.service} /><span className="pill">{visit.status}</span></div>
        <PKV label="Patient">{pn(visit.patientId)}</PKV>
        <PKV label="Visit type">{visit.type}</PKV>
        <PKV label="When">{visit.date}</PKV>
        <PKV label="Assigned professional">{staffName(visit.staff)}</PKV>
        <PKV label="Instructions">{visit.note}</PKV>
        <div className="row" style={{ marginTop: 12 }}>
          {['coordinator', 'operations'].includes(portal) && visit.status === 'Needs assignment' ? <PBtn label="Assign Sarah Anderson" cls="primary" onClick={() => act('assignVisit', `${visit.id}:sarah`)} /> : null}
          {['coordinator', 'operations'].includes(portal) && visit.status === 'Assigned' ? <PBtn label="Confirm visit" cls="primary" onClick={() => act('confirmVisit', visit.id)} /> : null}
          {portal === 'bookings' && visit.service === 'digital' ? <PBtn label="Confirm booking" cls="primary" onClick={() => act('confirmBooking', visit.id)} /> : null}
          {portal === 'nurse' ? <PBtn label="Open visit" cls="primary" onClick={() => act('open', `visitwork:${visit.id}`)} /> : null}
          {portal === 'doctor' && visit.status === 'Doctor confirmation pending' ? <PBtn label="Confirm this time" cls="primary" onClick={() => act('doctorConfirm', visit.id)} /> : null}
          {portal === 'doctor' && visit.service === 'digital' && visit.doctorConfirmed ? <PBtn label="Open room" cls="blue" onClick={() => act('open', `room:${visit.id}`)} /> : null}
        </div>
      </>
    );
  }
  if (overlay.kind === 'task') {
    const task = db.tasks.find((item) => item.id === overlay.id);
    if (!task) return <p>Record not found.</p>;
    return (
      <>
        <PKV label="Patient">{pn(task.patientId)}</PKV>
        <PKV label="Task">{task.title}</PKV>
        <PKV label="Responsible">{task.owner}</PKV>
        <PKV label="Due">{task.due}</PKV>
        <PKV label="Status">{task.status}</PKV>
        {task.status === 'Open' ? <PBtn label="Record outcome & complete" cls="primary" onClick={() => act('completeTask', task.id)} /> : null}
      </>
    );
  }
  if (overlay.kind === 'incident') {
    const incident = db.incidents.find((item) => item.id === overlay.id);
    if (!incident) return <p>Record not found.</p>;
    return (
      <>
        <PKV label="Patient">{pn(incident.patientId)}</PKV>
        <PKV label="Issue type">{incident.kind}</PKV>
        <PKV label="What happened">{incident.description}</PKV>
        <PKV label="Owner">{incident.owner}</PKV>
        <PKV label="Status">{incident.status}</PKV>
        <div className="row" style={{ marginTop: 12 }}>
          {incident.status === 'Open' ? <PBtn label="Acknowledge / own" cls="primary" onClick={() => act('ackIncident', incident.id)} /> : null}
          {incident.status !== 'Resolved' ? <PBtn label="Record outcome / resolve" onClick={() => act('resolveIncident', incident.id)} /> : null}
        </div>
      </>
    );
  }
  if (overlay.kind === 'report') {
    const report = db.reports.find((item) => item.id === overlay.id);
    if (!report) return <p>Record not found.</p>;
    return (
      <>
        <PKV label="Patient">{pn(report.patientId)}</PKV>
        <PKV label="Nurse">{report.nurse}</PKV>
        <PKV label="Vital signs">{report.vitals}</PKV>
        <PKV label="Nursing observations">{report.observations}</PKV>
        <PKV label="Doctor review">{report.doctorReview}</PKV>
        {portal === 'nurse' && report.status === 'Draft' ? <PBtn label="Submit nursing report" cls="primary" onClick={() => act('submitReport', report.id)} /> : null}
      </>
    );
  }
  if (overlay.kind === 'invoice') {
    const invoice = db.invoices.find((item) => item.id === overlay.id);
    if (!invoice) return <p>Record not found.</p>;
    return (
      <>
        <PKV label="Payer">{customerById(db, invoice.customerId)?.name}</PKV>
        <PKV label="Patient">{pn(invoice.patientId)}</PKV>
        <PKV label="Service">{serviceName(invoice.service)}</PKV>
        <PKV label="Amount">{money(invoice.amount)}</PKV>
        <PKV label="Due">{invoice.due}</PKV>
        <PKV label="Status">{invoice.status}</PKV>
      </>
    );
  }
  if (overlay.kind === 'payment') {
    const payment = db.payments.find((item) => item.id === overlay.id);
    if (!payment) return <p>Record not found.</p>;
    return (
      <>
        <PKV label="Invoice">{payment.invoiceId}</PKV>
        <PKV label="Method">{payment.method}</PKV>
        <PKV label="Amount">{money(payment.amount)}</PKV>
        <PKV label="Status">{payment.status}</PKV>
        {payment.status === 'Reported' ? <PBtn label="Verify payment" cls="primary" onClick={() => act('verifyPayment', payment.id)} /> : null}
      </>
    );
  }
  if (overlay.kind === 'refund') {
    const refund = db.refunds.find((item) => item.id === overlay.id);
    if (!refund) return <p>Record not found.</p>;
    return (
      <>
        <PKV label="Invoice">{refund.invoiceId}</PKV>
        <PKV label="Amount">{money(refund.amount)}</PKV>
        <PKV label="Reason">{refund.reason}</PKV>
        <PKV label="Status">{refund.status}</PKV>
        {portal === 'finance' && refund.status !== 'Approved' ? <PBtn label="Approve refund" cls="primary" onClick={() => act('approveRefund', refund.id)} /> : null}
      </>
    );
  }
  if (overlay.kind === 'medcheck') {
    const check = db.medchecks.find((item) => item.id === overlay.id);
    if (!check) return <p>Record not found.</p>;
    return (
      <>
        <PKV label="Patient">{pn(check.patientId)}</PKV>
        <PKV label="Medication">{check.name}</PKV>
        <PKV label="Due">{check.due}</PKV>
        <PKV label="Outcome">{check.status}</PKV>
        {check.status === 'Not recorded' ? <PBtn label="Record taken" cls="primary" onClick={() => act('recordMed', check.id)} /> : null}
      </>
    );
  }
  if (overlay.kind === 'handover') {
    const handover = db.handovers.find((item) => item.id === overlay.id);
    if (!handover) return <p>Record not found.</p>;
    return (
      <>
        <PKV label="Patient">{pn(handover.patientId)}</PKV>
        <PKV label="From">{handover.from}</PKV>
        <PKV label="To">{handover.to}</PKV>
        <PKV label="Note">{handover.text}</PKV>
        <PKV label="Status">{handover.status}</PKV>
        {handover.status !== 'Acknowledged' ? <PBtn label="Acknowledge" cls="primary" onClick={() => act('ackHandover', handover.id)} /> : null}
      </>
    );
  }
  if (overlay.kind === 'note') {
    return <NoteBody db={db} overlay={overlay} act={act} />;
  }
  if (overlay.kind === 'room') {
    const visit = db.visits.find((item) => item.id === overlay.id);
    if (!visit) return <p>Record not found.</p>;
    return (
      <>
        <div className="video-placeholder">
          <div className="avatar">{pn(visit.patientId).split(' ').map((part) => part[0]).join('')}</div>
          <b>{pn(visit.patientId)}</b>
          <span>{visit.date}</span>
        </div>
        <PKV label="Service">{serviceName(visit.service)}</PKV>
        <PKV label="Status">{visit.status}</PKV>
        <div className="row" style={{ marginTop: 12 }}>
          <PBtn label="Open clinical note" cls="primary" onClick={() => act('nav', 'notes')} />
        </div>
      </>
    );
  }
  if (overlay.kind === 'account') {
    const account = db.accounts[Number(overlay.id)];
    if (!account) return <p>Record not found.</p>;
    return (
      <>
        <PKV label="Account">{account.name}</PKV>
        <PKV label="Role">{account.role}</PKV>
        <PKV label="Status">{account.status}</PKV>
        <PKV label="MFA">{account.mfa}</PKV>
      </>
    );
  }
  return <p>Record not found.</p>;
}

function NoteBody({ db, overlay, act }) {
  const existing = overlay.id === 'new' ? null : db.notes.find((item) => item.id === overlay.id);
  const signed = existing?.status === 'Signed';
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (signed) return;
        const data = new FormData(event.currentTarget);
        act('saveNote', JSON.stringify({
          id: overlay.id,
          patientId: data.get('patientId'),
          type: data.get('type'),
          text: data.get('text'),
          status: event.nativeEvent.submitter?.value || 'Draft',
        }));
      }}
    >
      <label className="field">
        <span>Patient</span>
        <select name="patientId" defaultValue={existing?.patientId || 'p-ethan'} disabled={Boolean(existing)}>
          {db.patients.filter((item) => item.doctorId === 'okafor').map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Note type</span>
        <input name="type" defaultValue={existing?.type || 'Follow-up consultation'} disabled={signed} />
      </label>
      <label className="field">
        <span>Clinical note</span>
        <textarea name="text" defaultValue={existing?.text || ''} disabled={signed} />
      </label>
      {existing ? <PKV label="Status">{existing.status}</PKV> : null}
      {!signed ? (
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn" type="submit" value="Draft">Save draft</button>
          <button className="btn primary" type="submit" value="Signed">Sign note</button>
        </div>
      ) : null}
    </form>
  );
}
