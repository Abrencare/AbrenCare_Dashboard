import { useDoctor } from '../../hooks/useDoctor.js';

export function ServiceFilters({ filter }) {
  const {
    act,
  } = useDoctor();

  return (
    <div className="tabs">
      {[['all', 'All services'], ['family', 'Family Care'], ['executive', 'Executive Health'], ['digital', 'Digital Consultation']].map(([k, l]) => (
        <button key={k} className={`tab ${filter === k ? 'on' : ''}`} onClick={() => act('filter', k)}>{l}</button>
      ))}
    </div>
  );
}
