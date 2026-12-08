import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { deleteDomainFee, getDomainFees } from '../../api/erpApi';
import ConfirmDialog from '../../components/ConfirmDialog';
import ErrorMessage from '../../components/ErrorMessage';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import SuccessMessage from '../../components/SuccessMessage';
import { getErrorInfo } from '../../utils/errors';
import { formatCurrency, formatDate, formatFeeType } from '../../utils/format';

/** Fees that were added to a whole domain: list, view, edit, delete. */
function DomainFees() {
  const location = useLocation();
  const [domainFees, setDomainFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(location.state ? location.state.message : null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadDomainFees() {
    try {
      const response = await getDomainFees();
      setDomainFees(response.data);
    } catch (err) {
      setError(getErrorInfo(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDomainFees();
  }, []);

  async function confirmDelete() {
    setDeleting(true);
    setError(null);
    setMessage(null);
    try {
      const response = await deleteDomainFee(toDelete.domainFeeId);
      setMessage(response.data.message);
      loadDomainFees();
    } catch (err) {
      setError(getErrorInfo(err));
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  if (loading) return <Loading text="Loading domain fees..." />;

  return (
    <div>
      <PageHeader title="Domain Fees" subtitle="A domain fee is added to every student of the selected domain at once.">
        <Link className="btn btn-primary" to="/admin/domain-fees/new">+ Add Fee to a Domain</Link>
      </PageHeader>

      <SuccessMessage message={message} />
      <ErrorMessage error={error} />

      {domainFees.length === 0 ? (
        <div className="card empty-state">No domain fees yet.</div>
      ) : (
        <div className="card table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Domain</th>
                <th>Type</th>
                <th>Description</th>
                <th>Due Date</th>
                <th className="num">Amount / Student</th>
                <th>Students</th>
                <th className="num">Collected</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {domainFees.map((item) => (
                <tr key={item.domainFeeId}>
                  <td>{item.domainFeeId}</td>
                  <td>{item.domainName}</td>
                  <td>{formatFeeType(item.feeType)}</td>
                  <td>{item.description}</td>
                  <td>{formatDate(item.dueDate)}</td>
                  <td className="num">{formatCurrency(item.amount)}</td>
                  <td>
                    {item.studentCount}
                    <div className="muted small">{item.paidStudentCount} fully paid</div>
                  </td>
                  <td className="num">
                    {formatCurrency(item.totalCollected)}
                    <div className="muted small">of {formatCurrency(item.totalBilled)}</div>
                  </td>
                  <td className="actions">
                    <Link className="btn btn-small btn-primary" to={`/admin/domain-fees/${item.domainFeeId}`}>View</Link>
                    <Link className="btn btn-small btn-outline" to={`/admin/domain-fees/${item.domainFeeId}/edit`}>Edit</Link>
                    <button className="btn btn-small btn-danger-outline" onClick={() => setToDelete(item)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title={toDelete ? `Delete domain fee #${toDelete.domainFeeId}?` : ''}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
        message={
          toDelete && (
            <>
              <p>
                <strong>{toDelete.description}</strong> will be removed from all <strong>{toDelete.studentCount}</strong> student(s)
                of {toDelete.domainName}.
              </p>
              {toDelete.studentsWithPayments > 0 && (
                <p className="text-warning">
                  {toDelete.studentsWithPayments} student(s) have already paid towards it, so the server will refuse.
                </p>
              )}
            </>
          )
        }
      />
    </div>
  );
}

export default DomainFees;
