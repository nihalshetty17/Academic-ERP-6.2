import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminDashboard } from '../../api/erpApi';
import ErrorMessage from '../../components/ErrorMessage';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import { getErrorInfo } from '../../utils/errors';
import { formatCurrency } from '../../utils/format';

function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await getAdminDashboard();
        setData(response.data);
      } catch (err) {
        setError(getErrorInfo(err));
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) return <Loading text="Loading dashboard..." />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <div>
      <PageHeader title="Accounts Dashboard" subtitle="Create, view, update and delete student fee details.">
        <Link className="btn btn-outline" to="/admin/fees/new">+ Fee for a Student</Link>
        <Link className="btn btn-primary" to="/admin/domain-fees/new">+ Fee for a Domain</Link>
      </PageHeader>

      <h3 className="section-title">Overview</h3>
      <div className="card-grid">
        <StatCard title="Students" value={data.totalStudents} note={`${data.totalDomains} domains`} color="blue" />
        <StatCard title="Fee Records" value={data.totalFeeRecords} note={`${data.domainFeeCount} added per domain`} color="blue" />
        <StatCard title="Total Billed" value={formatCurrency(data.totalBilled)} color="blue" />
        <StatCard title="Total Collected" value={formatCurrency(data.totalCollected)} color="green" />
        <StatCard title="Total Outstanding" value={formatCurrency(data.totalOutstanding)} color="orange" />
      </div>

      <h3 className="section-title">Fees by Status</h3>
      <div className="card-grid">
        <StatCard title="Paid" value={data.paidFees} color="green" />
        <StatCard title="Partially Paid" value={data.partiallyPaidFees} color="blue" />
        <StatCard title="Pending" value={data.pendingFees} color="orange" />
        <StatCard title="Overdue" value={data.overdueFees} color="red" />
      </div>

      <div className="quick-links">
        <Link className="btn btn-outline" to="/admin/students">Students</Link>
        <Link className="btn btn-outline" to="/admin/fees">All Fees</Link>
        <Link className="btn btn-outline" to="/admin/domain-fees">Domain Fees</Link>
      </div>
    </div>
  );
}

export default AdminDashboard;
