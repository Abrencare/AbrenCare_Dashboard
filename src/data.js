export const KEY = 'abrencare-doctor-patient-v8';

export const SERVICES = {
  family: { name: 'Family Care', symbol: '♥', desc: 'Home nursing, doctor reviews and family follow-ups' },
  executive: { name: 'Executive Health', symbol: '◆', desc: 'Private health assessments, office visits and clinical follow-ups' },
  digital: { name: 'Digital Consultation', symbol: '▣', desc: 'One-time online doctor consultations' },
};

export const P = [
  { id: 'P1', name: 'Almaz Bekele', service: 'family', city: 'Bole, Addis Ababa', care: 'Family nursing care', contact: 'Selam Bekele (daughter in Sweden)', familyAccess: true },
  { id: 'P2', name: 'Ethan Brown', service: 'family', city: 'Bole, Addis Ababa', care: 'Regular medical follow-up', contact: 'Ruth Brown (daughter in UK)', familyAccess: false },
  { id: 'P3', name: 'Noah Wilson', service: 'executive', city: 'Kazanchis, Addis Ababa', care: 'Executive health assessment', contact: 'Patient', familyAccess: false },
  { id: 'P4', name: 'Leah Solomon', service: 'executive', city: 'Bole, Addis Ababa', care: 'Clinical follow-up', contact: 'Patient', familyAccess: false },
  { id: 'P5', name: 'Hana Tesfaye', service: 'digital', city: 'Addis Ababa', care: 'Video consultation', contact: 'Patient', familyAccess: true },
  { id: 'P6', name: 'Daniel Alemu', service: 'digital', city: 'Addis Ababa', care: 'Video consultation request', contact: 'Patient', familyAccess: true },
];

export const AP0 = [
  { id: 'F-101', pid: 'P1', service: 'family', date: '2026-12-07', time: '09:00', type: 'Video, nursing follow-up', status: 'Confirmed', channel: 'Video' },
  { id: 'F-102', pid: 'P2', service: 'family', date: '2026-12-08', time: '10:00', type: 'Medical follow-up', status: 'Confirmed', channel: 'In person' },
  { id: 'E-201', pid: 'P3', service: 'executive', date: '2026-12-07', time: '11:30', type: 'Office health assessment', status: 'Confirmed', channel: 'In person' },
  { id: 'E-202', pid: 'P4', service: 'executive', date: '2026-12-09', time: '16:30', type: 'Executive follow-up', status: 'Time proposed', channel: 'In person' },
  { id: 'D-301', pid: 'P5', service: 'digital', date: '2026-12-07', time: '14:00', type: 'Online doctor consultation', status: 'Confirmed', channel: 'Video' },
  { id: 'D-302', pid: 'P6', service: 'digital', date: '2026-12-08', time: '14:00', type: 'Online doctor consultation', status: 'Time proposed', channel: 'Video' },
];

export const TASKS0 = [
  { id: 'T1', pid: 'P1', service: 'family', title: 'Review nurse observation', detail: 'Sarah Anderson sent a new nursing observation. Decide what follow-up is needed.', status: 'Open', kind: 'nurse' },
  { id: 'T2', pid: 'P3', service: 'executive', title: 'Review executive assessment', detail: 'Review the clinical assessment and document the next step.', status: 'Open', kind: 'executive' },
  { id: 'T3', pid: 'P2', service: 'family', title: 'Check follow-up plan', detail: 'Confirm whether the next medical follow-up is required.', status: 'Open', kind: 'followup' },
];

export const VITALS0 = {
  P1: [
    { date: '2026-11-24', bp: '134/82', pulse: 76, temp: '36.7', spo2: 97, author: 'Sarah Anderson', visit: 'Home nurse visit' },
    { date: '2026-12-01', bp: '138/86', pulse: 78, temp: '36.6', spo2: 97, author: 'Sarah Anderson', visit: 'Home nurse visit' },
    { date: '2026-12-05', bp: '142/88', pulse: 80, temp: '36.8', spo2: 98, author: 'Sarah Anderson', visit: 'Home nurse visit' },
  ],
  P2: [{ date: '2026-12-01', bp: '126/78', pulse: 72, temp: '36.5', spo2: 98, author: 'Sarah Anderson', visit: 'Home nurse visit' }],
  P3: [{ date: '2026-12-03', bp: '128/80', pulse: 74, temp: '36.6', spo2: 98, author: 'Selam Tesfaye', visit: 'Office assessment' }],
  P4: [],
  P5: [],
  P6: [],
};

export const NURSE_REPORTS0 = [
  { id: 'NR-801', pid: 'P1', service: 'family', date: '2026-12-05', time: '08:35', author: 'Sarah Anderson, RN', type: 'Home nursing visit', observations: 'Patient comfortable during the visit. Mild left-ankle swelling observed. Doctor review requested.', followup: 'Review new observation and decide the next clinical step.', status: 'Needs doctor review', taskId: 'T1' },
  { id: 'NR-802', pid: 'P2', service: 'family', date: '2026-12-01', time: '10:15', author: 'Sarah Anderson, RN', type: 'Home nursing follow-up', observations: 'Routine follow-up visit completed. No new concerns reported during the visit.', followup: 'Continue the previously agreed follow-up plan.', status: 'Documented', taskId: null },
  { id: 'NR-803', pid: 'P3', service: 'executive', date: '2026-12-03', time: '11:00', author: 'Selam Tesfaye, RN', type: 'Executive office assessment', observations: 'Routine assessment completed. Physician review of assessment findings requested.', followup: 'Review the assessment and advise on follow-up.', status: 'Needs doctor review', taskId: 'T2' },
];

export const PRESCRIPTIONS0 = [
  { id: 'RX-1001', pid: 'P2', service: 'family', type: 'Renewal request', medication: 'Amlodipine', strength: '10 mg', frequency: 'Once daily', status: 'Needs doctor review', author: 'Patient request', date: '2026-12-05', signedBy: null },
  { id: 'RX-1002', pid: 'P3', service: 'executive', type: 'Medication review', medication: 'Atorvastatin', strength: '5 mg', frequency: 'Once daily', status: 'Draft', author: 'Dr. Samuel Okafor', date: '2026-12-03', signedBy: null },
];

export const CLINICAL_PLANS0 = [
  { id: 'PLAN-101', pid: 'P1', service: 'family', title: 'Nursing monitoring and medical follow-up', goals: 'Maintain planned observations and respond to meaningful changes.', instructions: 'Nurse documents observations during assigned visits and refers new concerns to the doctor.', followup: 'Doctor to review the newly submitted nursing observation.', status: 'Review needed', author: 'Care team', updated: '2026-12-05' },
  { id: 'PLAN-102', pid: 'P3', service: 'executive', title: 'Executive clinical follow-up', goals: 'Review the initial assessment and agree clinically appropriate follow-up.', instructions: 'Arrange an authorized doctor assessment and document agreed care actions.', followup: 'Doctor review pending.', status: 'Draft', author: 'Care team', updated: '2026-12-03' },
];

export const LABS0 = [
  { id: 'LAB-01', pid: 'P1', name: 'Blood test', date: '2026-12-02', status: 'Awaiting clinician review', author: 'External laboratory' },
  { id: 'LAB-02', pid: 'P3', name: 'Laboratory result', date: '2026-12-01', status: 'Received', author: 'External laboratory' },
];

export const AV_DATES = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'];
export const AV_TIMES = ['09:00', '11:30', '14:00', '16:30'];

export const RECIPIENTS_V7 = {
  P1: [{ id: 'selam', name: 'Selam Bekele', type: 'Daughter, Sweden', authorized: true, scope: 'Approved care updates', verified: '2026-11-20' }],
  P2: [{ id: 'ruth', name: 'Ruth Brown', type: 'Daughter, UK', authorized: false, scope: 'Pending authorization', verified: '' }],
  P3: [{ id: 'noah', name: 'Noah Wilson', type: 'Patient', authorized: true, scope: 'Own consultation summaries', verified: '2026-11-28' }],
  P4: [{ id: 'leah', name: 'Leah Solomon', type: 'Patient', authorized: true, scope: 'Own consultation summaries', verified: '2026-11-28' }],
  P5: [{ id: 'hana', name: 'Hana Tesfaye', type: 'Patient', authorized: true, scope: 'Own consultation summaries', verified: '2026-11-28' }],
  P6: [{ id: 'daniel', name: 'Daniel Alemu', type: 'Patient', authorized: true, scope: 'Own consultation summaries', verified: '2026-11-28' }],
};

export const CONTEXT_V7 = {
  P1: { allergies: 'Not confirmed', medicines: 'Medication list needs checking', history: 'Previous records not yet verified', safety: 'Nurse has reported a change that requires clinical review' },
  P2: { allergies: 'Not documented', medicines: 'Review renewal request against current medicines', history: 'History to confirm at appointment', safety: 'Follow-up requested' },
  P3: { allergies: 'Not documented', medicines: 'Medication list needs checking', history: 'Assessment results awaiting review', safety: 'Office assessment requires a doctor decision' },
  P4: { allergies: 'Not documented', medicines: 'Not verified', history: 'Not documented', safety: 'No flagged concern' },
  P5: { allergies: 'Not yet checked', medicines: 'Ask patient at consultation', history: 'Check before starting', safety: 'Review clinical history and identity' },
  P6: { allergies: 'Not yet checked', medicines: 'Ask patient at consultation', history: 'Check before starting', safety: 'Awaiting booking confirmation' },
};

export const PATIENT_DETAILS_V8 = {
  P1: {
    dob: '1950-06-12', sex: 'Female', language: 'Not confirmed', registered: '2026-11-20', doctor: 'Dr. Samuel Okafor', nurse: 'Sarah Anderson', coordinator: 'Linda Parker',
    diagnoses: [{ name: 'High blood pressure', status: 'Recorded, pending clinical verification', since: '2026-11-20', recorder: 'Dr. Samuel Okafor' }],
    medicines: [{ name: 'Amlodipine', dose: '5 mg', route: 'Oral', schedule: 'Once daily', status: 'Needs reconciliation', checked: 'Not verified', notes: 'Confirm whether this is an active prescription before changing care.' }],
    treatments: [
      { name: 'Regular nurse home observations', responsible: 'Assigned nurse', frequency: 'Weekly, per care plan', status: 'Planned' },
      { name: 'Medical review of nurse observation', responsible: 'Assigned doctor', frequency: 'After clinical concern', status: 'Review needed' },
    ],
    history: [['Past medical history', 'Previous medical records have not been verified'], ['Hospital admissions', 'Not documented'], ['Previous surgery', 'Not documented'], ['Family history', 'Not documented'], ['Lifestyle information', 'Not documented']],
    allergy: 'Allergies NOT confirmed', allergyVerified: 'Never verified',
  },
  P2: {
    dob: '1954-03-07', sex: 'Not recorded', language: 'Not recorded', registered: '2026-11-22', doctor: 'Dr. Samuel Okafor', nurse: 'Sarah Anderson', coordinator: 'Linda Parker',
    diagnoses: [],
    medicines: [{ name: 'Amlodipine', dose: '10 mg', route: 'Not recorded', schedule: 'Once daily', status: 'Renewal requested, not verified', checked: 'Not reconciled', notes: 'Existing renewal request is not proof of active use.' }],
    treatments: [{ name: 'Regular medical follow-up', responsible: 'Doctor and Coordinator', frequency: 'To arrange', status: 'Follow-up requested' }],
    history: [['Past medical history', 'To confirm with patient'], ['Hospital admissions', 'Not documented'], ['Previous surgery', 'Not documented'], ['Family history', 'Not documented'], ['Lifestyle information', 'Not documented']],
    allergy: 'Not documented', allergyVerified: 'Not verified',
  },
  P3: {
    dob: '1979-09-03', sex: 'Not recorded', language: 'Not recorded', registered: '2026-11-28', doctor: 'Dr. Samuel Okafor', nurse: 'Selam Tesfaye', coordinator: 'Linda Parker',
    diagnoses: [],
    medicines: [{ name: 'Atorvastatin', dose: '5 mg', route: 'Not recorded', schedule: 'Once daily', status: 'Draft review only', checked: 'Not verified', notes: 'Draft prescription request, not confirmed as currently taken.' }],
    treatments: [
      { name: 'Executive health assessment', responsible: 'Doctor', frequency: 'Initial assessment', status: 'Clinical review pending' },
      { name: 'Follow-up care plan', responsible: 'Doctor and Coordinator', frequency: 'As agreed after assessment', status: 'Not finalized' },
    ],
    history: [['Past medical history', 'Assessment history requires clinician review'], ['Hospital admissions', 'Not documented'], ['Previous surgery', 'Not documented'], ['Family history', 'Not documented'], ['Lifestyle information', 'Not documented']],
    allergy: 'Not documented', allergyVerified: 'Not verified',
  },
  P4: {
    dob: null, sex: 'Not recorded', language: 'Not recorded', registered: '2026-12-01', doctor: 'Dr. Samuel Okafor', nurse: 'Not assigned', coordinator: 'Linda Parker',
    diagnoses: [], medicines: [],
    treatments: [{ name: 'Clinical follow-up', responsible: 'Doctor', frequency: 'By appointment', status: 'Proposed' }],
    history: [['Past medical history', 'Not documented'], ['Hospital admissions', 'Not documented'], ['Previous surgery', 'Not documented'], ['Family history', 'Not documented'], ['Lifestyle information', 'Not documented']],
    allergy: 'Not checked', allergyVerified: 'Not verified',
  },
  P5: {
    dob: '1988-11-26', sex: 'Not recorded', language: 'Not recorded', registered: '2026-11-28', doctor: 'Dr. Samuel Okafor', nurse: 'Not assigned', coordinator: 'Digital Bookings',
    diagnoses: [], medicines: [],
    treatments: [{ name: 'Online doctor consultation', responsible: 'Dr. Samuel Okafor', frequency: 'One-time appointment', status: 'Confirmed booking' }],
    history: [['Past medical history', 'Check with patient during the video consultation'], ['Hospital admissions', 'Not documented'], ['Previous surgery', 'Not documented'], ['Family history', 'Not documented'], ['Lifestyle information', 'Not documented']],
    allergy: 'Not checked yet', allergyVerified: 'Not verified',
  },
  P6: {
    dob: null, sex: 'Not recorded', language: 'Not recorded', registered: '2026-12-01', doctor: 'To be confirmed', nurse: 'Not assigned', coordinator: 'Digital Bookings',
    diagnoses: [], medicines: [],
    treatments: [{ name: 'Online doctor consultation', responsible: 'Booking and Doctor', frequency: 'Time not confirmed', status: 'Requested' }],
    history: [['Past medical history', 'Not recorded'], ['Hospital admissions', 'Not documented'], ['Previous surgery', 'Not documented'], ['Family history', 'Not documented'], ['Lifestyle information', 'Not documented']],
    allergy: 'Not checked yet', allergyVerified: 'Not verified',
  },
};

export function initial() {
  const av = { video: {}, visit: {} };
  for (const t of ['video', 'visit']) {
    for (const d of AV_DATES) {
      for (const h of AV_TIMES) {
        av[t][d + '|' + h] = ([1, 2, 3, 4, 5].includes(new Date(d + 'T12:00:00').getUTCDay())) && (t === 'video' ? ['09:00', '14:00'].includes(h) : ['11:30', '16:30'].includes(h));
      }
    }
  }
  return {
    page: 'today',
    serviceTab: 'overview',
    availabilityType: 'video',
    navOpen: false,
    filter: 'all',
    search: '',
    lead: false,
    activePatient: 'P1',
    activeAppt: 'D-301',
    phoneService: 'family',
    phoneTab: 'My Care',
    appointments: structuredClone(AP0),
    tasks: structuredClone(TASKS0),
    availability: av,
    notes: {},
    roomStarted: {},
    roomEnded: {},
    roomMic: false,
    roomCam: false,
    nurseReports: structuredClone(NURSE_REPORTS0),
    prescriptions: structuredClone(PRESCRIPTIONS0),
    clinicalPlans: structuredClone(CLINICAL_PLANS0),
    focusPatient: 'P1',
    recordsTab: 'overview',
    patientTab: 'overview',
    patientSection: 'overview',
    reviewHistory: [],
    handoffs: [],
    summaries: [],
    messages: [
      { id: 'm1', person: 'Sarah Anderson, Nurse', body: 'Almaz has an observation needing medical review.', pid: 'P1', at: '5 Dec · 08:35' },
      { id: 'm2', person: 'Linda Parker, Coordinator', body: 'Can you confirm the follow-up plan for Ethan?', pid: 'P2', at: '5 Dec · 09:10' },
    ],
    followups: [{ id: 'FU-001', pid: 'P2', service: 'family', title: 'Confirm medical follow-up', detail: 'Coordinator to arrange the next clinical follow-up and return the outcome to the doctor.', owner: 'Linda Parker', due: '2026-12-09', status: 'Assigned to coordinator', result: '', doctorReview: '', created: '2026-12-05' }],
    preflight: {},
    callIssues: {},
    timeOff: [],
    avRules: { videoDuration: 30, visitDuration: 60, travelBuffer: 30 },
    recipients: structuredClone(RECIPIENTS_V7),
    activity: [],
  };
}

const LEGACY_LABELS = {
  'Sample medicine A': 'Amlodipine',
  'Sample medicine B': 'Atorvastatin',
  'Example Medication A': 'Amlodipine',
  'Example Medication B': 'Atorvastatin',
  'Sample blood test': 'Blood test',
  'Sample lab result': 'Laboratory result',
  'Signed (demo)': 'Signed',
  'Reviewed (demo)': 'Reviewed',
};

function replaceLegacyLabel(value) {
  return LEGACY_LABELS[value] || value;
}

function normalizeStoredState(S) {
  S.prescriptions = (S.prescriptions || []).map((rx) => ({
    ...rx,
    medication: replaceLegacyLabel(rx.medication),
    status: replaceLegacyLabel(rx.status),
  }));
  S.clinicalPlans = (S.clinicalPlans || []).map((plan) => ({
    ...plan,
    status: replaceLegacyLabel(plan.status),
  }));
  return S;
}

export function loadState() {
  let S;
  try {
    S = JSON.parse(localStorage.getItem(KEY)) || initial();
  } catch {
    S = initial();
  }
  if (!S.appointments || !S.availability) S = initial();
  if (!S.nurseReports) S.nurseReports = structuredClone(NURSE_REPORTS0);
  if (!S.prescriptions) S.prescriptions = structuredClone(PRESCRIPTIONS0);
  if (!S.clinicalPlans) S.clinicalPlans = structuredClone(CLINICAL_PLANS0);
  if (!S.focusPatient) S.focusPatient = 'P1';
  if (!S.recordsTab) S.recordsTab = 'overview';
  if (!S.patientTab) S.patientTab = 'overview';
  if (!S.patientSection) S.patientSection = 'overview';
  if (!S.followups) S.followups = [{ id: 'FU-001', pid: 'P2', service: 'family', title: 'Confirm medical follow-up', detail: 'Coordinator to arrange the next clinical follow-up and return the outcome to the doctor.', owner: 'Linda Parker', due: '2026-12-09', status: 'Assigned to coordinator', result: '', doctorReview: '', created: '2026-12-05' }];
  if (!S.preflight) S.preflight = {};
  if (!S.callIssues) S.callIssues = {};
  if (!S.timeOff) S.timeOff = [];
  if (!S.avRules) S.avRules = { videoDuration: 30, visitDuration: 60, travelBuffer: 30 };
  if (!S.recipients) S.recipients = structuredClone(RECIPIENTS_V7);
  if (!S.activity) S.activity = [];
  S = normalizeStoredState(S);
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    /* ignore quota errors */
  }
  return S;
}

export const byId = (id) => P.find((p) => p.id === id);
export const serviceName = (key) => SERVICES[key]?.name || key;

export function fmtDate(d) {
  return new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

export const timeLabel = (t) => t + ' EAT';

export function ageV8(dob) {
  if (!dob) return 'Not recorded';
  const [y, m, d] = dob.split('-').map(Number);
  const reference = [2026, 12, 5];
  return String(reference[0] - y - ((reference[1] < m || (reference[1] === m && reference[2] < d)) ? 1 : 0)) + ' years';
}

export function badgeTone(t, type = '') {
  return type || (/confirmed|completed|signed|reviewed|released|approved|available/i.test(t) ? 'ok' : /proposed|waiting|pending|draft|open|needs/i.test(t) ? 'warn' : /declined|cancelled/i.test(t) ? 'danger' : 'gray');
}

export function pageTitle(page) {
  return page === 'digital' ? 'Digital Consultation'
    : page === 'executive' ? 'Executive Health'
    : page === 'family' ? 'Family Care'
    : page === 'today' ? 'Today'
    : page === 'availability' ? 'My Availability'
    : page === 'appointments' ? 'Appointments'
    : page === 'patients' ? 'Patient Records'
    : page === 'messages' ? 'Care Team Messages'
    : page === 'records' ? 'Medical Records'
    : page === 'reports' ? 'Nurse Reports'
    : page === 'documentation' ? 'Clinical Notes'
    : page === 'prescriptions' ? 'Prescriptions'
    : page === 'plans' ? 'Clinical Care Plans'
    : page === 'lead' ? 'Clinical Reviews'
    : page === 'note' ? 'Settings'
    : 'Settings';
}
