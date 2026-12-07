export default function Alert({ type = 'info', title, children, onClose }) {
  return <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
    <span className="alert-mark" aria-hidden="true">{type === 'success' ? '✓' : type === 'error' ? '!' : type === 'warning' ? '⌁' : 'i'}</span>
    <div className="alert-copy">{title && <strong>{title}</strong>}<div>{children}</div></div>
    {onClose && <button className="alert-close" type="button" onClick={onClose} aria-label="Fechar aviso">×</button>}
  </div>
}
