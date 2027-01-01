import { Badge } from '../ui.jsx';

export function PatientDiagnosesSection({ patient, info }) {
  return (
    <div className="card">
      <div className="row spread" style={{ flexWrap: 'wrap' }}>
        <div><h2>Diagnoses & medical conditions</h2><p className="smalltxt">Keep the diagnosis separate from the reason for booking or requesting care.</p></div>
        <Badge>{info.diagnoses.length} {info.diagnoses.length === 1 ? 'diagnosis' : 'diagnoses'}</Badge>
      </div>
      {info.diagnoses.length ? info.diagnoses.map((d) => (
        <div className="v8-condition" key={d.name}>
          <div><b>{d.name}</b><p className="smalltxt">Recorded {d.since} · {d.recorder}</p></div>
          <Badge type="warn">{d.status}</Badge>
        </div>
      )) : <div className="v8-empty"><b>No verified diagnosis documented.</b><p>A care request or prescription request is not automatically a medical diagnosis.</p></div>}
      <div className="soft" style={{ marginTop: 16 }}>
        <b>Reason for receiving care</b>
        <p>{patient.care}</p>
        <p className="smalltxt">The care reason and confirmed diagnosis are different fields.</p>
      </div>
    </div>
  );
}
