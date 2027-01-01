import { useDoctor } from '../hooks/useDoctor.js';
import {
  fmtDate,
  serviceName,
} from '../data.js';
import { Badge, Btn, Field, KeyValue, PageHead, ServiceBadge } from '../components/ui.jsx';

export default function NotePage() {
  const {
    S,
    act,
    noteDraft,
    setNoteDraft,
    patientById,
  } = useDoctor();
  const byId = patientById;

  const appointment = S.appointments.find((a) => a.id === S.activeAppt) || S.appointments[0];
  const patient = byId(appointment.pid);
  const saved = S.notes[appointment.id] || { subjective: '', objective: '', assessment: '', plan: '', signed: false, summary: '', released: false };
  const note = noteDraft && noteDraft.apptId === appointment.id ? noteDraft : { ...saved, apptId: appointment.id };
  const recipients = S.recipients[patient.id] || [];
  const change = (key) => (e) => setNoteDraft((prev) => ({ ...(prev && prev.apptId === appointment.id ? prev : note), apptId: appointment.id, [key]: e.target.value }));
  return (
    <>
      <PageHead title={'Consultation note · ' + patient.name} desc="Write the doctor’s clinical record first. A family-facing summary is a separate step." action={<Btn label={'Back to ' + serviceName(appointment.service)} onClick={() => act('nav', appointment.service)} />} />
      <div className="grid split">
        <div className="card">
          <div className="row spread"><h2>Clinical note (SOAP)</h2><Badge>{note.signed ? 'Signed · read-only' : 'Draft'}</Badge></div>
          <div className="row" style={{ marginBottom: 13, flexWrap: 'wrap' }}>
            <ServiceBadge service={appointment.service} />
            <span className="smalltxt">{fmtDate(appointment.date)} · {appointment.time} EAT · {appointment.type}</span>
          </div>
          <Field label="Subjective, what the patient reports" id="subjective" value={note.subjective} placeholder="Patient history and symptoms..." locked={note.signed} onChange={change('subjective')} />
          <Field label="Objective, what you observed" id="objective" value={note.objective} placeholder="Clinical findings and measurements..." locked={note.signed} onChange={change('objective')} />
          <Field label="Assessment" id="assessment" value={note.assessment} placeholder="Clinical impression and reasoning..." locked={note.signed} onChange={change('assessment')} />
          <Field label="Plan and follow-up" id="plan" value={note.plan} placeholder="Treatment and next steps..." locked={note.signed} onChange={change('plan')} />
          <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <Btn label="Save draft" cls="small" onClick={() => act('saveNote', appointment.id)} />
            <Btn label={note.signed ? 'Signed' : 'Sign note'} cls="primary small" onClick={() => act('signNote', appointment.id)} />
          </div>
          <div className="divider" />
          <h2>Customer-facing update</h2>
          <div className="recipient-check">
            <h3>Who is allowed to receive this update?</h3>
            <p className="smalltxt">The medical note stays private. Select one verified recipient with permission for this kind of update.</p>
            <label className="field">
              <span>Send update to</span>
              <select id="recipientSelect" className="filter" disabled={note.released} defaultValue="">
                <option value="">Choose an authorized recipient</option>
                {recipients.map((r) => (
                  <option key={r.id} value={r.id} disabled={!r.authorized}>{r.name} · {r.type} {r.authorized ? '(verified)' : '(not authorized)'}</option>
                ))}
              </select>
            </label>
            {recipients.some((r) => !r.authorized) ? <div className="soft warn"><b>Permission still missing for one contact</b><p style={{ fontSize: 11 }}>Do not share updates with unverified family members.</p></div> : null}
          </div>
          <p className="smalltxt">This is not the full SOAP note. Only an authorized, approved summary may be shared.</p>
          <Field label="Plain-language summary" id="summary" value={note.summary} placeholder="Write the update the patient or authorized family contact should receive." locked={!note.signed || note.released} onChange={change('summary')} />
          <Btn label={note.released ? 'Summary shared' : 'Share approved summary'} cls={note.released ? '' : 'primary'} onClick={() => act('releaseSummary', appointment.id)} />
        </div>
        <div className="card">
          <h2>Patient context</h2>
          <KeyValue label="Patient">{patient.name}</KeyValue>
          <KeyValue label="Service"><ServiceBadge service={appointment.service} /></KeyValue>
          <KeyValue label="Visit">{appointment.type}</KeyValue>
          <KeyValue label="Status"><Badge>{appointment.status}</Badge></KeyValue>
          <div className="divider" />
          <h2>After the visit</h2>
          <div className="steps">
            <div className="step"><div className="stepno">1</div><div><b>Sign the medical note</b><p>Signed notes are not silently changed.</p></div></div>
            <div className="step"><div className="stepno">2</div><div><b>Arrange follow-up</b><p>The Care Coordinator receives the appropriate non-clinical task.</p></div></div>
            <div className="step"><div className="stepno">3</div><div><b>Share a separate update</b><p>Only where the patient or authorized family contact has access.</p></div></div>
          </div>
          <div className="divider" />
          <Btn label="Customer app" cls="block" onClick={() => act('phone')} />
        </div>
      </div>
    </>
  );
}
