import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatCurrency, formatDate, formatFeeType } from '../utils/format';

/**
 * Table of fees, used by several pages.
 *  showStudent : add Student / Roll number columns
 *  onDelete    : if given, show Edit and Delete buttons (Admin pages)
 */
function FeeTable({ fees, showStudent, onDelete }) {
  if (!fees || fees.length === 0) {
    return <div className="empty-state">No fees to show.</div>;
  }

  const showActions = Boolean(onDelete);

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Fee ID</th>
            {showStudent && <th>Student</th>}
            <th>Type</th>
            <th>Description</th>
            <th>Bill Date</th>
            <th>Due Date</th>
            <th className="num">Amount</th>
            <th className="num">Paid</th>
            <th className="num">Balance</th>
            <th>Status</th>
            <th>Added As</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {fees.map((fee) => (
            <tr key={fee.feeId}>
              <td>{fee.feeId}</td>
              {showStudent && (
                <td>
                  <Link to={`/admin/students/${fee.studentId}`}>{fee.studentName}</Link>
                  <div className="muted small">{fee.rollNumber}</div>
                </td>
              )}
              <td>{formatFeeType(fee.feeType)}</td>
              <td>{fee.description}</td>
              <td>{formatDate(fee.billDate)}</td>
              <td>{formatDate(fee.dueDate)}</td>
              <td className="num">{formatCurrency(fee.amount)}</td>
              <td className="num">
                {formatCurrency(fee.totalPaid)}
                {fee.paymentCount > 0 && <div className="muted small">{fee.paymentCount} payment(s)</div>}
              </td>
              <td className="num strong">{formatCurrency(fee.balance)}</td>
              <td>
                <StatusBadge status={fee.status} />
              </td>
              <td>
                {fee.source === 'DOMAIN' ? (
                  showActions ? (
                    <Link className="tag tag-domain" to={`/admin/domain-fees/${fee.domainFeeId}`}>
                      Domain fee #{fee.domainFeeId}
                    </Link>
                  ) : (
                    <span className="tag tag-domain">Whole domain</span>
                  )
                ) : (
                  <span className="tag">Individual</span>
                )}
              </td>
              {showActions && (
                <td className="actions">
                  <Link className="btn btn-small btn-outline" to={`/admin/fees/${fee.feeId}/edit`}>
                    Edit
                  </Link>
                  <button className="btn btn-small btn-danger-outline" onClick={() => onDelete(fee)}>
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default FeeTable;
