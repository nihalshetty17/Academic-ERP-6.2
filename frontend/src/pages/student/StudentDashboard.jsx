import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStudentDashboard } from '../../api/erpApi';
import ErrorMessage from '../../components/ErrorMessage';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import { getErrorInfo } from '../../utils/errors';
import { formatCurrency } from '../../utils/format';

function StudentDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await getStudentDashboard();
        setDashboard(response.data);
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

  const profile = dashboard.profile;

  return (
    <div>
      <PageHeader title={`Welcome, ${profile.fullName}`} subtitle="Fee details added to your account by the Accounts department." />

      <h3 className="section-title">Student Details</h3>
      <div className="card-grid">
        <StatCard title="Student Name" value={profile.fullName} />
        <StatCard title="Roll Number" value={profile.rollNumber} />
        <StatCard title="Course / Domain" value={profile.domainName} note={`Admitted ${profile.admissionYear}`} />
      </div>

      <h3 className="section-title">Fee Summary</h3>
      <div className="card-grid">
        <StatCard title="Total Fees" value={formatCurrency(dashboard.totalFees)} note={`${dashboard.feeCount} fee(s)`} color="blue" />
        <StatCard title="Total Paid" value={formatCurrency(dashboard.totalPaid)} color="green" />
        <StatCard title="Outstanding" value={formatCurrency(dashboard.outstandingAmount)} color="orange" />
        <StatCard title="Paid Fees" value={dashboard.paidCount} color="green" />
        <StatCard
          title="Unpaid Fees"
          value={dashboard.pendingCount}
          note={`${dashboard.overdueCount} overdue`}
          color={dashboard.overdueCount > 0 ? 'red' : 'orange'}
        />
      </div>

      <div className="quick-links">
        <Link className="btn btn-primary" to="/student/fees">View My Fee Details</Link>
      </div>
    </div>
  );
}

export default StudentDashboard;
