import { useDoctor } from '../hooks/useDoctor.js';

import { Btn, PageHead } from '../components/ui.jsx';

export default function LeadPage() {
  const {
    act,
  } = useDoctor();

  return (
    <>
      <PageHead title="Clinical Reviews" desc="Extra Clinical Lead responsibility, separate from ordinary doctor permissions." />
      <div className="grid split">
        <div className="card">
          <h2>Needs senior review</h2>
          <div className="listrow">
            <span className="round">✓</span>
            <div className="info"><b>Almaz Bekele · Family Care</b><p>Review whether a complex clinical plan needs additional specialist input.</p></div>
            <Btn label="Open patient" cls="small" onClick={() => act('patient', 'P1')} />
          </div>
          <div className="listrow">
            <span className="round">✓</span>
            <div className="info"><b>Noah Wilson · Executive Health</b><p>Review clinical follow-up quality and assigned ownership.</p></div>
            <Btn label="Open patient" cls="small" onClick={() => act('patient', 'P3')} />
          </div>
        </div>
        <div className="card">
          <h2>What Clinical Lead means</h2>
          <p className="smalltxt">Senior oversight on complex or flagged matters. This does not grant automatic access to every patient's medical record, and does not replace professional scope-of-practice rules.</p>
          <Btn label="Return to Doctor workspace" cls="block" onClick={() => act('switchLead')} />
        </div>
      </div>
    </>
  );
}
