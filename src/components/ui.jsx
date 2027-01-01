import { badgeTone, serviceName } from '../data.js';

export function Badge({ children, type = '' }) {
  const text = String(children ?? '');
  return <span className={`pill ${badgeTone(text, type)}`}>{text}</span>;
}

export function ServiceBadge({ service }) {
  return <span className={`pill ${service}`}>{serviceName(service)}</span>;
}

export function Btn({ label, onClick, cls = '', disabled = false, title }) {
  return (
    <button className={`btn ${cls}`.trim()} onClick={onClick} disabled={disabled} title={title}>
      {label}
    </button>
  );
}

export function Metric({ title, value, desc }) {
  return (
    <div className="card metric">
      <div className="title">{title}</div>
      <div className="val">{value}</div>
      <div className="desc">{desc}</div>
    </div>
  );
}

export function Field({ label, id, value, placeholder = '', rows = 3, locked = false, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      {onChange ? (
        <textarea rows={rows} id={id} placeholder={placeholder} disabled={locked} value={value} onChange={onChange} />
      ) : (
        <textarea rows={rows} id={id} placeholder={placeholder} disabled={locked} defaultValue={value} />
      )}
    </label>
  );
}

export function KeyValue({ label, children }) {
  return (
    <div className="keyvalue">
      <span>{label}</span>
      <b>{children}</b>
    </div>
  );
}

export function PageHead({ title, desc, action }) {
  return (
    <div className="pagehead">
      <div>
        <div className="eyebrow">ABRENCARE · DOCTOR WORKSPACE</div>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      <div className="row">{action}</div>
    </div>
  );
}

export function ValV8({ label, value }) {
  return (
    <div className="v8-item">
      <div className="v8-label">{label}</div>
      <div className="v8-value">{value || 'Not recorded'}</div>
    </div>
  );
}

export function MiniVitalTable({ vitals }) {
  if (!vitals.length) return <p className="smalltxt">No recorded measurements for this patient yet.</p>;
  return (
    <div className="tablewrap">
      <table className="table">
        <thead>
          <tr>
            <th>DATE</th>
            <th>BLOOD PRESSURE</th>
            <th>PULSE</th>
            <th>TEMP</th>
            <th>O₂ SAT</th>
            <th>RECORDED BY</th>
          </tr>
        </thead>
        <tbody>
          {[...vitals].reverse().map((v) => (
            <tr key={v.date + v.author}>
              <td>{v.date}</td>
              <td><b>{v.bp} mmHg</b></td>
              <td>{v.pulse} bpm</td>
              <td>{v.temp} °C</td>
              <td>{v.spo2}%</td>
              <td>
                {v.author}
                <small>{v.visit}</small>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TrendChart({ vitals }) {
  if (vitals.length < 2) return <p className="smalltxt">At least two measurements are needed to draw a trend.</p>;
  const vals = vitals.map((v) => Number(v.bp.split('/')[0]));
  const minimum = Math.min(...vals) - 10;
  const maximum = Math.max(...vals) + 10;
  const pts = vals.map((n, i) => {
    const x = 30 + i * (310 / Math.max(1, vals.length - 1));
    const y = 114 - ((n - minimum) / (maximum - minimum)) * 82;
    return { x, y, n };
  });
  return (
    <div className="trendchart">
      <svg viewBox="0 0 380 155" role="img" aria-label="Systolic blood pressure trend">
        <line x1="30" y1="117" x2="352" y2="117" stroke="#d7e5dc" />
        <line x1="30" y1="30" x2="352" y2="30" stroke="#eef2ef" />
        <polyline points={pts.map((p) => `${p.x},${p.y}`).join(' ')} stroke="#477e5e" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5" fill="#477e5e" />
            <text x={p.x} y={p.y - 13} fontSize="11" fill="#345d43" textAnchor="middle">{p.n}</text>
          </g>
        ))}
      </svg>
      <p className="smalltxt">Trend of recorded systolic values. Not an automatic diagnosis or clinical alert.</p>
    </div>
  );
}
