import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDomains, getFees } from '../../api/erpApi';
import DeleteFeeDialog from '../../components/DeleteFeeDialog';
import ErrorMessage from '../../components/ErrorMessage';
import FeeTable from '../../components/FeeTable';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import SuccessMessage from '../../components/SuccessMessage';
import { useFeeDelete } from '../../hooks/useFeeDelete';
import { getErrorInfo } from '../../utils/errors';
import { FEE_TYPES } from '../../utils/format';

/** Every fee of every student, with filters, Edit and Delete. */
function AllFees() {
  const [fees, setFees] = useState([]);
  const [domains, setDomains] = useState([]);
  const [domainId, setDomainId] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // The domain filter is applied by the backend (?domainId=), the others in the browser
  async function loadFees() {
    setError(null);
    try {
      const filters = {};
      if (domainId) {
        filters.domainId = domainId;
      }
      const response = await getFees(filters);
      setFees(response.data);
    } catch (err) {
      setError(getErrorInfo(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadDomains() {
      try {
        const response = await getDomains();
        setDomains(response.data);
      } catch (err) {
        setError(getErrorInfo(err));
      }
    }
    loadDomains();
  }, []);

  useEffect(() => {
    loadFees();
  }, [domainId]);

  const deleting = useFeeDelete(loadFees);

  const text = searchText.trim().toLowerCase();
  const visibleFees = [];
  for (const fee of fees) {
    const matchesStatus = statusFilter === 'ALL' || fee.status === statusFilter;
    const matchesType = typeFilter === 'ALL' || fee.feeType === typeFilter;
    const searchable = `${fee.studentName} ${fee.rollNumber} ${fee.description}`.toLowerCase();
    const matchesText = text === '' || searchable.includes(text);
    if (matchesStatus && matchesType && matchesText) {
      visibleFees.push(fee);
    }
  }

  return (
    <div>
      <PageHeader title="All Fees" subtitle="Every fee record. Use the filters to narrow the list.">
        <Link className="btn btn-primary" to="/admin/fees/new">+ Add Fee</Link>
      </PageHeader>

      <div className="search-bar wide">
        <input className="input" placeholder="Student, roll number or description"
          value={searchText} onChange={(e) => setSearchText(e.target.value)} />
        <select className="input" value={domainId} onChange={(e) => setDomainId(e.target.value)}>
          <option value="">All domains</option>
          {domains.map((domain) => (
            <option key={domain.domainId} value={domain.domainId}>{domain.name}</option>
          ))}
        </select>
        <select className="input" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="ALL">All types</option>
          {FEE_TYPES.map((type) => (
            <option key={type.value} value={type.value}>{type.label}</option>
          ))}
        </select>
        <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PARTIALLY_PAID">Partially paid</option>
          <option value="OVERDUE">Overdue</option>
          <option value="PAID">Paid</option>
        </select>
      </div>

      <SuccessMessage message={deleting.deleteMessage} />
      <ErrorMessage error={deleting.deleteError || error} />

      {loading ? (
        <Loading text="Loading fees..." />
      ) : (
        <div className="card">
          <div className="muted small table-caption">{visibleFees.length} of {fees.length} fee(s) shown</div>
          <FeeTable fees={visibleFees} showStudent={true} onDelete={deleting.askDelete} />
        </div>
      )}

      <DeleteFeeDialog
        fee={deleting.feeToDelete}
        busy={deleting.deleting}
        onConfirm={deleting.confirmDelete}
        onCancel={deleting.cancelDelete}
      />
    </div>
  );
}

export default AllFees;
