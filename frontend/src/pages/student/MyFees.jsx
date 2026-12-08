import { useEffect, useState } from 'react';
import { getMyFees } from '../../api/erpApi';
import ErrorMessage from '../../components/ErrorMessage';
import FeeTable from '../../components/FeeTable';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import { getErrorInfo } from '../../utils/errors';

/** Read-only list of the logged-in student's fees (normal user view). */
function MyFees() {
  const [fees, setFees] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadFees() {
      try {
        const response = await getMyFees();
        setFees(response.data);
      } catch (err) {
        setError(getErrorInfo(err));
      } finally {
        setLoading(false);
      }
    }
    loadFees();
  }, []);

  if (loading) return <Loading text="Loading your fees..." />;
  if (error) return <ErrorMessage error={error} />;

  const visibleFees = [];
  for (const fee of fees) {
    if (statusFilter === 'ALL' || fee.status === statusFilter) {
      visibleFees.push(fee);
    }
  }

  return (
    <div>
      <PageHeader title="My Fee Details" subtitle="Fees added by the Accounts department. Contact them if anything looks wrong.">
        <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PARTIALLY_PAID">Partially paid</option>
          <option value="OVERDUE">Overdue</option>
          <option value="PAID">Paid</option>
        </select>
      </PageHeader>
      <div className="card">
        <FeeTable fees={visibleFees} showStudent={false} />
      </div>
    </div>
  );
}

export default MyFees;
