import ConfirmDialog from './ConfirmDialog';
import { formatCurrency } from '../utils/format';

// Confirmation pop-up for deleting one student's fee (used with useFeeDelete)
function DeleteFeeDialog({ fee, busy, onConfirm, onCancel }) {
  if (!fee) {
    return null;
  }
  return (
    <ConfirmDialog
      open={true}
      title={`Delete fee #${fee.feeId}?`}
      busy={busy}
      onConfirm={onConfirm}
      onCancel={onCancel}
      message={
        <>
          <p>
            <strong>{fee.description}</strong> ({formatCurrency(fee.amount)}) for {fee.studentName} ({fee.rollNumber}).
          </p>
          {fee.paymentCount > 0 && (
            <p className="text-warning">
              This fee already has {fee.paymentCount} payment(s), so the server will refuse to delete it.
            </p>
          )}
          <p>This cannot be undone.</p>
        </>
      }
    />
  );
}

export default DeleteFeeDialog;
