import { useDoctor } from '../hooks/useDoctor.js';
import {
  PATIENT_DETAILS_V8,
  ageV8,
} from '../data.js';
import { Btn, PageHead, ServiceBadge } from '../components/ui.jsx';
import { ServiceFilters } from '../components/common/ServiceFilters.jsx';

export default function PatientsPage() {
  const {
    S,
    act,
    setSearch,
    patients: patientCatalog,
  } = useDoctor();
  const P = patientCatalog;

  const patients = P.filter((p) => (S.filter === 'all' || p.service === S.filter) && (`${p.name} ${p.city} ${p.care} ${((PATIENT_DETAILS_V8[p.id] || PATIENT_DETAILS_V8.P6).diagnoses || []).map((x) => x.name).join(' ')}`.toLowerCase().includes((S.search || '').toLowerCase())));
  return (
    <>
      <PageHead title="My Patients" desc="Open a patient to see their age, diagnoses, medicines, care plan and full clinical history." />
      <ServiceFilters filter={S.filter} act={act} />
      <div className="card">
        <input style={{ width: 'min(420px,100%)', marginBottom: 12 }} className="filter" id="patientSearch" placeholder="Search patient, diagnosis or service..." value={S.search || ''} onChange={(e) => setSearch(e.target.value)} />
        <div className="tablewrap">
          <table className="table">
            <thead>
              <tr><th>PATIENT</th><th>AGE</th><th>SERVICE</th><th>DIAGNOSIS / CLINICAL STATUS</th><th></th></tr>
            </thead>
            <tbody>
              {patients.map((p) => {
                const info = PATIENT_DETAILS_V8[p.id] || PATIENT_DETAILS_V8.P6;
                return (
                  <tr key={p.id}>
                    <td><b>{p.name}</b><small>Patient ID {p.id}</small></td>
                    <td>{ageV8(info.dob)}</td>
                    <td><ServiceBadge service={p.service} /></td>
                    <td>{info.diagnoses[0]?.name || 'No verified diagnosis on file'}<small>{p.care}</small></td>
                    <td><Btn label="Open patient profile" cls="small" onClick={() => act('recordPatient', p.id)} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
