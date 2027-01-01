import { useDoctor } from '../hooks/useDoctor.js';

import { Btn, PageHead } from '../components/ui.jsx';
import { ServiceFilters } from '../components/common/ServiceFilters.jsx';
import { ReportList } from '../components/reports/ReportList.jsx';

export default function ReportsPage() {
  const {
    S,
    act,
  } = useDoctor();

  const reports = S.nurseReports.filter((r) => S.filter === 'all' || r.service === S.filter);
  return (
    <>
      <PageHead title="Nurse Reports" desc="Read what the nurse recorded. If something needs a doctor decision, the report appears here for review." action={<Btn label="Medical Records" onClick={() => act('nav', 'records')} />} />
      <ServiceFilters filter={S.filter} act={act} />
      <ReportList reports={reports} act={act} />
      <div className="soft" style={{ marginTop: 14 }}>Nurses record their own observations. The doctor adds a clinical decision and follow-up, without rewriting the nurse’s original note. New urgent concerns must follow AbrenCare’s separate clinical escalation process.</div>
    </>
  );
}
