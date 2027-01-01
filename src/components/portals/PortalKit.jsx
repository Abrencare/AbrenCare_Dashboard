import { badgeTone, money, serviceName } from '../../platform/helpers.js';

export function PortalHead({ eyebrow, title, desc, action }) {
  return (
    <div className="pagehead">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      <div className="row">{action}</div>
    </div>
  );
}

export function PBtn({ label, onClick, cls = '', disabled = false }) {
  return (
    <button className={`btn ${cls}`.trim()} onClick={onClick} disabled={disabled}>
      {label}
    </button>
  );
}

const METRIC_ICONS = {
  requests: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4.8h10a2 2 0 0 1 2 2v8.1a2 2 0 0 1-2 2H11l-3.6 2.6c-.5.4-1.2 0-1.2-.6V16.9H7a2 2 0 0 1-2-2V6.8a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8.4 9.2h7.2M8.4 12.4h4.8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  visits: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4.2" y="5.4" width="15.6" height="14.2" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 3.8v3.2M16 3.8v3.2M4.2 9.4h15.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M9 13.2h2.2v2.2H9zM12.9 13.2H15v2.2h-2.1z" fill="currentColor" />
    </svg>
  ),
  proposals: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.2 3.8h7.1L19 8.5v11.2a1.6 1.6 0 0 1-1.6 1.6H7.2A1.6 1.6 0 0 1 5.6 19.7V5.4A1.6 1.6 0 0 1 7.2 3.8Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M14.2 3.9v4.4H18.7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8.6 13h6.8M8.6 16.2h4.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  reviews: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.6 19.4 6v5.3c0 4.4-2.9 7.4-7.4 9.1-4.5-1.7-7.4-4.7-7.4-9.1V6L12 3.6Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9.2 12.1 11.1 14l3.8-4.1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

export function PMetric({ title, value, desc, icon, tone = 'sage' }) {
  return (
    <div className={`card metric ${icon ? `metric-iconed tone-${tone}` : ''}`.trim()}>
      {icon ? <div className={`metricicon tone-${tone}`}>{METRIC_ICONS[icon]}</div> : null}
      <div className="title">{title}</div>
      <div className="val">{value}</div>
      <div className="desc">{desc}</div>
    </div>
  );
}

export function PBadge({ children }) {
  return <span className={`pill ${badgeTone(children)}`}>{children}</span>;
}

export function PService({ service }) {
  return <span className={`pill ${service}`}>{serviceName(service)}</span>;
}

export function PNotice({ children, tone = '' }) {
  return <div className={`soft ${tone}`.trim()}>{children}</div>;
}

export function PSearch({ value, onChange, placeholder }) {
  return (
    <input
      className="filter"
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function PFilters({ value, onChange }) {
  return (
    <div className="tabs">
      {[['all', 'All services'], ['family', 'Family Care'], ['executive', 'Executive Health'], ['digital', 'Digital Consultation']].map(([key, label]) => (
        <button key={key} className={`tab ${value === key ? 'on' : ''}`} onClick={() => onChange(key)}>{label}</button>
      ))}
    </div>
  );
}

export function PTable({ headers, rows }) {
  return (
    <div className="tablewrap">
      <table className="table">
        <thead>
          <tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length ? rows : (
            <tr><td colSpan={headers.length} className="smalltxt">No records in this view.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function PRow({ title, desc, marker = '', action }) {
  return (
    <div className="listrow">
      <span className={`round ${marker}`}>{marker === 'red' ? '!' : '•'}</span>
      <div className="info">
        <b>{title}</b>
        <p>{desc}</p>
      </div>
      {action}
    </div>
  );
}

export function PSteps({ items }) {
  return (
    <div className="steps">
      {items.map(([title, desc, done], index) => (
        <div className="step" key={title}>
          <div className="stepno">{done ? '✓' : index + 1}</div>
          <div>
            <b>{title}</b>
            <p>{desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PKV({ label, children }) {
  return (
    <div className="keyvalue">
      <span>{label}</span>
      <b>{children}</b>
    </div>
  );
}

export function ServiceTiles({ onOpen }) {
  return (
    <div className="grid g3">
      {[
        ['family', 'Care at home for relatives, ongoing coordination.'],
        ['executive', 'Private health appointments, screening and follow-up.'],
        ['digital', 'One-time doctor consultations online.'],
      ].map(([key, desc]) => (
        <button key={key} className={`servicecard ${key}`} onClick={() => onOpen(key)}>
          <span className="l">{serviceName(key)}</span>
          <h2>{serviceName(key)}</h2>
          <p>{desc}</p>
          <div className="bottom"><span>Open service →</span></div>
        </button>
      ))}
    </div>
  );
}

export { money };
