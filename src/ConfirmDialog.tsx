import { useEffect, useRef } from 'react'

type ConfirmDialogProps = {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
};

function ConfirmDialog({ message, onConfirm, onCancel }: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // The close event fires however the dialog was closed (Esc included, even
  // when the browser skips the cancel event), so treat it as Cancel.
  // It is dispatched asynchronously: by the time the one queued by the
  // StrictMode remount's close() arrives, showModal() has reopened the
  // dialog, so a close event that finds it still open is ignored.
  const handleClose = () => {
    if (!dialogRef.current?.open) onCancel();
  };

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-message"
      onClose={handleClose}
    >
      <p id="confirm-message">{message}</p>
      <div className="confirm-actions">
        {/* close() returns focus to the button that opened the dialog, then handleClose calls onCancel. */}
        <button type="button" onClick={() => dialogRef.current?.close()}>Cancel</button>
        <button type="button" className="confirm-delete" onClick={onConfirm}>Delete</button>
      </div>
    </dialog>
  );
}

export default ConfirmDialog
