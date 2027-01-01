import { useDoctor } from '../../hooks/useDoctor.js';
import {
  LABS0,
  VITALS0,
  fmtDate,
} from '../../data.js';
import { Badge, Btn, KeyValue, Metric, MiniVitalTable, TrendChart } from '../ui.jsx';
import { FollowupPanel } from '../followups/FollowupPanel.jsx';
import { ReportList } from '../reports/ReportList.jsx';

export function ClinicalRecords({ pid }) {
  const {
    S,
    act,
    patientById,
  } = useDoctor();
  const byId = patientById;

  const p = byId(pid);
  const reports = S.nurseReports.filter((r) => r.pid === p.id);
  const labs = LABS0.filter((l) => l.pid === p.id);
  const rx = S.prescriptions.filter((r) => r.pid === p.id);
  const plans = S.clinicalPlans.filter((x) => x.pid === p.id);
  const notes = S.appointments.filter((a) => a.pid === p.id);
  const tabs = [['overview', 'Overview'], ['vitals', 'Vital Signs'], ['nursing', 'Nurse Reports'], ['lab', 'Lab Results'], ['consults', 'Consultation Notes'], ['meds', 'Prescriptions'], ['plans', 'Clinical Care Plans']];
  let body = null;
  if (S.recordsTab === 'overview') {
    body = (
      <>
        <div className="grid g3">
          <Metric title="Nurse reports" value={reports.length} desc="Original nursing documentation" />
          <Metric title="Vital sign entries" value={(VITALS0[p.id] || []).length} desc="Measurements recorded over time" />
          <Metric title="Clinical follow-ups" value={S.tasks.filter((t) => t.pid === p.id && t.status === 'Open').length} desc="Doctor action required" />
        </div>
        <div className="grid g2" style={{ marginTop: 15 }}>
          <div className="card">
            <h2>Latest nurse report</h2>
            {reports[0] ? (
              <>
                <p><b>{reports[0].author}</b> · {reports[0].date}</p>
                <p className="smalltxt">{reports[0].observations}</p>
                <Btn label="Open nurse report" cls="small" onClick={() => act('openReport', reports[0].id)} />
              </>
            ) : <p className="smalltxt">No nurse reports yet.</p>}
          </div>
          <div className="card">
            <h2>Latest recorded vital signs</h2>
            {(VITALS0[p.id] || []).length ? <KeyValue label="Blood pressure">{VITALS0[p.id].at(-1).bp} mmHg</KeyValue> : <p className="smalltxt">No entries yet.</p>}
            <Btn label="View vital sign history" cls="small" onClick={() => act('recordsTab', 'vitals')} />
          </div>
        </div>
      </>
    );
  } else if (S.recordsTab === 'vitals') {
    body = (
      <div className="grid split">
        <div className="card"><h2>Vital signs over time</h2><MiniVitalTable vitals={VITALS0[p.id] || []} /></div>
        <div className="card"><h2>Blood pressure trend</h2><TrendChart vitals={VITALS0[p.id] || []} /></div>
      </div>
    );
  } else if (S.recordsTab === 'nursing') body = <ReportList reports={reports} act={act} />;
  else if (S.recordsTab === 'lab') {
    body = (
      <div className="card">
        <h2>Lab results</h2>
        {labs.length ? labs.map((l) => (
          <div className="listrow" key={l.id}>
            <div className="info"><b>{l.name}</b><p>{l.date} · {l.author}</p></div>
            <Badge>{l.status}</Badge>
            <Btn label="Review details" cls="small" onClick={() => act('showLab', l.id)} />
          </div>
        )) : <p className="smalltxt">No lab results available.</p>}
      </div>
    );
  } else if (S.recordsTab === 'consults') {
    body = (
      <div className="card">
        <h2>Clinical consultation notes</h2>
        {notes.length ? notes.map((a) => (
          <div className="listrow" key={a.id}>
            <div className="info"><b>{a.type}</b><p>{fmtDate(a.date)} · {a.time} EAT · {a.status}</p></div>
            <Badge>{S.notes[a.id]?.signed ? 'Signed' : 'Draft / not started'}</Badge>
            <Btn label="Open note" cls="small" onClick={() => act('openNote', a.id)} />
          </div>
        )) : <p className="smalltxt">No consultation notes.</p>}
      </div>
    );
  } else if (S.recordsTab === 'meds') {
    body = (
      <div className="card">
        <h2>Prescriptions and renewals</h2>
        {rx.length ? rx.map((x) => (
          <div className="listrow" key={x.id}>
            <div className="info"><b>{x.type} · {x.medication}</b><p>{x.strength} · {x.date}</p></div>
            <Badge>{x.status}</Badge>
            <Btn label="Open" cls="small" onClick={() => act('openPrescription', x.id)} />
          </div>
        )) : <p className="smalltxt">No prescription records.</p>}
      </div>
    );
  } else {
    body = (
      <div className="card">
        <h2>Clinical care plans</h2>
        {plans.length ? plans.map((x) => (
          <div className="listrow" key={x.id}>
            <div className="info"><b>{x.title}</b><p>{x.followup}</p></div>
            <Badge>{x.status}</Badge>
            <Btn label="Open plan" cls="small" onClick={() => act('openPlan', x.id)} />
          </div>
        )) : <p className="smalltxt">No clinical care plans found.</p>}
      </div>
    );
  }
  return (
    <>
      <div className="soft" style={{ marginBottom: 13 }}>
        <b>Original clinical documentation</b>
        <p style={{ fontSize: 12 }}>Read nurse notes, measurements, lab results and signed consultation notes. A doctor adds a separate clinical decision rather than changing the nurse’s original report.</p>
      </div>
      <div className="tabs v8-record-subtabs">
        {tabs.map(([k, t]) => (
          <button key={k} className={`tab ${S.recordsTab === k ? 'on' : ''}`} onClick={() => act('recordsTab', k)}>{t}</button>
        ))}
      </div>
      {body}
      <div style={{ marginTop: 15 }}><FollowupPanel followups={S.followups} pid={pid} act={act} /></div>
    </>
  );
}
