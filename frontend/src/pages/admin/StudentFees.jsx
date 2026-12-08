import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getAdminStudent, getFees } from '../../api/erpApi';
import DeleteFeeDialog from '../../components/DeleteFeeDialog';
import ErrorMessage from '../../components/ErrorMessage';
import FeeTable from '../../components/FeeTable';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import SuccessMessage from '../../components/SuccessMessage';
import { useFeeDelete } from '../../hooks/useFeeDelete';
import { getErrorInfo } from '../../utils/errors';

/** All fees of ONE student, with Add / Edit / Delete. */
function StudentFees() {
  const { studentId } = useParams();
  const location = useLocation();
  const savedMessage = location.state ? location.state.message : null;

  const [student, setStudent] = useState(null);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadData() {
    try {
      const studentResponse = await getAdminStudent(studentId);
      const feesResponse = await getFees({ studentId: studentId });
      setStudent(studentResponse.data);
      setFees(feesResponse.data);
    } catch (err) {
      setError(getErrorInfo(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [studentId]);

  const deleting = useFeeDelete(loadData);

  if (loading) return <Loading text="Loading student fees..." />;
  if (error) {
    return (
      <div>
        <ErrorMessage error={error} />
        <Link className="btn btn-outline" to="/admin/students">← Back to students</Link>
      </div>
    );
  }

  return (
    <div>
      <Link className="back-link" to="/admin/students">← Back to students</Link>
      <PageHeader title={student.fullName} subtitle={`${student.rollNumber} · ${student.domainName} · ${student.email}`}>
        <Link className="btn btn-primary" to={`/admin/fees/new?studentId=${student.studentId}`}>+ Add Fee</Link>
      </PageHeader>

      <SuccessMessage message={deleting.deleteMessage || savedMessage} />
      <ErrorMessage error={deleting.deleteError} />

      <div className="card">
        <FeeTable fees={fees} showStudent={false} onDelete={deleting.askDelete} />
      </div>

      <DeleteFeeDialog
        fee={deleting.feeToDelete}
        busy={deleting.deleting}
        onConfirm={deleting.confirmDelete}
        onCancel={deleting.cancelDelete}
      />
    </div>
  );
}

export default StudentFees;
