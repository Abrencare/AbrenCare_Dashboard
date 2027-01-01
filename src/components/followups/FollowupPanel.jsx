import { useDoctor } from '../../hooks/useDoctor.js';
import { Badge } from '../ui.jsx';
import { FollowupCard } from './FollowupCard.jsx';

export function FollowupPanel({ followups, pid = null, bare = false }) {
  const {
    act,
  } = useDoctor();

  const list = pid ? followups.filter((x) => x.pid === pid) : followups;
  const body = (
    <>
      <div className="row spread">
        <div>
          <h2 style={{ margin: 0 }}>Follow-ups that must be completed</h2>
          <p className="smalltxt">A coordinator arranges the work, then the doctor reviews the result.</p>
        </div>
        <Badge type="warn">{list.filter((x) => x.status !== 'Reviewed by doctor').length} open</Badge>
      </div>
      {list.length ? list.map((f) => <FollowupCard key={f.id} followup={f} act={act} />) : <p className="smalltxt">No follow-ups recorded for this patient.</p>}
    </>
  );
  if (bare) return body;
  return <div className="card followup-panel">{body}</div>;
}
