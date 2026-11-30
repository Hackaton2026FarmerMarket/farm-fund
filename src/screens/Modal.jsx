// Shared modal shell. Props: title, onClose (omit to make it non-dismissable), children.
// Docs: docs/modules/app-shell.md
export default function Modal({ title, onClose, wide, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal ${wide ? 'modal--wide' : ''}`} role="dialog" aria-label={typeof title === 'string' ? title : 'News basket'} onClick={(e) => e.stopPropagation()}>
        <header className="modal__header">
          <h2>{title}</h2>
          {onClose && (
            <button type="button" onClick={onClose} aria-label="Close">
              ✕
            </button>
          )}
        </header>
        {children}
      </div>
    </div>
  )
}
