import { useEffect, useRef } from 'react'

function ConfirmDialog({ message, onConfirm, onCancel }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // onCancel (Esc) rather than onClose: StrictMode's remount calls close(),
  // which would make onClose dismiss the dialog as soon as it opens.
  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-message"
      onCancel={onCancel}
    >
      <p id="confirm-message">{message}</p>
      <div className="confirm-actions">
        <button type="button" onClick={onCancel}>Cancel</button>
        <button type="button" className="confirm-delete" onClick={onConfirm}>Delete</button>
      </div>
    </dialog>
  );
}

export default ConfirmDialog
