import { useDoctor } from '../../hooks/useDoctor.js';
import { serviceName } from '../../data.js';
import { Btn } from '../ui.jsx';

export function PatientSelect() {
  const {
    S,
    act,
    setFocus,
    patients: patientCatalog,
  } = useDoctor();
  const P = patientCatalog;

  return (
    <div className="patientstrip">
      <b>Patient:</b>
      <select className="filter" id="recordPatientSelect" style={{ width: 'min(360px,100%)', flex: 1 }} value={S.focusPatient} onChange={(e) => setFocus(e.target.value)}>
        {P.map((p) => <option key={p.id} value={p.id}>{p.name} · {serviceName(p.service)}</option>)}
      </select>
      {' '}
      <Btn label="Back to patient list" cls="small" onClick={() => act('nav', 'patients')} />
    </div>
  );
}
