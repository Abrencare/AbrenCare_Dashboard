import { useDoctor } from '../../hooks/useDoctor.js';
import {
  LABS0,
  VITALS0,
  fmtDate,
  serviceName,
} from '../../data.js';
import { Badge, Btn, Field, KeyValue, ServiceBadge } from '../ui.jsx';
import { FollowupPanel } from '../followups/FollowupPanel.jsx';
import { ModalShell } from './ModalShell.jsx';

export function Overlay() {
  const {
    S,
    act,
    overlay,
    closeOverlay,
    patients: patientCatalog,
    patientById,
  } = useDoctor();
  const P = patientCatalog;
  const byId = patientById;

  if (!overlay) return null;
  if (overlay.kind === 'report') {
    const report = S.nurseReports.find((r) => r.id === overlay.id);
    const vitals = (VITALS0[report.pid] || []).filter((v) => v.date <= report.date);
    const latest = vitals.at(-1);
    const task = report.taskId && S.tasks.find((x) => x.id === report.taskId);
    return (
      <ModalShell title={'Nursing report · ' + byId(report.pid).name} wide onClose={closeOverlay}>
        <div className="row" style={{ flexWrap: 'wrap' }}><ServiceBadge service={report.service} /><Badge>{report.status}</Badge></div>
        <p className="smalltxt">{report.author} · {report.date} · {report.time} EAT</p>
        <div className="divider" />
        <h3>What the nurse observed</h3>
        <div className="soft">{report.observations}</div>
        <h3 style={{ marginTop: 16 }}>Recorded vital signs</h3>
        {latest ? (
          <>
            <KeyValue label="Blood pressure">{latest.bp} mmHg</KeyValue>
            <KeyValue label="Pulse">{latest.pulse} bpm</KeyValue>
            <KeyValue label="Temperature">{latest.temp} °C</KeyValue>
            <KeyValue label="Oxygen saturation">{latest.spo2}%</KeyValue>
          </>
        ) : <p className="smalltxt">No measurements linked to this report.</p>}
        <div className="divider" />
        <h3>Requested follow-up</h3>
        <p className="smalltxt">{report.followup}</p>
        <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <Btn label="Full medical record" onClick={() => act('recordPatient', report.pid)} />
          {task && task.status === 'Open' ? <Btn label="Review and decide" cls="primary" onClick={() => act('openTask', task.id)} /> : null}
        </div>
        <p className="smalltxt">The nurse's original note remains unchanged. The doctor documents the clinical decision separately.</p>
      </ModalShell>
    );
  }
  if (overlay.kind === 'prescription') {
    const rx = S.prescriptions.find((x) => x.id === overlay.id);
    const patient = byId(rx.pid);
    return (
      <ModalShell title="Prescription review" wide onClose={closeOverlay}>
        <div className="row" style={{ flexWrap: 'wrap' }}><ServiceBadge service={rx.service} /><Badge>{rx.status}</Badge></div>
        <h3 style={{ marginTop: 15 }}>{patient.name} · {rx.type}</h3>
        <KeyValue label="Medication">{rx.medication}</KeyValue>
        <KeyValue label="Strength">{rx.strength}</KeyValue>
        <KeyValue label="Suggested frequency">{rx.frequency}</KeyValue>
        <KeyValue label="Recorded request">{rx.date}</KeyValue>
        {rx.signedBy ? <KeyValue label="Signed by">{rx.signedBy}</KeyValue> : null}
        <div className="soft warn" style={{ margin: '15px 0' }}>Confirm history, allergies and the current medication list before signing. A signed prescription is authorized by the doctor.</div>
        {rx.status !== 'Signed' ? (
          <>
            <label className="field"><span>Clinical review note (required to sign)</span><textarea rows="3" id="rxDecision" placeholder="Document review of history, allergies, medication list and appropriateness..." defaultValue={rx.review || ''} /></label>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <Btn label="Save review as draft" onClick={() => act('rxDraft', rx.id)} />
              <Btn label="Sign prescription" cls="primary" onClick={() => act('rxSign', rx.id)} />
            </div>
          </>
        ) : <div className="soft">This prescription is signed and read-only.</div>}
      </ModalShell>
    );
  }
  if (overlay.kind === 'plan') {
    const plan = S.clinicalPlans.find((x) => x.id === overlay.id);
    return (
      <ModalShell title={'Clinical care plan · ' + byId(plan.pid).name} wide onClose={closeOverlay}>
        <div className="row" style={{ flexWrap: 'wrap' }}><ServiceBadge service={plan.service} /><Badge>{plan.status}</Badge></div>
        <div className="divider" />
        <h3>{plan.title}</h3>
        <KeyValue label="Plan updated">{plan.updated}</KeyValue>
        <KeyValue label="Last author">{plan.author}</KeyValue>
        <h3>Care goals</h3><div className="soft">{plan.goals}</div>
        <h3>Care-team instructions</h3><div className="soft">{plan.instructions}</div>
        <h3>Follow-up</h3><div className="soft">{plan.followup}</div>
        <label className="field" style={{ marginTop: 16 }}><span>Clinician's review and next step</span><textarea id="planDecision" rows="3" placeholder="Enter a clinically appropriate review decision..." defaultValue={plan.review || ''} /></label>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <Btn label="Patient medical record" onClick={() => act('recordPatient', plan.pid)} />
          <Btn label="Save clinical review" cls="primary" onClick={() => act('planReview', plan.id)} />
        </div>
        <p className="smalltxt">Not the commercial care proposal. Clinical changes require authenticated signature and a traceable version history.</p>
      </ModalShell>
    );
  }
  if (overlay.kind === 'lab') {
    const lab = LABS0.find((l) => l.id === overlay.id);
    return (
      <ModalShell title="Lab result" onClose={closeOverlay}>
        <h3>{lab.name}</h3>
        <KeyValue label="Patient">{byId(lab.pid).name}</KeyValue>
        <KeyValue label="Date">{lab.date}</KeyValue>
        <KeyValue label="Status"><Badge>{lab.status}</Badge></KeyValue>
        <p className="smalltxt">Numerical values appear here when the laboratory report is attached to the patient record.</p>
      </ModalShell>
    );
  }
  if (overlay.kind === 'appointment') {
    const appointment = S.appointments.find((a) => a.id === overlay.id);
    const patient = byId(appointment.pid);
    return (
      <ModalShell title="Appointment details" onClose={closeOverlay}>
        <KeyValue label="Patient">{patient.name}</KeyValue>
        <KeyValue label="Service"><ServiceBadge service={appointment.service} /></KeyValue>
        <KeyValue label="Type">{appointment.type}</KeyValue>
        <KeyValue label="When">{fmtDate(appointment.date)} · {appointment.time} EAT</KeyValue>
        <KeyValue label="Doctor status"><Badge>{appointment.status}</Badge></KeyValue>
        <div className="divider" />
        {appointment.status === 'Time proposed' ? (
          <>
            <div className="soft gold">This time has been proposed by Booking. Please accept or request another time. Booking confirms the final appointment with the patient.</div>
            <div className="row" style={{ marginTop: 16, flexWrap: 'wrap' }}>
              <Btn label="Accept proposed time" cls="primary" onClick={() => act('acceptTime', appointment.id)} />
              <Btn label="Request another time" onClick={() => act('requestTime', appointment.id)} />
            </div>
          </>
        ) : appointment.status === 'Doctor accepted' ? (
          <div className="soft gold">You accepted the time. Booking has not yet confirmed the patient appointment.</div>
        ) : appointment.status === 'Confirmed' ? (
          <>
            <div className="soft"><b>Confirmed appointment</b><p>Open the correct clinical workspace for this service.</p></div>
            <div className="row" style={{ marginTop: 15 }}>
              {appointment.service === 'digital'
                ? <Btn label="Enter consultation room" cls="blue" onClick={() => act('room', appointment.id)} />
                : <Btn label="Start clinical note" cls="primary" onClick={() => act('openNote', appointment.id)} />}
            </div>
          </>
        ) : <div className="soft">Booking status will be updated by the Booking team.</div>}
      </ModalShell>
    );
  }
  if (overlay.kind === 'task') {
    const task = S.tasks.find((t) => t.id === overlay.id);
    const patient = byId(task.pid);
    return (
      <ModalShell title={task.title} onClose={closeOverlay}>
        <div className="row" style={{ flexWrap: 'wrap' }}><ServiceBadge service={task.service} /> <Badge>{task.status}</Badge></div>
        <p className="smalltxt" style={{ marginTop: 12 }}><b>{patient.name}</b> · {task.detail}</p>
        <div className="soft">{task.kind === 'nurse' ? 'Nurse Sarah recorded a new change during a home visit. Review the observation and decide on an appropriate clinical follow-up.' : 'Review the available information and document your decision and follow-up.'}</div>
        <div className="divider" />
        <Field label="Clinical review, decision and follow-up" id="taskText" value="" placeholder="Write what must happen next, not just “reviewed”." rows={4} />
        <label className="field"><span>Follow-up due date (Ethiopia time)</span><input type="date" id="taskDue" defaultValue="2026-12-10" className="filter" /></label>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <Btn label="Save clinical decision" cls="primary" onClick={() => act('saveTask', task.id)} />
        </div>
      </ModalShell>
    );
  }
  if (overlay.kind === 'preflight') {
    const appointment = S.appointments.find((a) => a.id === overlay.id);
    const patient = byId(appointment.pid);
    return (
      <ModalShell title="Before the online consultation" onClose={closeOverlay}>
        <div className="soft blue">
          <b>Digital Consultation · {patient.name}</b>
          <p style={{ fontSize: 12 }}>{fmtDate(appointment.date)} · {appointment.time} EAT. Complete these checks before opening the consultation room.</p>
        </div>
        <div className="checklist-v7">
          <label><input id="checkIdentity" type="checkbox" /> I verified the patient’s identity through the agreed clinical process</label>
          <label><input id="checkConsent" type="checkbox" /> I confirmed the patient agrees to the consultation</label>
          <label><input id="checkContext" type="checkbox" /> I reviewed the available medical information and allergies</label>
        </div>
        <p className="smalltxt">Online care also needs a secure connection, a clinical emergency plan and privacy protection.</p>
        <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <Btn label="Patient record" onClick={() => act('recordPatient', patient.id)} />
          <Btn label="Continue to consultation room" cls="blue" onClick={() => act('savePreflight', appointment.id)} />
        </div>
      </ModalShell>
    );
  }
  if (overlay.kind === 'room') {
    const appointment = S.appointments.find((a) => a.id === overlay.id);
    const patient = byId(appointment.pid);
    const started = !!S.roomStarted[appointment.id];
    const ended = !!S.roomEnded[appointment.id];
    const stage = ended ? 'Call ended' : started ? 'Call active' : 'Ready to start';
    const issue = S.callIssues[appointment.id];
    return (
      <ModalShell title="Online Consultation Room" wide onClose={closeOverlay}>
        <div className="soft blue" style={{ marginBottom: 13 }}><b>Digital Consultation</b> · Confirm identity, consent and clinical context, then start the visit.</div>
        <div className="room">
          <div>
            <div className="video-placeholder">
              <div className="avatar">{patient.name.split(' ').map((x) => x[0]).join('')}</div>
              <b style={{ fontSize: 19 }}>{patient.name}</b>
              <span>{stage}</span>
              <small>{fmtDate(appointment.date)} · {appointment.time} EAT</small>
            </div>
            <div className="roomctl">
              <button className="btn" onClick={() => act('toggleMic')}>Microphone: {S.roomMic ? 'On' : 'Off'}</button>
              <button className="btn" onClick={() => act('toggleCam')}>Camera: {S.roomCam ? 'On' : 'Off'}</button>
            </div>
            <div className="row" style={{ marginTop: 13, flexWrap: 'wrap' }}>
              {!started && !ended ? <Btn label="Start consultation" cls="blue" onClick={() => act('roomStart', appointment.id)} /> : null}
              {started && !ended ? <Btn label="End consultation" cls="danger" onClick={() => act('roomEnd', appointment.id)} /> : null}
              {ended ? <Btn label="Write consultation note" cls="primary" onClick={() => act('openNote', appointment.id)} /> : null}
            </div>
          </div>
          <div>
            <div className="selfplaceholder">Dr. Samuel Okafor<br />Your video</div>
            <div className="divider" />
            <h3>Visit details</h3>
            <KeyValue label="Service"><ServiceBadge service="digital" /></KeyValue>
            <KeyValue label="Patient">{patient.name}</KeyValue>
            <KeyValue label="Time">{appointment.time} EAT</KeyValue>
            <KeyValue label="Room"><Badge type={ended ? 'ok' : 'blue'}>{stage}</Badge></KeyValue>
            <div className="soft" style={{ marginTop: 14 }}>After the visit, write and sign the clinical note. Payment and booking administration happen outside the Doctor workspace.</div>
            <div className="soft blue" style={{ marginTop: 13 }}>
              <b>Connection help</b>
              <p style={{ fontSize: 12 }}>{issue ? `${issue.text} · ${issue.status}` : 'If video fails, report it so Booking can offer another confirmed time.'}</p>
              <div className="row" style={{ marginTop: 9, flexWrap: 'wrap' }}>
                <Btn label="Report connection problem" cls="small" onClick={() => act('reportCallIssue', appointment.id)} />
                {issue ? <Btn label="Retry connection" cls="small" onClick={() => act('rejoinCall', appointment.id)} /> : null}
              </div>
            </div>
          </div>
        </div>
      </ModalShell>
    );
  }
  if (overlay.kind === 'callIssue') {
    const appointment = S.appointments.find((a) => a.id === overlay.id);
    return (
      <ModalShell title="Report a connection problem" onClose={closeOverlay}>
        <p className="smalltxt">{byId(appointment.pid).name} · {serviceName(appointment.service)} · {fmtDate(appointment.date)} {appointment.time} EAT</p>
        <Field label="What happened?" id="callIssueText" value="" placeholder="Describe the connection problem and whether the patient was notified." />
        <div className="soft blue">Booking can arrange another confirmed appointment. For urgent medical needs, use AbrenCare’s separate clinical escalation plan, not this message screen.</div>
        <Btn label="Save issue for Booking" cls="primary" onClick={() => act('saveCallIssue', appointment.id)} />
      </ModalShell>
    );
  }
  if (overlay.kind === 'phone') {
    const service = S.phoneService;
    const patient = service === 'family' ? P[0] : service === 'executive' ? P[2] : P[4];
    const released = S.summaries.filter((x) => x.pid === patient.id);
    return (
      <ModalShell title="Customer app" wide onClose={closeOverlay}>
        <p className="desc">The customer sees only approved information. The doctor’s private clinical note is never copied into this screen.</p>
        <div className="tabs">
          {['family', 'executive', 'digital'].map((x) => (
            <button key={x} className={`tab ${service === x ? 'on' : ''}`} onClick={() => act('phoneService', x)}>{serviceName(x)}</button>
          ))}
        </div>
        <p className="smalltxt"><b>Sharing rule:</b> Released updates are shown only to the explicitly selected, verified recipient. Clinical notes remain private.</p>
        <div className="phoneframe">
          <div className="phonebody">
            <div className="phonehead">♥ AbrenCare &nbsp;·&nbsp; {serviceName(service)}</div>
            <div className="phonecontent">
              <h2 style={{ margin: '0 0 7px', fontSize: 18 }}>{patient.name}</h2>
              <p className="smalltxt">My Care · {serviceName(service)}</p>
              <div className="soft">
                <b>{service === 'digital' ? 'Consultation updates' : 'Care updates'}</b>
                <p style={{ fontSize: 12 }}>Only authorized, released information appears here.</p>
              </div>
              {released.length ? released.map((x, i) => (
                <div className="card" style={{ marginTop: 11, padding: 12 }} key={i}>
                  <b>Update from care team</b>
                  <p style={{ fontSize: 12 }}>{x.summary}</p>
                  <p style={{ fontSize: 11, color: '#597665' }}>Shared with: {x.recipientName || 'Authorized recipient'}</p>
                  {x.recipientName ? <p className="smalltxt">Sent to: {x.recipientName}</p> : null}
                </div>
              )) : (
                <div className="card" style={{ marginTop: 11, padding: 12 }}>
                  <b>No new clinical updates</b>
                  <p className="smalltxt">The care team has not released an update for this service.</p>
                </div>
              )}
            </div>
            <div className="phonefooter"><span>Home</span><span>My Care</span><span>Book</span><span>Profile</span></div>
          </div>
        </div>
      </ModalShell>
    );
  }
  if (overlay.kind === 'reply') {
    const message = S.messages.find((x) => x.id === overlay.id);
    return (
      <ModalShell title="Reply to care-team message" onClose={closeOverlay}>
        <p className="smalltxt"><b>{message.person}</b> · {byId(message.pid).name}</p>
        <div className="soft">{message.body}</div>
        <div className="divider" />
        <Field label="Reply" id="replyText" value="" placeholder="Write a secure, patient-related reply..." />
        <Btn label="Send reply" cls="primary" onClick={() => act('sendReply', message.id)} />
      </ModalShell>
    );
  }
  if (overlay.kind === 'followups') {
    return (
      <ModalShell title={'Follow-ups · ' + byId(overlay.id).name} wide onClose={closeOverlay}>
        <FollowupPanel followups={S.followups} pid={overlay.id} act={act} bare />
      </ModalShell>
    );
  }
  if (overlay.kind === 'followup') {
    const followup = S.followups.find((x) => x.id === overlay.id);
    return (
      <ModalShell title={'Clinical follow-up · ' + byId(followup.pid).name} wide onClose={closeOverlay}>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}><ServiceBadge service={followup.service} /><Badge>{followup.status}</Badge></div>
        <div className="divider" />
        <KeyValue label="Follow-up requested">{followup.detail}</KeyValue>
        <KeyValue label="Assigned to">{followup.owner}</KeyValue>
        <KeyValue label="Due date">{followup.due}</KeyValue>
        <div className="soft">
          <b>Next action</b>
          <p style={{ fontSize: 12 }}>{followup.status === 'Assigned to coordinator' ? 'The Care Coordinator arranges the task and records what happened.' : followup.status === 'Completed by coordinator' ? 'Doctor needs to review the recorded result.' : 'The doctor has reviewed the result; follow-up is closed.'}</p>
        </div>
        {followup.status === 'Assigned to coordinator' ? (
          <>
            <div className="divider" />
            <h3>Coordinator completion</h3>
            <Field label="What was completed?" id="followupResult" value="" placeholder="Record what was arranged and reported back to the doctor." />
            <Btn label="Record coordinator completion" cls="small" onClick={() => act('completeFollowup', followup.id)} />
          </>
        ) : followup.status === 'Completed by coordinator' ? (
          <>
            <div className="soft"><b>Coordinator result</b><p style={{ fontSize: 12 }}>{followup.result}</p></div>
            <Field label="Doctor review of the result" id="followupDoctorDecision" value="" placeholder="State whether further follow-up is needed." />
            <Btn label="Review and close follow-up" cls="primary" onClick={() => act('reviewFollowup', followup.id)} />
          </>
        ) : (
          <div className="soft"><b>Doctor review</b><p style={{ fontSize: 12 }}>{followup.doctorReview}</p></div>
        )}
        <p className="smalltxt">The Care Coordinator records completion of the assigned task. The doctor then reviews the result.</p>
      </ModalShell>
    );
  }
  return null;
}
