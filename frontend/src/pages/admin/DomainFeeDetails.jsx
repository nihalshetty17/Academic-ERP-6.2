import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { deleteDomainFee, getDomainFee } from '../../api/erpApi';
import ConfirmDialog from '../../components/ConfirmDialog';
import ErrorMessage from '../../components/ErrorMessage';
import FeeTable from '../../components/FeeTable';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import SuccessMessage from '../../components/SuccessMessage';
import { getErrorInfo } from '../../utils/errors';
import { formatCurrency, formatDate, formatFeeType } from '../../utils/format';

/** One domain fee and the fee row it created for each student. */
function DomainFeeDetails() {
  const { domainFeeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const savedMessage = location.state ? location.state.message : null;

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function loadItem() {
      try {
        const response = await getDomainFee(domainFeeId);
        setItem(response.data);
      } catch (err) {
        setError(getErrorInfo(err));
      } finally {
        setLoading(false);
      }
    }
    loadItem();
  }, [domainFeeId]);

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await deleteDomainFee(domainFeeId);
      navigate('/admin/domain-fees', { state: { message: response.data.message } });
    } catch (err) {
      setDeleteError(getErrorInfo(err));
      setDeleting(false);
      setConfirmOpen(false);
    }
  }

  if (loading) return <Loading text="Loading domain fee..." />;
  if (error) {
    return (
      <div>
        <ErrorMessage error={error} />
        <Link className="btn btn-outline" to="/admin/domain-fees">← Back to domain fees</Link>
      </div>
    );
  }

  return (
    <div>
      <Link className="back-link" to="/admin/domain-fees">← Back to domain fees</Link>
      <PageHeader title={`Domain Fee #${item.domainFeeId}`} subtitle={`${item.description} · ${item.domainName}`}>
        <Link className="btn btn-outline" to={`/admin/domain-fees/${item.domainFeeId}/edit`}>Edit</Link>
        <button className="btn btn-danger" onClick={() => setConfirmOpen(true)}>Delete</button>
      </PageHeader>

      <SuccessMessage message={savedMessage} />
      <ErrorMessage error={deleteError} />

      <div className="card-grid">
        <StatCard title="Amount per Student" value={formatCurrency(item.amount)} note={formatFeeType(item.feeType)} color="blue" />
        <StatCard title="Students Charged" value={item.studentCount} note={`${item.paidStudentCount} fully paid`} color="blue" />
        <StatCard title="Total Billed" value={formatCurrency(item.totalBilled)} />
        <StatCard title="Collected" value={formatCurrency(item.totalCollected)} color="green" />
      </div>

      <div className="card">
        <dl className="details-grid">
          <dt>Domain</dt>
          <dd>{item.domainName} ({item.domainCode})</dd>
          <dt>Bill Date</dt>
          <dd>{formatDate(item.billDate)}</dd>
          <dt>Due Date</dt>
          <dd>{formatDate(item.dueDate)}</dd>
        </dl>
      </div>

      <h3 className="section-title">Fee of Each Student</h3>
      <div className="card">
        <FeeTable fees={item.fees} showStudent={true} />
        <p className="muted small">
          To change one student only (e.g. a scholarship), open the student's page and edit that fee. It then becomes an individual fee.
        </p>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={`Delete domain fee #${item.domainFeeId}?`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
        message={
          <>
            <p>
              The fee will be removed from all <strong>{item.studentCount}</strong> student(s) of {item.domainName}.
            </p>
            {item.studentsWithPayments > 0 && (
              <p className="text-warning">
                {item.studentsWithPayments} student(s) have already paid towards it, so the server will refuse.
              </p>
            )}
          </>
        }
      />
    </div>
  );
}

export default DomainFeeDetails;
