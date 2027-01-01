import { usePlatform } from '../../hooks/usePlatform.js';
import { PBtn, PFilters, PMetric, PNotice, PRow, PortalHead, PSearch, PService, PSteps, PTable, PKV } from '../../components/portals/PortalKit.jsx';
import { matches, patientName, personById, staffName } from '../../platform/helpers.js';

function useNurse() {
  const ctx = usePlatform();
  const pn = (id) => patientName(ctx.db, id);
  const mine = ctx.db.visits.filter((visit) => visit.staff === 'sarah' || (!visit.staff && personById(ctx.db, visit.patientId)?.nurseId === 'sarah'));
  const patients = ctx.db.patients.filter((patient) => patient.nurseId === 'sarah' && patient.status !== 'Archived');
  return { ...ctx, pn, mine, patients };
}

function Head({ title, desc, action }) {
  return <PortalHead eyebrow="ABRENCARE · NURSE" title={title} desc={desc} action={action} />;
}

export function NurseTodayPage() {
  const { db, act, pn, mine } = useNurse();
  return (
    <>
      <Head title="Sarah’s next shift" desc="Your assigned visits and open nursing tasks. Vital signs are recorded on the visit and then appear in the medical record." action={<><PBtn label="Open my visits" cls="primary" onClick={() => act('nav', 'visits')} /><PBtn label="Shift handover" onClick={() => act('nav', 'handover')} /></>} />
      <div className="grid g4">
        <PMetric title="Visits in this shift" value={mine.filter((visit) => visit.status !== 'Completed').length} desc="Family and Executive care" />
        <PMetric title="Reports to finish" value={db.reports.filter((report) => report.status === 'Draft').length} desc="Complete before handover" />
        <PMetric title="Medication checks due" value={db.medchecks.filter((item) => item.status === 'Not recorded').length} desc="Only against an authorized order" />
        <PMetric title="Doctor responses pending" value={db.tasks.filter((item) => item.role === 'doctor' && item.status === 'Open').length} desc="Follow up with assigned clinician" />
      </div>
      <div className="grid g3" style={{ marginTop: 15 }}>
        <button className="servicecard family" onClick={() => act('nav', 'family')}><span className="l">FAMILY CARE</span><h2>Home nursing visits</h2><p>Check assigned families, visit instructions and reports.</p></button>
        <button className="servicecard executive" onClick={() => act('nav', 'executive')}><span className="l">EXECUTIVE HEALTH</span><h2>Private home & office care</h2><p>See assigned executive care visits and tasks.</p></button>
        <button className="servicecard digital" onClick={() => act('nav', 'digital')}><span className="l">DIGITAL CONSULTATION</span><h2>Nurse support only</h2><p>The doctor handles online consultations. See any task assigned to you.</p></button>
      </div>
      <div className="grid split" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="row spread"><h2>Next visits</h2><PBtn label="All visits" cls="small" onClick={() => act('nav', 'visits')} /></div>
          <PTable headers={['Patient & service', 'When / where', 'Status', 'Next action']} rows={mine.map((visit) => (
            <tr key={visit.id}><td><b>{pn(visit.patientId)}</b><PService service={visit.service} /></td><td>{visit.date}<small>{personById(db, visit.patientId)?.location}</small></td><td>{visit.status}</td><td><PBtn label="Open visit" cls="small" onClick={() => act('open', `visitwork:${visit.id}`)} /></td></tr>
          ))} />
        </div>
        <div className="stack">
          <div className="card">
            <h2>What needs attention</h2>
            {db.reports.filter((report) => report.doctorReview === 'Needs review').map((report) => <PRow key={report.id} title={`Waiting for doctor, ${pn(report.patientId)}`} desc={report.observations} marker="red" action={<PBtn label="Open" cls="small" onClick={() => act('open', `report:${report.id}`)} />} />)}
            {db.medchecks.filter((item) => item.status === 'Not recorded').map((item) => <PRow key={item.id} title="Medication check to record" desc={`${pn(item.patientId)} · ${item.name}`} action={<PBtn label="Open" cls="small" onClick={() => act('open', `medcheck:${item.id}`)} />} />)}
            <PRow title="Doctor-led consultation support" desc="Hana Tesfaye, assigned observation task if requested" action={<PBtn label="Open" cls="small" onClick={() => act('nav', 'digital')} />} />
          </div>
          <PNotice tone="warn"><b>Urgent concern?</b> Follow the clinical emergency escalation procedure. A message is not an emergency alert.</PNotice>
        </div>
      </div>
    </>
  );
}

export function NurseVisitsPage() {
  const { db, ui, act, pn, mine } = useNurse();
  const list = mine.filter((visit) => ui.filter === 'all' || visit.service === ui.filter).filter((visit) => matches(ui.search, pn(visit.patientId), visit.type, visit.id));
  return (
    <>
      <Head title="My visits" desc="Every visit assigned to you, with clear clinical instructions and a next step." action={<PBtn label="View shift" onClick={() => act('nav', 'settings')} />} />
      <div className="grid g3">
        <PMetric title="Scheduled" value={list.filter((visit) => ['Assigned', 'Confirmed'].includes(visit.status)).length} desc="Upcoming assigned visits" />
        <PMetric title="In progress" value={list.filter((visit) => visit.status === 'In progress').length} desc="Started, not yet reported" />
        <PMetric title="Completed" value={list.filter((visit) => visit.status === 'Completed').length} desc="Report submitted" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <div className="row spread"><PFilters value={ui.filter} onChange={(value) => act('filter', value)} /><PSearch value={ui.search} onChange={(value) => act('search', value)} placeholder="Search patient or visit" /></div>
        <PTable headers={['Patient & service', 'When / where', 'Status', 'Next action']} rows={list.map((visit) => (
          <tr key={visit.id}><td><b>{pn(visit.patientId)}</b><PService service={visit.service} /></td><td>{visit.date}<small>{visit.type}</small></td><td>{visit.status}</td><td><PBtn label="Open visit" cls="small" onClick={() => act('open', `visitwork:${visit.id}`)} /></td></tr>
        ))} />
      </div>
      <div style={{ marginTop: 14 }}><PNotice>A visit is not marked completed because its time has passed. Document what actually happened, then submit the report.</PNotice></div>
    </>
  );
}

export function NurseServicePage({ service }) {
  const { db, act, pn, mine } = useNurse();
  if (service === 'digital') {
    const patient = personById(db, 'p-hana');
    return (
      <>
        <Head title="Digital Consultation support" desc="Online consultations belong to doctors. Nurses only see tasks specifically assigned to them." action={<PBtn label="View patient record" onClick={() => act('open', 'chart:p-hana')} />} />
        <div className="grid split">
          <div className="card">
            <h2>Your assigned support task</h2>
            <PKV label="Patient">{patient?.name || 'Hana Tesfaye'}</PKV>
            <PKV label="Task">Optional pre-consultation observations if the doctor requests them</PKV>
            <PKV label="Next step">Record measurements on the assigned task, then notify the doctor</PKV>
            <div className="row" style={{ marginTop: 12 }}><PBtn label="Open assigned visit" cls="primary" onClick={() => act('nav', 'visits')} /></div>
          </div>
          <div className="card">
            <h2>Nursing scope</h2>
            <PNotice>Nurses do not run the video consultation. Record only clinician-requested observations.</PNotice>
          </div>
        </div>
      </>
    );
  }
  const list = mine.filter((visit) => visit.service === service);
  return (
    <>
      <Head title={service === 'family' ? 'Family Care' : 'Executive Health'} desc={service === 'family' ? 'Nursing visits and follow-ups for patients supported by their families.' : 'Private nurse visits at home or the workplace, based on the approved plan.'} action={<PBtn label="All assigned visits" onClick={() => act('nav', 'visits')} />} />
      <div className="grid g3">
        <PMetric title="My assigned patients" value={new Set(list.map((visit) => visit.patientId)).size} desc="This service" />
        <PMetric title="Visits in this service" value={list.length} desc="Scheduled and completed" />
        <PMetric title="Reports awaiting review" value={db.reports.filter((report) => personById(db, report.patientId)?.service?.includes(service) && report.doctorReview === 'Needs review').length} desc="Doctor review not yet complete" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <h2>Visits</h2>
        <PTable headers={['Patient & service', 'When / where', 'Status', 'Next action']} rows={list.map((visit) => (
          <tr key={visit.id}><td><b>{pn(visit.patientId)}</b><PService service={visit.service} /></td><td>{visit.date}<small>{visit.type}</small></td><td>{visit.status}</td><td><PBtn label="Open visit" cls="small" onClick={() => act('open', `visitwork:${visit.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function NursePatientsPage() {
  const { ui, act, patients } = useNurse();
  const list = patients.filter((patient) => matches(ui.search, patient.name, patient.id, patient.treatment, (patient.diagnoses || []).map((item) => item.name).join(' ')));
  return (
    <>
      <Head title="My patients" desc="Know your patient before the visit. Diagnoses, medications, allergies and current care instructions are together." />
      <div className="card">
        <PSearch value={ui.search} onChange={(value) => act('search', value)} placeholder="Search name, diagnosis or patient ID" />
        <PTable headers={['Patient', 'Service', 'Diagnosis / reason for care', 'Allergies', 'Open']} rows={list.map((patient) => (
          <tr key={patient.id}><td><b>{patient.name}</b><small>{patient.id} · Age {patient.age}</small></td><td>{(patient.service || []).map((service) => <PService key={service} service={service} />)}</td><td><b>{patient.diagnoses?.[0]?.name || 'No confirmed diagnosis listed'}</b><small>Reason for care: {patient.treatment}</small></td><td>{patient.allergies}</td><td><PBtn label="Open full record" cls="small primary" onClick={() => act('open', `chart:${patient.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function NurseChartPage() {
  const { db, ui, act, patients } = useNurse();
  const patient = personById(db, ui.focusPatient) || patients[0];
  if (!patient) return <Head title="Patient record" desc="No assigned patient." />;
  const last = db.vitals.filter((item) => item.patientId === patient.id);
  const find = (pattern) => last.filter((item) => pattern.test(item.type)).slice(-1)[0];
  const bp = find(/pressure/i);
  const glucose = find(/glucose/i);
  const pulse = find(/pulse/i);
  const oxygen = find(/oxygen/i);
  const tab = ui.patientTab || 'overview';
  const tabs = [['overview', 'Overview'], ['diagnoses', 'Diagnoses'], ['meds', 'Medications'], ['plan', 'Treatment & care'], ['history', 'History & safety'], ['records', 'Clinical records'], ['handover', 'Handover']];
  return (
    <>
      <Head title={patient.name} desc={`${patient.id} · Age ${patient.age} · Born ${patient.dob} · ${patient.location}`} action={<><PBtn label="All patients" onClick={() => act('nav', 'patients')} /><PBtn label="Open assigned visit" cls="primary" onClick={() => act('nav', 'visits')} /></>} />
      <div className="profilehero" style={{ padding: '21px 23px', border: '1px solid var(--line)', borderRadius: 16, background: 'linear-gradient(112deg,#fff 50%,#f0f7f0)', display: 'flex', justifyContent: 'space-between', gap: 14, margin: '12px 0 16px' }}>
        <div>
          <div className="eyebrow">ASSIGNED PATIENT · NURSE ACCESS</div>
          <h2>{patient.name}</h2>
          <p className="smalltxt">{patient.id} · Age {patient.age} · {patient.location}</p>
        </div>
        <div>{(patient.service || []).map((service) => <PService key={service} service={service} />)}</div>
      </div>
      <div className="tabs">{tabs.map(([id, label]) => <button key={id} className={`tab ${tab === id ? 'on' : ''}`} onClick={() => act('patientTab', id)}>{label}</button>)}</div>
      {tab === 'overview' ? (
        <div className="grid g2">
          <div className="card">
            <h2>Important patient information</h2>
            <PKV label="Recorded diagnosis">{patient.diagnoses?.map((item) => item.name).join(', ') || 'No confirmed diagnosis listed'}</PKV>
            <PKV label="Reason for care">{patient.treatment}</PKV>
            <PKV label="Allergies">{patient.allergies}</PKV>
            <PKV label="Current medicines">{patient.medications?.map((item) => `${item.name} ${item.dose}`).join(', ') || 'No medication entries, verification required'}</PKV>
            <PKV label="Assigned doctor">{staffName(patient.doctorId)}</PKV>
          </div>
          <div className="card">
            <h2>Latest recorded observations</h2>
            <PKV label="Blood pressure">{bp ? `${bp.value} mmHg` : 'Not recorded'}</PKV>
            <PKV label="Glucose">{glucose ? `${glucose.value} mg/dL` : 'Not recorded'}</PKV>
            <PKV label="Pulse">{pulse ? `${pulse.value} bpm` : 'Not recorded'}</PKV>
            <PKV label="SpO₂">{oxygen ? `${oxygen.value} %` : 'Not recorded'}</PKV>
            <PBtn label="Open Medical Records" onClick={() => act('nav', 'medical')} />
          </div>
        </div>
      ) : null}
      {tab === 'diagnoses' ? <div className="card"><h2>Recorded diagnoses</h2>{patient.diagnoses?.length ? <PTable headers={['Diagnosis', 'Status']} rows={patient.diagnoses.map((item) => <tr key={item.name}><td>{item.name}</td><td>{item.status}</td></tr>)} /> : <p className="smalltxt">No confirmed diagnosis has been entered.</p>}<PNotice tone="warn">Only authorized clinicians can enter or change medical diagnoses.</PNotice></div> : null}
      {tab === 'meds' ? <div className="card"><h2>Current recorded medication list</h2><PTable headers={['Medication', 'Dose', 'Schedule']} rows={(patient.medications || []).map((item) => <tr key={item.name}><td>{item.name}</td><td>{item.dose}</td><td>{item.schedule}</td></tr>)} /><PBtn label="Open medication checks" onClick={() => act('nav', 'medchecks')} /></div> : null}
      {tab === 'plan' ? <div className="card"><h2>Clinician-approved plan & nursing instructions</h2><PNotice>{patient.treatment}</PNotice><p>{patient.history}</p></div> : null}
      {tab === 'history' ? <div className="grid g2"><div className="card"><h2>Medical & nursing history</h2><p>{patient.history}</p></div><div className="card"><h2>Safety & risk checks</h2><PKV label="Allergies">{patient.allergies}</PKV><PKV label="Current concern">{patient.risks}</PKV></div></div> : null}
      {tab === 'records' ? <div className="card"><h2>Vital signs from assigned visits</h2><PTable headers={['Date', 'Type', 'Value', 'Recorded by']} rows={last.map((item) => <tr key={item.id}><td>{item.date}</td><td>{item.type}</td><td>{item.value} {item.unit}</td><td>{item.by}</td></tr>)} /></div> : null}
      {tab === 'handover' ? <div className="card"><h2>Shift handover for {patient.name}</h2>{db.handovers.filter((item) => item.patientId === patient.id).map((item) => <div key={item.id} className="soft gold" style={{ marginBottom: 8 }}><b>{item.text}</b><p>{item.from} → {item.to} · {item.status}</p></div>)}</div> : null}
    </>
  );
}

export function NurseVisitWorkPage() {
  const { db, ui, act, pn } = useNurse();
  const visit = db.visits.find((item) => item.id === ui.focusVisit) || db.visits.find((item) => item.staff === 'sarah');
  if (!visit) return <Head title="Visit" desc="No assigned visit." />;
  const patient = personById(db, visit.patientId);
  const readings = db.vitals.filter((item) => item.visitId === visit.id);
  const meds = db.medchecks.filter((item) => item.visitId === visit.id);
  const report = db.reports.find((item) => item.visitId === visit.id);
  return (
    <>
      <Head title={`${patient?.name} · Nurse visit`} desc={`${visit.type} · ${visit.date} · ${patient?.location}`} action={<PBtn label="Back to visits" onClick={() => act('nav', 'visits')} />} />
      <div className="row" style={{ marginBottom: 14 }}><PService service={visit.service} /><span className="pill">{visit.status}</span></div>
      <div className="grid split">
        <div className="stack">
          <div className="card">
            <h2>1. Review the visit instructions</h2>
            <PNotice>{visit.note || patient?.treatment}</PNotice>
            <PKV label="Assigned doctor">{staffName(patient?.doctorId)}</PKV>
            <PKV label="Allergies">{patient?.allergies}</PKV>
            <div className="row" style={{ marginTop: 12 }}>
              <PBtn label="Open full patient record" onClick={() => act('open', `chart:${patient.id}`)} />
              {['Assigned', 'Confirmed'].includes(visit.status) ? <PBtn label="Start this visit" cls="primary" onClick={() => act('nurseVisit', visit.id)} /> : null}
              {visit.status === 'In progress' ? <PBtn label="Finish visit" cls="primary" onClick={() => act('nurseVisit', visit.id)} /> : null}
            </div>
          </div>
          <div className="card">
            <h2>2. Document clinical observations</h2>
            <PRow title="Vital signs" desc={readings.length ? `${readings.length} reading(s) recorded` : 'No readings recorded for this visit yet'} action={<PBtn label="View" cls="small" onClick={() => act('nav', 'medical')} />} />
            <PRow title="Medication check" desc={meds.length ? meds.map((item) => `${item.name}: ${item.status}`).join(', ') : 'No medication administration due'} action={<PBtn label="Open" cls="small" onClick={() => act('nav', 'medchecks')} />} />
            <PRow title="Nursing report" desc={report ? report.status : 'Document observations and submit after the visit'} action={<PBtn label="Open" cls="small" onClick={() => report ? act('open', `report:${report.id}`) : act('nav', 'reports')} />} />
          </div>
        </div>
        <div className="card">
          <h2>Your visit checklist</h2>
          <PSteps items={[['Review identity and care instructions', 'Check patient and authorization', true], ['Start visit', 'Mark when the visit actually begins', visit.status !== 'Assigned'], ['Record what happened', 'Vital signs, observations and medication outcomes', readings.length > 0], ['Submit report', 'Send clinical concerns for doctor review', report?.status === 'Submitted']]} />
        </div>
      </div>
    </>
  );
}

export function NurseMedicalPage() {
  const { db, ui, act, pn, patients } = useNurse();
  const docs = [];
  patients.forEach((patient) => {
    (patient.diagnoses || []).forEach((item) => docs.push({ patientId: patient.id, type: 'Diagnosis', title: item.name, date: patient.dob, clinician: 'Recorded history', status: item.status }));
    db.reports.filter((item) => item.patientId === patient.id).forEach((item) => docs.push({ patientId: patient.id, type: 'Nurse report', title: item.id, date: item.date, clinician: item.nurse, status: item.doctorReview || item.status, action: `report:${item.id}` }));
    db.vitals.filter((item) => item.patientId === patient.id).forEach((item) => docs.push({ patientId: patient.id, type: 'Vital signs', title: `${item.type}: ${item.value} ${item.unit}`, date: item.date, clinician: item.by, status: item.status || 'Submitted' }));
  });
  const rows = docs.filter((item) => (ui.recordType === 'all' || item.type === ui.recordType) && matches(ui.search, pn(item.patientId), item.type, item.title));
  return (
    <>
      <Head title="Medical records" desc="Detailed clinical documentation from the same patient records." />
      <div className="card">
        <div className="tabs">{['all', 'Diagnosis', 'Nurse report', 'Vital signs'].map((type) => <button key={type} className={`tab ${ui.recordType === type ? 'on' : ''}`} onClick={() => act('recordType', type)}>{type === 'all' ? 'All documents' : type}</button>)}</div>
        <PSearch value={ui.search} onChange={(value) => act('search', value)} placeholder="Search document, patient, clinician or finding" />
        <PTable headers={['Patient', 'Document', 'Date', 'Clinician', 'Review status', 'Action']} rows={rows.map((item, index) => (
          <tr key={`${item.patientId}-${item.title}-${index}`}><td><b>{pn(item.patientId)}</b></td><td>{item.type}<small>{item.title}</small></td><td>{item.date}</td><td>{item.clinician}</td><td>{item.status}</td><td><PBtn label="Open" cls="small" onClick={() => item.action ? act('open', item.action) : act('open', `chart:${item.patientId}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function NurseMedsPage() {
  const { db, act, pn } = useNurse();
  return (
    <>
      <Head title="Medication checks" desc="Check the recorded order and document what happened, not what was scheduled to happen." action={<PBtn label="My patients" onClick={() => act('nav', 'patients')} />} />
      <div className="grid g3">
        <PMetric title="Due checks" value={db.medchecks.filter((item) => item.status === 'Not recorded').length} desc="Not yet recorded" />
        <PMetric title="Recorded outcomes" value={db.medchecks.filter((item) => item.status !== 'Not recorded').length} desc="Taken, administered, held or declined" />
        <PMetric title="New prescriptions issued" value="0" desc="Nurses do not prescribe" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <h2>Medication record</h2>
        <PTable headers={['Patient', 'Medication', 'Schedule', 'Outcome', 'Action']} rows={db.medchecks.map((item) => (
          <tr key={item.id}><td>{pn(item.patientId)}</td><td>{item.name}</td><td>{item.due}</td><td>{item.status}</td><td><PBtn label={item.status === 'Not recorded' ? 'Record outcome' : 'View outcome'} cls="small" onClick={() => act('open', `medcheck:${item.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function NurseReportsPage() {
  const { db, act, pn } = useNurse();
  return (
    <>
      <Head title="Visit reports" desc="Original nursing observations stay in the clinical record. Family updates are separate." action={<PBtn label="My visits" onClick={() => act('nav', 'visits')} />} />
      <div className="card">
        <h2>My reports</h2>
        <PTable headers={['Report', 'Patient', 'Observations', 'Doctor review', 'Action']} rows={db.reports.map((item) => (
          <tr key={item.id}><td><b>{item.id}</b></td><td>{pn(item.patientId)}</td><td>{item.observations}</td><td>{item.doctorReview}</td><td><PBtn label="Open report" cls="small" onClick={() => act('open', `report:${item.id}`)} /></td></tr>
        ))} />
      </div>
    </>
  );
}

export function NurseHandoverPage() {
  const { db, act, pn } = useNurse();
  return (
    <>
      <Head title="Shift handover" desc="Before leaving a shift, document unfinished nursing tasks for the incoming team." />
      <div className="grid g3">
        <PMetric title="Prepared handovers" value={db.handovers.length} desc="Awaiting acknowledgement" />
        <PMetric title="Doctor replies pending" value={db.tasks.filter((item) => item.role === 'doctor' && item.status === 'Open').length} desc="Follow clinical escalation" />
        <PMetric title="Next shift" value="Day shift" desc="Ethiopia time (EAT)" />
      </div>
      <div className="grid split" style={{ marginTop: 15 }}>
        <div className="card">
          <h2>Handover notes</h2>
          <PTable headers={['Patient', 'Summary', 'Status', 'Open']} rows={db.handovers.map((item) => (
            <tr key={item.id}><td>{pn(item.patientId)}</td><td>{item.text}</td><td>{item.status}</td><td><PBtn label="View note" cls="small" onClick={() => act('open', `handover:${item.id}`)} /></td></tr>
          ))} />
        </div>
        <div className="card">
          <h2>Unresolved clinical tasks</h2>
          {db.tasks.filter((item) => item.role === 'doctor' && item.status === 'Open').map((item) => <PRow key={item.id} title={pn(item.patientId)} desc={item.title} action={<PBtn label="Open" cls="small" onClick={() => act('open', `task:${item.id}`)} />} />)}
        </div>
      </div>
    </>
  );
}

export function NurseDoctorUpdatesPage() {
  const { db, act, pn } = useNurse();
  return (
    <>
      <Head title="Doctor updates" desc="Structured messages about patient concerns, plus a clear response status." />
      <div className="grid split">
        <div className="card">
          <h2>Clinical requests</h2>
          <PTable headers={['Patient', 'Reason', 'Doctor', 'Status', 'Open']} rows={db.tasks.filter((item) => item.role === 'doctor').map((item) => (
            <tr key={item.id}><td>{pn(item.patientId)}</td><td>{item.title}</td><td>Dr. Samuel Okafor</td><td>{item.status}</td><td><PBtn label="Open" cls="small" onClick={() => act('open', `task:${item.id}`)} /></td></tr>
          ))} />
        </div>
        <div className="card">
          <h2>What happens next?</h2>
          <PSteps items={[['Nurse reports a concern', 'Observation is linked to patient and visit', true], ['Doctor reviews', 'Doctor records a separate assessment', false], ['Nurse follows instructions', 'Requested follow-up is tracked', false], ['Family update, if authorized', 'Only approved summaries go to the right person', false]]} />
        </div>
      </div>
    </>
  );
}

export function NurseSettingsPage() {
  const { act } = useNurse();
  return (
    <>
      <Head title="My shift & settings" desc="See your working hours and ask the coordinator to change your availability." />
      <div className="grid split">
        <div className="card">
          <h2>My next confirmed shift</h2>
          <PKV label="Day">21 Dec 2026</PKV>
          <PKV label="Hours (EAT)">08:00–16:00</PKV>
          <PKV label="Shift status">Confirmed</PKV>
          <div className="row" style={{ marginTop: 12 }}><PBtn label="Review shift handover" onClick={() => act('nav', 'handover')} /></div>
        </div>
        <div className="card">
          <h2>Security & reminders</h2>
          <PKV label="Visit reminders">Upcoming visits and assignments</PKV>
          <PKV label="Doctor replies">Clinical updates requiring follow-up</PKV>
          <PKV label="Role-specific access">Clinical-only information for assigned work</PKV>
        </div>
      </div>
    </>
  );
}
