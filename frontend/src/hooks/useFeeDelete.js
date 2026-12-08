import { useState } from 'react';
import { deleteFee } from '../api/erpApi';
import { getErrorInfo } from '../utils/errors';

/**
 * Shared "delete one fee" logic for the pages that show a FeeTable.
 * Keeps which fee is waiting for confirmation, calls the API, and reports the result.
 * afterDelete() is called after a successful delete (usually to reload the list).
 */
export function useFeeDelete(afterDelete) {
  const [feeToDelete, setFeeToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  function askDelete(fee) {
    setDeleteMessage(null);
    setDeleteError(null);
    setFeeToDelete(fee);
  }

  function cancelDelete() {
    setFeeToDelete(null);
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      const response = await deleteFee(feeToDelete.feeId);
      setDeleteMessage(response.data.message);
      afterDelete();
    } catch (err) {
      // e.g. 409 "Fee 1001 cannot be deleted because 3 payment(s) have already been made"
      setDeleteError(getErrorInfo(err));
    } finally {
      setDeleting(false);
      setFeeToDelete(null);
    }
  }

  return { feeToDelete, deleting, deleteMessage, deleteError, askDelete, cancelDelete, confirmDelete };
}
