import { SERVICES } from '../../platform/portals.js';
import { usePlatform } from '../../hooks/usePlatform.js';
import { matches, patientName, personById, serviceName, staffName } from '../../platform/helpers.js';
import { PBadge, PBtn, PFilters, PMetric, PNotice, PRow, PortalHead, PSearch, PService, PSteps, PTable, PKV } from '../../components/portals/PortalKit.jsx';

const AV_DATES = ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27'];
const AV_TIMES = ['09:00', '11:30', '14:00', '16:30'];
const SERVICE_TABS = [['overview', 'Overview'], ['appointments', 'Appointments'], ['plans', 'Clinical care plans'], ['reports', 'Nurse reports']];
const MEDICAL_TABS = [['overview', 'Overview'], ['diagnoses', 'Diagnoses'], ['medications', 'Medications'], ['treatment', 'Treatment & Care'], ['history', 'Medical History'], ['clinical', 'Clinical Records']];
const RECORD_TYPES = ['all', 'Diagnosis', 'Nurse report', 'Clinical note', 'Vital signs', 'Prescription'];

function useDoctorPortal() {
  const ctx = usePlatform();
  const pn = (id) => patientName(ctx.db, id);
  const patients = ctx.db.patients.filter((patient) => patient.status !== 'Archived' && (patient.doctorId === 'okafor' || (patient.service || []).some((service) => ['family', 'executive', 'digital'].includes(service))));
  return { ...ctx, pn, patients };
}

function Head({ title, desc, action }) {
  return <PortalHead eyebrow="ABRENCARE · DOCTOR" title={title} desc={desc} action={action} />;
}

function visitToDate(value) {
  const text = String(value || '');
  if (text.includes('21 Dec')) return '2026-12-21';
  if (text.includes('22 Dec')) return '2026-12-22';
  if (text.includes('23 Dec')) return '2026-12-23';
  if (text.includes('24 Dec')) return '2026-12-24';
  if (text.includes('25 Dec')) return '2026-12-25';
  if (text.includes('26 Dec')) return '2026-12-26';
  if (text.includes('27 Dec')) return '2026-12-27';
  return '';
}

function fmtDay(date) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

function medicalDocs(db, patients) {
  const docs = [];
  patients.forEach((patient) => {
    (patient.diagnoses || []).forEach((item) => docs.push({ patientId: patient.id, type: 'Diagnosis', title: item.name, date: patient.dob, clinician: 'Recorded history', status: item.status, action: 'medical', id: patient.id }));
    db.reports.filter((item) => item.patientId === patient.id).forEach((item) => docs.push({ patientId: patient.id, type: 'Nurse report', title: item.id, date: item.date, clinician: item.nurse, status: item.doctorReview || item.status, action: 'report', id: item.id }));
    db.notes.filter((item) => item.patientId === patient.id).forEach((item) => docs.push({ patientId: patient.id, type: 'Clinical note', title: item.type, date: item.date, clinician: item.doctor, status: item.status, action: 'note', id: item.id }));
    db.vitals.filter((item) => item.patientId === patient.id).forEach((item) => docs.push({ patientId: patient.id, type: 'Vital signs', title: `${item.type}: ${item.value} ${item.unit}`, date: item.date, clinician: item.by, status: item.status || 'Submitted', action: 'medical', id: patient.id }));
    (db.prescriptions || []).filter((item) => item.patientId === patient.id).forEach((item) => docs.push({ patientId: patient.id, type: 'Prescription', title: `${item.drug} ${item.dose}`, date: item.date, clinician: item.doctor, status: item.status, action: 'medical', id: patient.id }));
  });
  return docs;
}

function AppointmentTable({ visits }) {
  const { act, pn } = useDoctorPortal();
  return (
    <PTable
      headers={['Patient', 'Service', 'Appointment', 'Date / EAT', 'Doctor status', 'Next step']}
      rows={visits.map((visit) => (
        <tr key={visit.id}>
          <td><b>{pn(visit.patientId)}</b><small>{visit.id}</small></td>
          <td><PService service={visit.service} /></td>
          <td>{visit.type}</td>
          <td>{visit.date}</td>
          <td><PBadge>{visit.status}</PBadge></td>
          <td>
            {visit.service === 'digital' && visit.doctorConfirmed
              ? <PBtn label="Open room" cls="blue small" onClick={() => act('open', `room:${visit.id}`)} />
              : <PBtn label={visit.status === 'Doctor confirmation pending' ? 'Review time' : 'Open details'} cls="small" onClick={() => act('open', `visit:${visit.id}`)} />}
          </td>
        </tr>
      ))}
    />
  );
}

function BpTrend({ patientId, db }) {
  const values = db.vitals.filter((item) => item.patientId === patientId && /pressure/i.test(item.type) && /\d+\/\d+/.test(item.value)).map((item) => Number(item.value.split('/')[0]));
  if (values.length < 2) return <p className="smalltxt">At least two blood-pressure readings are needed to draw a trend.</p>;
  const minimum = Math.min(...values) - 10;
  const maximum = Math.max(...values) + 10;
  const points = values.map((value, index) => `${30 + index * (310 / Math.max(1, values.length - 1))},${114 - ((value - minimum) / (maximum - minimum)) * 82}`);
  return (
    <div className="trendchart">
      <svg viewBox="0 0 380 155" role="img" aria-label="Recorded systolic blood pressure trend">
        <line x1="30" y1="117" x2="352" y2="117" stroke="#d7e5dc" />
        <polyline points={points.join(' ')} stroke="#477e5e" strokeWidth="3" fill="none" />
        {points.map((point, index) => {
          const [x, y] = point.split(',');
          return (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="5" fill="#477e5e" />
              <text x={x} y={Number(y) - 13} fontSize="11" fill="#345d43" textAnchor="middle">{values[index]}</text>
            </g>
          );
        })}
      </svg>
      <p className="smalltxt">Recorded systolic values. This chart is not an automatic diagnosis.</p>
    </div>
  );
}

function Val({ label, value }) {
  return (
    <div className="v8-item">
      <div className="v8-label">{label}</div>
      <div className="v8-value">{value || 'Not recorded'}</div>
    </div>
  );
}

export function DoctorTodayPage() {
  const { db, act, pn } = useDoctorPortal();
  const tasks = db.tasks.filter((item) => item.role === 'doctor' && item.status === 'Open');
  const next = db.visits.find((item) => item.service === 'digital' && item.doctorConfirmed);
  return (
    <>
      <Head
        title="Good morning, Dr. Okafor"
        desc="Start by choosing a service, or open the next task that needs your attention."
        action={<><PBtn label="Set my availability" onClick={() => act('nav', 'availability')} /><PBtn label="Open Medical Records" cls="primary" onClick={() => act('nav', 'medical')} /></>}
      />
      <div className="grid g3">
        {['family', 'executive', 'digital'].map((key) => {
          const count = db.visits.filter((visit) => visit.service === key && ['Confirmed', 'Assigned', 'Doctor confirmation pending'].includes(visit.status)).length;
          return (
            <div className={`servicecard ${key}`} key={key}>
              <span className="l">{key === 'family' ? 'HOME CARE' : key === 'executive' ? 'PERSONAL CARE' : 'ONLINE DOCTORS'}</span>
              <h2>{SERVICES[key]}</h2>
              <p>{key === 'family' ? 'Home nursing, doctor reviews and family follow-ups' : key === 'executive' ? 'Private health assessments, office visits and clinical follow-ups' : 'One-time online doctor consultations'}</p>
              <div className="bottom">
                <div><b style={{ fontSize: 21 }}>{count}</b><span className="smalltxt"> appointments</span></div>
                <PBtn label={key === 'digital' ? 'Open online consultations' : 'Open service'} cls={key === 'digital' ? 'blue' : ''} onClick={() => act('nav', key)} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid split" style={{ marginTop: 18 }}>
        <div className="card">
          <div className="row spread"><h2>What needs your attention?</h2><span className="pill warn">{tasks.length} clinical tasks</span></div>
          {tasks.map((task) => <PRow key={task.id} title={task.title} desc={`${pn(task.patientId)} · ${task.due}`} marker="red" action={<PBtn label="Review" cls="small" onClick={() => act('open', `task:${task.id}`)} />} />)}
          {db.reports.filter((report) => report.doctorReview === 'Needs review').map((report) => <PRow key={report.id} title={`Nurse report · ${pn(report.patientId)}`} desc={report.observations} action={<PBtn label="Review" cls="small" onClick={() => act('open', `report:${report.id}`)} />} />)}
          {!tasks.length && !db.reports.some((report) => report.doctorReview === 'Needs review') ? <p className="smalltxt">All your tasks are reviewed.</p> : null}
        </div>
        <div className="card">
          <h2>Online consultation</h2>
          {next ? (
            <>
              <PNotice>{pn(next.patientId)} · {next.date}</PNotice>
              <div className="row" style={{ marginTop: 12 }}><PBtn label="Open online consultation room" cls="blue" onClick={() => act('open', `room:${next.id}`)} /></div>
            </>
          ) : <p className="smalltxt">No confirmed online consultation yet. Confirm a proposed time first.</p>}
          <div className="divider" />
          <h2>How this Doctor workspace works</h2>
          <PSteps items={[['Choose a service', 'Family, Executive or Digital', true], ['Open the patient or appointment', 'Only assigned clinical work', true], ['Document and follow up', 'Coordinator handles arrangements', false]]} />
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="row spread"><h2>Follow-ups that must be completed</h2><span className="pill warn">{tasks.length} open</span></div>
        {db.tasks.filter((item) => item.role === 'doctor').map((task) => <PRow key={task.id} title={task.title} desc={`${pn(task.patientId)} · ${task.due} · ${task.status}`} action={<PBtn label="Open" cls="small" onClick={() => act('open', `task:${task.id}`)} />} />)}
      </div>
    </>
  );
}

export function DoctorServicePage({ service }) {
  const { db, ui, act, pn, patients } = useDoctorPortal();
  const servicePatients = patients.filter((patient) => (patient.service || []).includes(service));
  const visits = db.visits.filter((visit) => visit.service === service);
  const tasks = db.tasks.filter((item) => item.role === 'doctor' && item.status === 'Open' && (personById(db, item.patientId)?.service || []).includes(service));
  const tab = ui.serviceTab || 'overview';

  if (service === 'digital') {
    return (
      <>
        <Head title={serviceName(service)} desc="One-time online doctor consultations. Booking confirms the final appointment." action={<PBtn label="Open availability" cls="blue" onClick={() => act('nav', 'availability')} />} />
        <div className="servicehero digital">
          <div>
            <small>SERVICE 03 · ONLINE DOCTOR VISITS</small>
            <h1>Digital Consultation</h1>
            <p>Open a confirmed appointment, then enter the consultation room.</p>
          </div>
          <PService service="digital" />
        </div>
        <div className="grid split">
          <div className="card">
            <h2>Online consultations</h2>
            {visits.map((visit) => (
              <PRow
                key={visit.id}
                title={pn(visit.patientId)}
                desc={`${visit.date} · ${visit.status}`}
                action={visit.doctorConfirmed
                  ? <PBtn label="Enter room" cls="blue small" onClick={() => act('open', `room:${visit.id}`)} />
                  : <PBtn label="Review time" cls="small" onClick={() => act('open', `visit:${visit.id}`)} />}
              />
            ))}
          </div>
          <div className="card">
            <h2>How online booking works</h2>
            <PSteps items={[['Patient requests a consultation', 'Booking team receives the request', true], ['Doctor accepts a suitable time', 'Check availability', false], ['Booking confirms the appointment', 'No payment details appear to doctors', false], ['Doctor opens the consultation room', 'Write and sign the note afterward', false]]} />
          </div>
        </div>
        <div className="card" style={{ marginTop: 15 }}>
          <h2>All digital bookings</h2>
          <AppointmentTable visits={visits} />
        </div>
      </>
    );
  }

  return (
    <>
      <Head title={serviceName(service)} desc="Clinical work for this service. Private prices stay outside the doctor workspace." action={<PBtn label="View appointments" onClick={() => act('nav', 'appointments')} />} />
      <div className={`servicehero ${service}`}>
        <div>
          <small>{service === 'family' ? 'SERVICE 01 · HOME NURSING' : 'SERVICE 02 · PRIVATE EXECUTIVE CARE'}</small>
          <h1>{serviceName(service)}</h1>
          <p>{service === 'family' ? 'Home nursing, doctor reviews and family follow-ups.' : 'Private health assessments, office visits and clinical follow-ups.'}</p>
        </div>
        <PService service={service} />
      </div>
      <div className="tabs">
        {SERVICE_TABS.map(([id, label]) => <button key={id} className={`tab ${tab === id ? 'on' : ''}`} onClick={() => act('serviceTab', id)}>{label}</button>)}
      </div>
      {tab === 'appointments' ? <div className="card"><AppointmentTable visits={visits} /></div> : null}
      {tab === 'reports' ? (
        <div className="card">
          {db.reports.filter((report) => (personById(db, report.patientId)?.service || []).includes(service)).map((report) => (
            <PRow key={report.id} title={pn(report.patientId)} desc={report.observations} action={<><PBadge>{report.doctorReview}</PBadge><PBtn label="Read report" cls="small" onClick={() => act('open', `report:${report.id}`)} /></>} />
          )) || null}
          {!db.reports.some((report) => (personById(db, report.patientId)?.service || []).includes(service)) ? <p className="smalltxt">No nurse reports in this service.</p> : null}
        </div>
      ) : null}
      {tab === 'plans' ? (
        <div className="grid g2">
          {servicePatients.map((patient) => {
            const plan = db.plans.find((item) => item.patientId === patient.id && item.service === service);
            return (
              <div className="card" key={patient.id}>
                <div className="row spread"><h2>{patient.name}</h2><PService service={service} /></div>
                <p className="smalltxt">Clinical plan only. Monthly price and contract stay in the coordinator and finance system.</p>
                <PNotice>{plan?.scope || patient.treatment}</PNotice>
                <div className="row" style={{ marginTop: 12 }}>
                  {plan ? <PBtn label="Open clinical plan" cls="small" onClick={() => act('open', `plan:${plan.id}`)} /> : null}
                  <PBtn label="Medical record" cls="primary small" onClick={() => act('recordPatient', patient.id)} />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
      {tab === 'overview' ? (
        <>
          <div className="grid split">
            <div className="card">
              <h2>Patients in {serviceName(service)}</h2>
              {servicePatients.map((patient) => (
                <PRow
                  key={patient.id}
                  title={patient.name}
                  desc={`${patient.treatment} · ${patient.location}`}
                  action={<PBtn label="Open record" cls="small" onClick={() => act('recordPatient', patient.id)} />}
                />
              ))}
            </div>
            <div className="card">
              <h2>Clinical work to review</h2>
              {tasks.map((task) => <PRow key={task.id} title={task.title} desc={pn(task.patientId)} action={<PBtn label="Open" cls="small" onClick={() => act('open', `task:${task.id}`)} />} />)}
              {!tasks.length ? <p className="smalltxt">Nothing waiting for review.</p> : null}
              <div className="divider" />
              <PSteps items={[['Doctor reviews clinical needs', 'Diagnosis and treatment stay with clinical staff', true], ['Care Coordinator arranges follow-up', 'Visits and family contact are handled outside this screen', false]]} />
            </div>
          </div>
          <div className="card" style={{ marginTop: 15 }}>
            <h2>Scheduled {serviceName(service)} appointments</h2>
            <AppointmentTable visits={visits} />
          </div>
        </>
      ) : null}
    </>
  );
}

export function DoctorAppointmentsPage() {
  const { db, ui, act } = useDoctorPortal();
  const list = db.visits
    .filter((visit) => ui.filter === 'all' || visit.service === ui.filter)
    .filter((visit) => visit.staff === 'okafor' || personById(db, visit.patientId)?.doctorId === 'okafor' || visit.service === 'digital');
  return (
    <>
      <Head title="Appointments" desc="All services appear here, clearly labelled. Select a service to see only its appointments." action={<PBtn label="Change availability" onClick={() => act('nav', 'availability')} />} />
      <PFilters value={ui.filter} onChange={(value) => act('filter', value)} />
      <div className="card"><AppointmentTable visits={list} /></div>
      <div style={{ marginTop: 14 }}><PNotice>The doctor accepts or declines proposed times. The Booking team manages final confirmation. No payment statuses are shown in this Doctor workspace.</PNotice></div>
    </>
  );
}

export function DoctorAvailabilityPage() {
  const { db, ui, act } = useDoctorPortal();
  const kind = ui.availabilityType || 'video';
  const slots = db.doctorSlots || { video: {}, visit: {} };
  const timeOff = db.availability?.okafor?.timeOff || [];
  return (
    <>
      <Head title="My Availability" desc="Choose the times you are available. The Booking team uses these times to arrange appointments." action={<PBtn label="Digital Consultation" cls="blue" onClick={() => act('nav', 'digital')} />} />
      <div className="grid split">
        <div className="card">
          <div className="row spread">
            <div>
              <h2>Week of 21–27 December 2026</h2>
              <p className="smalltxt">Tap a time slot to mark it available or unavailable. Ethiopia time (EAT).</p>
            </div>
            <span className="pill ok">Weekly schedule</span>
          </div>
          <div className="tabs">
            <button className={`tab ${kind === 'video' ? 'on' : ''}`} onClick={() => act('availabilityKind', 'video')}>Video consultations</button>
            <button className={`tab ${kind === 'visit' ? 'on' : ''}`} onClick={() => act('availabilityKind', 'visit')}>Home / office visits</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <div className="availability">
              <div className="avh">TIME</div>
              {AV_DATES.map((date) => {
                const label = fmtDay(date).split(' ');
                return <div className="avh" key={date}><b>{label[0]}</b>{label.slice(1).join(' ')}</div>;
              })}
              {AV_TIMES.map((time) => (
                <div key={time} style={{ display: 'contents' }}>
                  <div className="avtime">{time} EAT</div>
                  {AV_DATES.map((date) => {
                    const booked = db.visits.some((visit) => (visit.dueDate || visitToDate(visit.date)) === date && String(visit.date).includes(time) && ['Confirmed', 'Assigned', 'In progress'].includes(visit.status));
                    const on = Boolean(slots[kind]?.[`${date}|${time}`]);
                    return (
                      <button key={`${date}-${time}`} className={`avslot ${booked ? 'booked' : on ? 'yes' : ''}`} disabled={booked} onClick={() => act('slot', `${kind}|${date}|${time}`)}>
                        {booked ? 'Booked' : on ? 'Available' : 'Unavailable'}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <p className="smalltxt">Green = available · Grey = unavailable · Blue = already booked</p>
        </div>
        <div className="card">
          <h2>What this means</h2>
          <PSteps items={[['You set available times', 'Video and in-person availability are separate', true], ['Booking Officer checks the schedule', 'They offer real available times', false], ['You accept a proposed time if needed', 'A proposed time is not a confirmed booking', false]]} />
          <div className="divider" />
          <h2>Time off</h2>
          {timeOff.length ? timeOff.map((item) => <PKV key={item} label="Unavailable">{item}</PKV>) : <p className="smalltxt">No time off recorded.</p>}
        </div>
      </div>
    </>
  );
}

export function DoctorPatientsPage() {
  const { ui, act, patients } = useDoctorPortal();
  const list = patients.filter((patient) => (ui.filter === 'all' || (patient.service || []).includes(ui.filter)) && matches(ui.search, patient.name, patient.id, patient.location, patient.treatment, (patient.diagnoses || []).map((item) => item.name).join(' ')));
  return (
    <>
      <Head title="My Patients" desc="Open a patient to see age, diagnoses, medicines, care plan and full clinical history." />
      <PFilters value={ui.filter} onChange={(value) => act('filter', value)} />
      <div className="card">
        <PSearch value={ui.search} onChange={(value) => act('search', value)} placeholder="Search patient, diagnosis or service..." />
        <PTable
          headers={['Patient', 'Age', 'Service', 'Diagnosis / clinical status', 'Action']}
          rows={list.map((patient) => (
            <tr key={patient.id}>
              <td><b>{patient.name}</b><small>{patient.id}</small></td>
              <td>{patient.age || '—'}</td>
              <td>{(patient.service || []).map((service) => <PService key={service} service={service} />)}</td>
              <td>{patient.diagnoses?.[0]?.name || 'No verified diagnosis on file'}<small>{patient.treatment}</small></td>
              <td><PBtn label="Open patient profile" cls="primary small" onClick={() => act('recordPatient', patient.id)} /></td>
            </tr>
          ))}
        />
      </div>
    </>
  );
}

export function DoctorMedicalPage() {
  const { db, ui, act, patients } = useDoctorPortal();
  const patient = personById(db, ui.focusPatient) || patients[0];
  if (!patient) return <Head title="Medical Records" desc="No assigned patients." />;
  const section = ui.patientSection || 'overview';
  return (
    <>
      <Head title="Patient Profile" desc="The complete clinical picture in one place. Diagnosis and medications are separate from booking, billing and customer care agreements." />
      <div className="patientstrip">
        <b>Patient:</b>
        <select className="roleSelect" value={patient.id} onChange={(event) => act('focusPatient', event.target.value)}>
          {patients.map((item) => <option key={item.id} value={item.id}>{item.name} · {serviceName((item.service || [])[0])}</option>)}
        </select>
        <PBtn label="Back to patient list" onClick={() => act('nav', 'patients')} />
      </div>
      <div className="card v8-charthead">
        <div className="row spread">
          <div>
            <div className="eyebrow">ONE PATIENT · ONE CLINICAL RECORD</div>
            <h2 style={{ fontSize: 24, margin: '6px 0' }}>{patient.name}</h2>
            <p className="smalltxt">Patient ID {patient.id} · {patient.location}</p>
          </div>
          <div>{(patient.service || []).map((service) => <PService key={service} service={service} />)}</div>
        </div>
        <div className="v8-demographics">
          <Val label="Date of birth" value={patient.dob} />
          <Val label="Age" value={`${patient.age || '—'} years`} />
          <Val label="Sex recorded" value={patient.sex} />
          <Val label="Primary doctor" value={staffName(patient.doctorId)} />
          <Val label="Nurse" value={staffName(patient.nurseId)} />
          <Val label="Care Coordinator" value="Linda Parker" />
        </div>
        <div className="v8-safety"><b>Check before clinical decisions</b><span>Diagnosis, allergies and medicine history must be confirmed from reliable sources before patient care.</span></div>
      </div>
      <div className="v8-sectiontabs">
        {MEDICAL_TABS.map(([id, label]) => <button key={id} className={`v8-sectiontab ${section === id ? 'current' : ''}`} onClick={() => act('patientSection', id)}>{label}</button>)}
      </div>
      {section === 'overview' ? <DoctorOverview patient={patient} db={db} act={act} /> : null}
      {section === 'diagnoses' ? (
        <div className="card">
          <h2>Diagnoses & medical conditions</h2>
          <p className="smalltxt">Keep the diagnosis separate from the reason for requesting care.</p>
          {(patient.diagnoses || []).map((item) => (
            <div className="v8-condition" key={item.name}>
              <div><b>{item.name}</b><p className="smalltxt">{item.status}</p></div>
              <PBadge>{item.status}</PBadge>
            </div>
          ))}
          {!(patient.diagnoses || []).length ? <div className="v8-empty"><b>No verified diagnosis documented.</b><p>A care request is not automatically a medical diagnosis.</p></div> : null}
          <div style={{ marginTop: 14 }}><PNotice><b>Reason for receiving care</b><p>{patient.treatment}</p></PNotice></div>
        </div>
      ) : null}
      {section === 'medications' ? (
        <div className="card">
          <h2>Current medications</h2>
          {(patient.medications || []).length ? (
            <PTable headers={['Medication', 'Dose', 'Schedule']} rows={patient.medications.map((item) => (
              <tr key={item.name}><td><b>{item.name}</b></td><td>{item.dose}</td><td>{item.schedule}</td></tr>
            ))} />
          ) : <div className="v8-empty"><b>No current medication list on file.</b></div>}
          <div className="row" style={{ marginTop: 12 }}><PBtn label="Go to Prescriptions" onClick={() => act('nav', 'prescriptions')} /></div>
        </div>
      ) : null}
      {section === 'treatment' ? (
        <div className="grid g2">
          <div className="card">
            <h2>Current treatment and nursing care</h2>
            <div className="v8-treatment">
              <b>{patient.treatment}</b>
              <Val label="Responsible" value={`${staffName(patient.nurseId)} / ${staffName(patient.doctorId)}`} />
            </div>
          </div>
          <div className="card">
            <h2>Clinical care plans</h2>
            {db.plans.filter((item) => item.patientId === patient.id).map((plan) => (
              <div className="v8-treatment" key={plan.id}>
                <b>{plan.id}</b>
                <p className="smalltxt">{plan.scope}</p>
                <PBadge>{plan.clinical ? 'Approved' : 'Pending'}</PBadge>
                <div className="row" style={{ marginTop: 9 }}><PBtn label="Review clinical plan" cls="small" onClick={() => act('open', `plan:${plan.id}`)} /></div>
              </div>
            ))}
            {!db.plans.some((item) => item.patientId === patient.id) ? <p className="smalltxt">No clinical plan on file.</p> : null}
            <div style={{ marginTop: 12 }}><PNotice>Monthly pricing belongs to Finance, not the clinical treatment plan.</PNotice></div>
          </div>
        </div>
      ) : null}
      {section === 'history' ? (
        <>
          <div className="grid g2">
            <div className="card">
              <h2>Patient information</h2>
              <Val label="Date of birth" value={patient.dob} />
              <Val label="Age" value={`${patient.age} years`} />
              <Val label="Sex recorded" value={patient.sex} />
              <Val label="City" value={patient.location} />
              <Val label="Doctor" value={staffName(patient.doctorId)} />
              <Val label="Nurse" value={staffName(patient.nurseId)} />
            </div>
            <div className="card">
              <h2>Medical & personal history</h2>
              <Val label="History" value={patient.history} />
              <Val label="Current concern" value={patient.risks} />
              <div className="v8-safety"><b>Allergy status</b><span>{patient.allergies}. Do not treat missing allergy data as “no known allergies.”</span></div>
            </div>
          </div>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>Family access and payer are separate</h3>
            {(patient.family || []).map((item) => (
              <div key={item.name} style={{ margin: '12px 0', padding: '10px 0', borderBottom: '1px solid #e9eee9' }}>
                <b>{item.name} · {item.relationship}</b>
                <div className="smalltxt">{item.country} · {item.contact}</div>
                <div style={{ margin: '8px 0' }}><PBadge>{item.permission}</PBadge> <small>{item.access}</small></div>
              </div>
            ))}
            {!(patient.family || []).length ? <p className="smalltxt">No family contacts recorded.</p> : null}
            <PNotice>A payer does not automatically receive medical reports. Access requires verified permission and the appropriate scope.</PNotice>
          </div>
        </>
      ) : null}
      {section === 'clinical' ? <DoctorClinicalRecords patient={patient} db={db} ui={ui} act={act} /> : null}
      <div style={{ marginTop: 16 }}><PNotice>Real patient records require identity verification, role-based access and a clear audit history.</PNotice></div>
    </>
  );
}

function DoctorOverview({ patient, db, act }) {
  const vital = db.vitals.filter((item) => item.patientId === patient.id).slice(-1)[0];
  const reports = db.reports.filter((item) => item.patientId === patient.id);
  return (
    <div className="grid g2">
      <div className="card v8-info-card">
        <div className="row spread"><h2>Diagnoses / conditions</h2><PBtn label="View all" cls="small" onClick={() => act('patientSection', 'diagnoses')} /></div>
        {(patient.diagnoses || []).map((item) => <div className="v8-feature" key={item.name}><b>{item.name}</b><p className="smalltxt">{item.status}</p></div>)}
        {!(patient.diagnoses || []).length ? <p className="smalltxt">No verified diagnosis entered.</p> : null}
      </div>
      <div className="card v8-info-card">
        <div className="row spread"><h2>Current medications</h2><PBtn label="View list" cls="small" onClick={() => act('patientSection', 'medications')} /></div>
        {(patient.medications || []).map((item) => <div className="v8-feature" key={item.name}><b>{item.name}</b><p className="smalltxt">{item.dose} · {item.schedule}</p></div>)}
        {!(patient.medications || []).length ? <p className="smalltxt">No verified medication list.</p> : null}
      </div>
      <div className="card v8-info-card">
        <div className="row spread"><h2>Treatment & care</h2><PBtn label="View care" cls="small" onClick={() => act('patientSection', 'treatment')} /></div>
        <div className="v8-feature"><b>{patient.treatment}</b></div>
      </div>
      <div className="card v8-info-card">
        <div className="row spread"><h2>Allergies & medical history</h2><PBtn label="View history" cls="small" onClick={() => act('patientSection', 'history')} /></div>
        <div className="v8-feature"><b>{patient.allergies}</b><p className="smalltxt">{patient.history}</p></div>
      </div>
      <div className="card v8-info-card">
        <div className="row spread"><h2>Latest vital signs</h2><PBtn label="All readings" cls="small" onClick={() => act('patientSection', 'clinical')} /></div>
        {vital ? <><Val label={vital.type} value={`${vital.value} ${vital.unit}`} /><Val label="Recorded" value={`${vital.date} · ${vital.by}`} /></> : <p className="smalltxt">No vital signs recorded yet.</p>}
      </div>
      <div className="card v8-info-card">
        <div className="row spread"><h2>Reports & follow-ups</h2><PBtn label="Nurse reports" cls="small" onClick={() => act('nav', 'reports')} /></div>
        {reports[0] ? <><p><b>{reports[0].id}</b></p><p className="smalltxt">{reports[0].observations}</p></> : <p className="smalltxt">No nursing documentation yet.</p>}
      </div>
    </div>
  );
}

function DoctorClinicalRecords({ patient, db, ui, act }) {
  const docs = medicalDocs(db, [patient]).filter((item) => (
    (ui.recordType === 'all' || item.type === ui.recordType)
  ));
  return (
    <>
      <div style={{ marginBottom: 13 }}><PNotice><b>Original clinical documentation</b><p>Read nurse notes, measurements and signed consultation notes. A doctor adds a separate clinical decision rather than changing the nurse’s original report.</p></PNotice></div>
      <div className="tabs">
        {RECORD_TYPES.map((type) => <button key={type} className={`tab ${ui.recordType === type ? 'on' : ''}`} onClick={() => act('recordType', type)}>{type === 'all' ? 'All documents' : type}</button>)}
      </div>
      <div className="grid split">
        <div className="card">
          <h2>Vital signs over time</h2>
          <PTable headers={['Date', 'Type', 'Value', 'Recorded by']} rows={db.vitals.filter((item) => item.patientId === patient.id).map((item) => (
            <tr key={`${item.date}-${item.type}`}><td>{item.date}</td><td>{item.type}</td><td>{item.value} {item.unit}</td><td>{item.by}</td></tr>
          ))} />
        </div>
        <div className="card">
          <h2>Blood pressure trend</h2>
          <BpTrend patientId={patient.id} db={db} />
        </div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h2>Clinical documents</h2>
        <PTable headers={['Document', 'Date', 'Clinician', 'Review status', 'Action']} rows={docs.map((item, index) => (
          <tr key={`${item.id}-${index}`}>
            <td>{item.type}<small>{item.title}</small></td>
            <td>{item.date}</td>
            <td>{item.clinician}</td>
            <td><PBadge>{item.status}</PBadge></td>
            <td>
              {item.action === 'report' ? <PBtn label="Open report" cls="small" onClick={() => act('open', `report:${item.id}`)} /> : null}
              {item.action === 'note' ? <PBtn label="Open note" cls="small" onClick={() => act('open', `note:${item.id}`)} /> : null}
              {item.action === 'medical' ? <PBtn label="Open record" cls="small" onClick={() => act('recordPatient', patient.id)} /> : null}
            </td>
          </tr>
        ))} />
      </div>
      {(db.labs || []).filter((item) => item.patientId === patient.id).length ? (
        <div className="card" style={{ marginTop: 14 }}>
          <h2>Lab results</h2>
          {(db.labs || []).filter((item) => item.patientId === patient.id).map((item) => <PRow key={item.id} title={item.name} desc={`${item.date} · ${item.status}`} />)}
        </div>
      ) : null}
    </>
  );
}

export function DoctorReportsPage() {
  const { db, ui, act, pn } = useDoctorPortal();
  const reports = db.reports.filter((item) => ui.filter === 'all' || (personById(db, item.patientId)?.service || []).includes(ui.filter));
  return (
    <>
      <Head title="Nurse Reports" desc="Read what the nurse recorded. If something needs a doctor decision, the report appears here for review." action={<PBtn label="Medical Records" onClick={() => act('nav', 'medical')} />} />
      <PFilters value={ui.filter} onChange={(value) => act('filter', value)} />
      <div className="card">
        <div className="row spread"><h2>Nurse visit documentation</h2><span className="pill warn">{reports.filter((item) => item.doctorReview === 'Needs review').length} awaiting doctor review</span></div>
        {reports.map((report) => (
          <PRow
            key={report.id}
            title={pn(report.patientId)}
            desc={`${report.nurse} · ${report.date} · ${report.observations}`}
            action={<><PBadge>{report.doctorReview}</PBadge><PBtn label="Read report" cls="small" onClick={() => act('open', `report:${report.id}`)} /><PBtn label="Full record" cls="small" onClick={() => act('recordPatient', report.patientId)} /></>}
          />
        ))}
        {!reports.length ? <p className="smalltxt">No reports found.</p> : null}
      </div>
      <div style={{ marginTop: 14 }}><PNotice>Nurses record their own observations. The doctor adds a clinical decision and follow-up, without rewriting the nurse’s original note.</PNotice></div>
    </>
  );
}

export function DoctorNotesPage() {
  const { db, ui, act, pn } = useDoctorPortal();
  const notes = db.notes.filter((item) => ui.filter === 'all' || (personById(db, item.patientId)?.service || []).includes(ui.filter));
  return (
    <>
      <Head title="Clinical Notes" desc="Write and sign a SOAP note after a visit. This is separate from the short update a customer may receive." action={<PBtn label="New clinical note" cls="primary" onClick={() => act('open', 'note:new')} />} />
      <PFilters value={ui.filter} onChange={(value) => act('filter', value)} />
      <div className="card">
        <h2>Notes for my consultations</h2>
        {notes.map((note) => (
          <PRow
            key={note.id}
            title={`${pn(note.patientId)} · ${note.type}`}
            desc={`${note.date} · ${note.doctor}`}
            action={<><PBadge>{note.status}</PBadge><PBtn label={note.status === 'Signed' ? 'View signed note' : 'Write note'} cls="small" onClick={() => act('open', `note:${note.id}`)} /></>}
          />
        ))}
      </div>
      <div style={{ marginTop: 14 }}><PNotice>A signed note stays read-only. Prescriptions and care plans are separate medical actions.</PNotice></div>
    </>
  );
}

export function DoctorRxPage() {
  const { db, ui, act } = useDoctorPortal();
  const eligible = db.patients.filter((patient) => patient.doctorId === 'okafor' || (patient.medications || []).length);
  const patient = personById(db, ui.rxPatient) || eligible[0] || db.patients.find((item) => item.doctorId === 'okafor');
  const history = (db.prescriptions || []).filter((item) => item.patientId === patient?.id);
  if (!patient) return <Head title="Prescriptions" desc="No assigned patients." />;
  return (
    <>
      <Head title="Prescriptions" desc="Select one patient, review allergies and current medicines, then complete the prescription form." action={<PBtn label="Open medical records" cls="primary" onClick={() => act('nav', 'medical')} />} />
      <div className="grid split">
        <div className="stack">
          <div className="card">
            <h2>Patient</h2>
            <label className="field">
              <span>Select patient</span>
              <select value={patient.id} onChange={(event) => act('rxPatient', event.target.value)}>
                {eligible.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.id}</option>)}
              </select>
            </label>
            <PKV label="Allergies">{patient.allergies}</PKV>
            <PKV label="Diagnoses">{(patient.diagnoses || []).map((item) => item.name).join(', ') || 'None confirmed'}</PKV>
            <PKV label="Medications">{(patient.medications || []).map((item) => `${item.name} ${item.dose}`).join(', ') || 'None recorded'}</PKV>
            <PKV label="Current concern">{patient.risks}</PKV>
            <PKV label="Care instructions">{patient.treatment}</PKV>
            <PBtn label="Open medical record" cls="small" onClick={() => act('recordPatient', patient.id)} />
          </div>
          <div className="card">
            <h2>Current recorded orders</h2>
            {(patient.medications || []).map((item) => <PRow key={item.name} title={item.name} desc={`${item.dose} · ${item.schedule}`} />)}
            {!(patient.medications || []).length ? <p>No current medicines recorded.</p> : null}
          </div>
        </div>
        <div className="stack">
          <form
            className="card"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const status = event.nativeEvent.submitter?.value || 'Draft';
              act('savePrescription', JSON.stringify({
                patientId: patient.id,
                drug: data.get('drug'),
                dose: data.get('dose'),
                route: data.get('route'),
                frequency: data.get('frequency'),
                duration: data.get('duration'),
                quantity: data.get('quantity'),
                instructions: data.get('instructions'),
                indication: data.get('indication'),
                allergyCheck: data.get('allergyCheck'),
                status,
              }));
              event.currentTarget.reset();
            }}
          >
            <h2>New prescription for {patient.name}</h2>
            <div className="grid g2">
              <label className="field"><span>Medicine name</span><input name="drug" required placeholder="Amlodipine" /></label>
              <label className="field"><span>Dose</span><input name="dose" required placeholder="5 mg" /></label>
              <label className="field"><span>Route</span><select name="route" defaultValue="Oral">{['Oral', 'Topical', 'Inhaled', 'Injection', 'Other'].map((item) => <option key={item}>{item}</option>)}</select></label>
              <label className="field"><span>Frequency</span><select name="frequency" defaultValue="Once daily">{['Once daily', 'Twice daily', 'Three times daily', 'As needed', 'Weekly'].map((item) => <option key={item}>{item}</option>)}</select></label>
              <label className="field"><span>Duration</span><input name="duration" defaultValue="30 days" /></label>
              <label className="field"><span>Quantity</span><input name="quantity" placeholder="30 tablets" /></label>
            </div>
            <label className="field"><span>Directions / instructions</span><textarea name="instructions" /></label>
            <label className="field"><span>Indication</span><input name="indication" placeholder="Why this medicine is being recorded" /></label>
            <label className="field"><span>Allergy and interaction check</span><select name="allergyCheck" defaultValue="Checked against recorded allergies">{['Checked against recorded allergies', 'Allergies not verified, hold prescribing', 'No allergies recorded, verification needed'].map((item) => <option key={item}>{item}</option>)}</select></label>
            <PNotice tone="warn">This form stores a prescription draft in the clinical record. It is not a legal prescription or pharmacy order.</PNotice>
            <div className="row" style={{ marginTop: 12 }}>
              <button className="btn" type="submit" value="Draft">Save draft</button>
              <button className="btn primary" type="submit" value="Signed">Sign prescription</button>
            </div>
          </form>
          <div className="card">
            <h2>Prescription history</h2>
            <PTable headers={['ID', 'Medicine', 'Directions', 'Status', 'Date']} rows={history.map((item) => (
              <tr key={item.id}><td>{item.id}</td><td>{item.drug} {item.dose}</td><td>{item.frequency} · {item.duration}</td><td><PBadge>{item.status}</PBadge></td><td>{item.date}</td></tr>
            ))} />
          </div>
        </div>
      </div>
    </>
  );
}

export function DoctorPlansPage() {
  const { db, act, pn } = useDoctorPortal();
  const assessments = db.requests.filter((item) => item.assessment === 'Scheduled' || item.assessment === 'Completed');
  const pending = db.plans.filter((item) => !item.clinical);
  const active = db.plans.filter((item) => item.clinical);
  return (
    <>
      <Head title="Clinical care plans" desc="Review assessments, record recommendations, approve clinical scope, request modifications and assign follow-up. Private prices stay outside this clinical decision." action={<PBtn label="Open assessments" cls="primary" onClick={() => act('nav', 'reviews')} />} />
      <div className="grid g4">
        <PMetric title="Assessments to review" value={db.requests.filter((item) => item.assessment === 'Scheduled').length} desc="Clinician findings still needed" />
        <PMetric title="Plans awaiting approval" value={pending.length} desc="Clinical scope not yet approved" />
        <PMetric title="Modification requests" value={db.plans.filter((item) => item.modificationNote).length} desc="Returned for change" />
        <PMetric title="Open clinical follow-ups" value={db.tasks.filter((item) => item.role === 'doctor' && item.status === 'Open').length} desc="Assigned doctor work" />
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <h2>Assessments</h2>
        <PTable headers={['Patient', 'Request', 'Assessment', 'Next step', 'Action']} rows={assessments.map((item) => (
          <tr key={item.id}><td><b>{pn(item.patientId)}</b></td><td>{item.id}</td><td><PBadge>{item.assessment}</PBadge></td><td>{item.next}</td><td><PBtn label={item.assessment === 'Scheduled' ? 'Review assessment' : 'Open request'} cls="small" onClick={() => act('open', `request:${item.id}`)} /></td></tr>
        ))} />
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h2>Care plans needing clinical action</h2>
        <PTable headers={['Patient', 'Service', 'Clinical recommendation', 'Approval', 'Follow-up', 'Action']} rows={pending.concat(active).map((item) => (
          <tr key={item.id}>
            <td><b>{pn(item.patientId)}</b><small>{item.id}</small></td>
            <td><PService service={item.service} /></td>
            <td>{item.clinicalRecommendation || 'No recommendation yet'}</td>
            <td><PBadge>{item.clinical ? 'Approved' : 'Pending'}</PBadge></td>
            <td>{item.clinicalFollowUp || 'None assigned'}</td>
            <td><PBtn label="Open clinical plan" cls="small" onClick={() => act('open', `plan:${item.id}`)} /></td>
          </tr>
        ))} />
      </div>
      <div style={{ marginTop: 14 }}><PNotice>Approving a care plan records clinical scope only. Coordinator, Finance and Operations complete the commercial and readiness steps separately.</PNotice></div>
    </>
  );
}

export function DoctorReviewsPage() {
  const { db, act, pn } = useDoctorPortal();
  const incidents = db.incidents.filter((item) => item.kind === 'Clinical concern' && !item.clinicalReviewed);
  return (
    <>
      <Head title="Clinical Lead Reviews" desc="An additional clinical responsibility for the assigned doctor." />
      <div className="card">
        <h2>Clinical review queue</h2>
        {incidents.map((item) => <PRow key={item.id} title={pn(item.patientId)} desc={item.description} marker="red" action={<PBtn label="Open" cls="small" onClick={() => act('open', `incident:${item.id}`)} />} />)}
        {db.reports.filter((item) => item.doctorReview === 'Needs review').map((item) => <PRow key={item.id} title={pn(item.patientId)} desc={item.vitals} action={<PBtn label="Open" cls="small" onClick={() => act('open', `report:${item.id}`)} />} />)}
        {db.requests.filter((item) => item.assessment === 'Scheduled').map((item) => <PRow key={item.id} title={`Assessment · ${pn(item.patientId)}`} desc="Complete the qualified needs assessment" action={<PBtn label="Open" cls="small" onClick={() => act('open', `request:${item.id}`)} />} />)}
        {db.plans.filter((item) => !item.clinical).map((item) => <PRow key={item.id} title={`Clinical plan · ${pn(item.patientId)}`} desc="Review care scope before proposal release" action={<PBtn label="Open" cls="small" onClick={() => act('open', `plan:${item.id}`)} />} />)}
      </div>
      <div style={{ marginTop: 14 }}><PNotice>Production requires a verified Clinical Lead permission. This workspace is limited to clinical review.</PNotice></div>
    </>
  );
}
