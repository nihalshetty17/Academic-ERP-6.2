import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDomains, searchStudents } from '../../api/erpApi';
import ErrorMessage from '../../components/ErrorMessage';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import { getErrorInfo } from '../../utils/errors';
import { formatCurrency } from '../../utils/format';

function StudentList() {
  const [students, setStudents] = useState([]);
  const [domains, setDomains] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [domainId, setDomainId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadStudents(text, domain) {
    setLoading(true);
    setError(null);
    try {
      const response = await searchStudents(text, domain);
      setStudents(response.data);
    } catch (err) {
      setError(getErrorInfo(err));
    } finally {
      setLoading(false);
    }
  }

  // On page load: all students + the domain list for the filter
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
    loadStudents('', '');
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    loadStudents(searchText, domainId);
  }

  function handleClear() {
    setSearchText('');
    setDomainId('');
    loadStudents('', '');
  }

  return (
    <div>
      <PageHeader title="Students" subtitle="Find a student to view, add, edit or delete their fees." />

      <form className="search-bar wide" onSubmit={handleSearch}>
        <input className="input" type="text" placeholder="Roll number or name"
          value={searchText} onChange={(e) => setSearchText(e.target.value)} />
        <select className="input" value={domainId} onChange={(e) => setDomainId(e.target.value)}>
          <option value="">All domains</option>
          {domains.map((domain) => (
            <option key={domain.domainId} value={domain.domainId}>{domain.name}</option>
          ))}
        </select>
        <button className="btn btn-primary" type="submit">Search</button>
        <button className="btn btn-light" type="button" onClick={handleClear}>Clear</button>
      </form>

      <ErrorMessage error={error} />

      {loading ? (
        <Loading text="Loading students..." />
      ) : students.length === 0 ? (
        <div className="card empty-state">No students found.</div>
      ) : (
        <div className="card table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll Number</th>
                <th>Name</th>
                <th>Domain</th>
                <th>Fees</th>
                <th className="num">Total Fees</th>
                <th className="num">Paid</th>
                <th className="num">Outstanding</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.studentId}>
                  <td className="strong">{student.rollNumber}</td>
                  <td>
                    {student.fullName}
                    <div className="muted small">{student.email}</div>
                  </td>
                  <td>{student.domainName}</td>
                  <td>{student.feeCount}</td>
                  <td className="num">{formatCurrency(student.totalFees)}</td>
                  <td className="num">{formatCurrency(student.totalPaid)}</td>
                  <td className="num strong">{formatCurrency(student.outstandingAmount)}</td>
                  <td className="actions">
                    <Link className="btn btn-small btn-primary" to={`/admin/students/${student.studentId}`}>Fees</Link>
                    <Link className="btn btn-small btn-outline" to={`/admin/fees/new?studentId=${student.studentId}`}>+ Fee</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default StudentList;
