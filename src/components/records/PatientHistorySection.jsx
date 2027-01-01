import { ageV8 } from '../../data.js';
import { useDoctor } from '../../hooks/useDoctor.js';
import { Badge, ValV8 } from '../ui.jsx';

export function PatientHistorySection({ patient, info }) {
  const { S } = useDoctor();
  const authorized = S.recipients[patient.id] || [];
  return (
    <>
      <div className="grid g2">
        <div className="card">
          <h2>Patient information</h2>
          <ValV8 label="Date of birth" value={info.dob || 'Not recorded'} />
          <ValV8 label="Age" value={ageV8(info.dob)} />
          <ValV8 label="Sex recorded" value={info.sex} />
          <ValV8 label="Preferred language" value={info.language} />
          <ValV8 label="City" value={patient.city} />
          <ValV8 label="Doctor" value={info.doctor} />
          <ValV8 label="Patient record opened" value={info.registered} />
        </div>
        <div className="card">
          <h2>Medical & personal history</h2>
          {info.history.map(([k, v]) => <ValV8 key={k} label={k} value={v} />)}
          <div className="v8-safety"><b>Allergy status</b><span>{info.allergy} · {info.allergyVerified}. Do not treat missing allergy data as “no known allergies.”</span></div>
        </div>
      </div>
      <div className="card" style={{ marginTop: 15 }}>
        <h2>Contacts and permission to share updates</h2>
        <p className="smalltxt">A family member or payer is not automatically entitled to the full medical record.</p>
        {authorized.length ? authorized.map((a) => (
          <div className="listrow" key={a.id}>
            <div className="info"><b>{a.name}</b><p>{a.type} · {a.scope}</p></div>
            <Badge type={a.authorized ? 'ok' : 'warn'}>{a.authorized ? 'Authorized for approved updates' : 'Authorization not confirmed'}</Badge>
          </div>
        )) : <p className="smalltxt">No authorized contacts recorded.</p>}
      </div>
    </>
  );
}
