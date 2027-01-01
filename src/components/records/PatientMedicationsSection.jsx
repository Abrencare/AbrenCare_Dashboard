import { useDoctor } from '../../hooks/useDoctor.js';
import { Badge, Btn } from '../ui.jsx';

export function PatientMedicationsSection({ patient, info }) {
  const { S, act } = useDoctor();
  const rx = S.prescriptions.filter((x) => x.pid === patient.id);
  return (
    <>
      <div className="card">
        <h2>Current medications</h2>
        <p className="smalltxt">A medicine list is not the same as a prescription request. Each entry must show when and by whom it was checked.</p>
        {info.medicines.length ? (
          <div className="tablewrap">
            <table className="table">
              <thead><tr><th>MEDICATION</th><th>DOSE</th><th>HOW TAKEN</th><th>VERIFICATION</th></tr></thead>
              <tbody>
                {info.medicines.map((m) => (
                  <tr key={m.name}>
                    <td><b>{m.name}</b><small>{m.notes}</small></td>
                    <td>{m.dose}</td>
                    <td>{m.route} · {m.schedule}</td>
                    <td><Badge type="warn">{m.status}</Badge><small>Last checked: {m.checked}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="v8-empty"><b>No current medication list on file.</b><p>The doctor should ask and verify, not assume the patient takes no medicine.</p></div>}
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <div className="row spread"><h2>Prescriptions and renewal requests</h2><Btn label="Go to Prescriptions" cls="small" onClick={() => act('nav', 'prescriptions')} /></div>
        {rx.length ? rx.map((r) => (
          <div className="listrow" key={r.id}>
            <div className="info"><b>{r.medication} · {r.type}</b><p>{r.strength} · {r.frequency}</p></div>
            <Badge>{r.status}</Badge>
            <Btn label="Review" cls="small" onClick={() => act('openPrescription', r.id)} />
          </div>
        )) : <p className="smalltxt">No prescription or renewal requests for this patient.</p>}
      </div>
    </>
  );
}
