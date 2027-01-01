import { useDoctor } from '../../hooks/useDoctor.js';
import { PATIENT_DETAILS_V8, ageV8 } from '../../data.js';
import { Badge, ServiceBadge, ValV8 } from '../ui.jsx';

export function PatientHeader({ pid }) {
  const {
    patientById,
  } = useDoctor();
  const byId = patientById;

  const p = byId(pid);
  const info = PATIENT_DETAILS_V8[pid] || PATIENT_DETAILS_V8.P6;
  return (
    <div className="card v8-charthead">
      <div className="row spread" style={{ flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div className="eyebrow">ONE PATIENT · ONE CLINICAL RECORD</div>
          <h2 style={{ fontSize: 24, margin: '6px 0' }}>{p.name}</h2>
          <p className="smalltxt">Patient ID {p.id} · {p.city}</p>
        </div>
        <div className="row"><ServiceBadge service={p.service} /><Badge type="gray">Clinical record</Badge></div>
      </div>
      <div className="v8-demographics">
        <ValV8 label="Date of birth" value={info.dob || 'Not recorded'} />
        <ValV8 label="Age" value={ageV8(info.dob)} />
        <ValV8 label="Sex recorded" value={info.sex} />
        <ValV8 label="Primary doctor" value={info.doctor} />
        <ValV8 label="Nurse" value={info.nurse} />
        <ValV8 label="Care Coordinator" value={info.coordinator} />
      </div>
      <div className="v8-safety">
        <b>Check before clinical decisions</b>
        <span>Diagnosis, allergies and medicine history must be confirmed from reliable sources before clinical decisions.</span>
      </div>
    </div>
  );
}
