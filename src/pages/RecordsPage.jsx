import { PATIENT_DETAILS_V8 } from '../data.js';
import { useDoctor } from '../hooks/useDoctor.js';
import { ClinicalRecords } from '../components/records/ClinicalRecords.jsx';
import { PatientDiagnosesSection } from '../components/records/PatientDiagnosesSection.jsx';
import { PatientHeader } from '../components/records/PatientHeader.jsx';
import { PatientHistorySection } from '../components/records/PatientHistorySection.jsx';
import { PatientMedicationsSection } from '../components/records/PatientMedicationsSection.jsx';
import { PatientOverviewSection } from '../components/records/PatientOverviewSection.jsx';
import { PatientSelect } from '../components/records/PatientSelect.jsx';
import { PatientTreatmentSection } from '../components/records/PatientTreatmentSection.jsx';
import { PageHead } from '../components/ui.jsx';

export default function RecordsPage() {
  const { S, act, patients, patientById } = useDoctor();
  const p = patientById(S.focusPatient) || patients[0];
  const info = PATIENT_DETAILS_V8[p.id] || PATIENT_DETAILS_V8.P6;
  const section = S.patientSection || 'overview';
  let content = <ClinicalRecords pid={p.id} />;
  if (section === 'overview') content = <PatientOverviewSection patient={p} info={info} />;
  else if (section === 'diagnoses') content = <PatientDiagnosesSection patient={p} info={info} />;
  else if (section === 'medications') content = <PatientMedicationsSection patient={p} info={info} />;
  else if (section === 'treatment') content = <PatientTreatmentSection patient={p} info={info} />;
  else if (section === 'history') content = <PatientHistorySection patient={p} info={info} />;

  return (
    <>
      <PageHead title="Patient Profile" desc="The complete clinical picture in one place. Diagnosis and medications are separate from booking, billing and customer care agreements." />
      <PatientSelect />
      <PatientHeader pid={p.id} />
      <div className="v8-sectiontabs">
        {[['overview', 'Overview'], ['diagnoses', 'Diagnoses'], ['medications', 'Medications'], ['treatment', 'Treatment & Care'], ['history', 'Medical History'], ['clinical', 'Clinical Records']].map(([key, title]) => (
          <button key={key} className={`v8-sectiontab ${section === key ? 'current' : ''}`} onClick={() => act('patientSectionV8', key)}>{title}</button>
        ))}
      </div>
      {content}
      <div className="soft" style={{ marginTop: 16 }}>Patient records require identity verification, role-based access, safe documentation, clinical signatures and a clear audit history.</div>
    </>
  );
}
