export function ModalShell({ title, wide, children, onClose, extraClass = '' }) {
  return (
    <div className="modalback" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal ${wide ? 'wide' : ''} ${extraClass}`.trim()} role="dialog" aria-modal="true">
        <div className="row spread" style={{ marginBottom: 16 }}>
          <h2>{title}</h2>
          <button className="close" onClick={onClose}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
