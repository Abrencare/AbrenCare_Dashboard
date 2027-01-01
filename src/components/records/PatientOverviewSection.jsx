import { VITALS0 } from '../../data.js';
import { useDoctor } from '../../hooks/useDoctor.js';
import { Btn, ValV8 } from '../ui.jsx';

export function PatientOverviewSection({ patient, info }) {
  const { S, act } = useDoctor();
  const vitals = VITALS0[patient.id] || [];
  const latest = vitals.at(-1);
  const reports = S.nurseReports.filter((r) => r.pid === patient.id);
  const followups = S.followups.filter((x) => x.pid === patient.id);
  return (
    <>
      <div className="grid g2">
        <div className="card v8-info-card">
          <div className="row spread"><h2>Diagnoses / conditions</h2><Btn label="View all" cls="small" onClick={() => act('patientSectionV8', 'diagnoses')} /></div>
          {info.diagnoses.length ? info.diagnoses.map((d) => <div className="v8-feature" key={d.name}><b>{d.name}</b><p className="smalltxt">{d.status}</p></div>) : <p className="smalltxt">No verified diagnosis entered. The care request is not a diagnosis.</p>}
        </div>
        <div className="card v8-info-card">
          <div className="row spread"><h2>Current medications</h2><Btn label="View list" cls="small" onClick={() => act('patientSectionV8', 'medications')} /></div>
          {info.medicines.length ? info.medicines.map((m) => <div className="v8-feature" key={m.name}><b>{m.name}</b><p className="smalltxt">{m.dose} · {m.schedule} · {m.status}</p></div>) : <p className="smalltxt">No verified medication list. Confirm during clinical review.</p>}
        </div>
        <div className="card v8-info-card">
          <div className="row spread"><h2>Treatment & care</h2><Btn label="View care" cls="small" onClick={() => act('patientSectionV8', 'treatment')} /></div>
          {info.treatments.map((t) => <div className="v8-feature" key={t.name}><b>{t.name}</b><p className="smalltxt">{t.responsible} · {t.status}</p></div>)}
        </div>
        <div className="card v8-info-card">
          <div className="row spread"><h2>Allergies & medical history</h2><Btn label="View history" cls="small" onClick={() => act('patientSectionV8', 'history')} /></div>
          <div className="v8-feature"><b>{info.allergy}</b><p className="smalltxt">{info.allergyVerified}</p></div>
          <p className="smalltxt">{info.history[0][1]}</p>
        </div>
        <div className="card v8-info-card">
          <div className="row spread"><h2>Latest vital signs</h2><Btn label="All readings" cls="small" onClick={() => act('recordsTab', 'vitals')} /></div>
          {latest ? (
            <>
              <ValV8 label="Blood pressure" value={latest.bp + ' mmHg'} />
              <ValV8 label="Pulse" value={latest.pulse + ' bpm'} />
              <ValV8 label="Recorded" value={latest.date + ' · ' + latest.author} />
            </>
          ) : <p className="smalltxt">No vital signs recorded yet.</p>}
        </div>
        <div className="card v8-info-card">
          <div className="row spread"><h2>Reports & follow-ups</h2><Btn label="Nurse reports" cls="small" onClick={() => act('recordsTab', 'nursing')} /></div>
          {reports.length ? (<><p><b>{reports[0].type}</b></p><p className="smalltxt">{reports[0].observations}</p></>) : <p className="smalltxt">No nursing documentation yet.</p>}
          <ValV8 label="Follow-ups" value={followups.filter((x) => x.status !== 'Reviewed by doctor').length + ' awaiting closure'} />
        </div>
      </div>
      <div className="soft" style={{ marginTop: 16 }}>
        <b>Complete patient record</b>
        <p style={{ fontSize: 12 }}>Use the tabs above to see diagnoses, medications, treatment, history and clinical records. Always check missing or unverified information before making clinical decisions.</p>
      </div>
    </>
  );
}
