/**
 * A simple pop-up asking "Are you sure?" before deleting something.
 * Shown only when "open" is true.
 */
function ConfirmDialog({ open, title, message, confirmText, busy, onConfirm, onCancel }) {
  if (!open) {
    return null;
  }
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <div className="modal-message">{message}</div>
        <div className="modal-actions">
          <button className="btn btn-light" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Please wait...' : confirmText || 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
