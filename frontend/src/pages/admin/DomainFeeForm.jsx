import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createDomainFee, getDomainFee, getDomains, updateDomainFee } from '../../api/erpApi';
import ErrorMessage from '../../components/ErrorMessage';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import { getErrorInfo } from '../../utils/errors';
import { FEE_TYPES, todayIso } from '../../utils/format';

/**
 * CREATE or UPDATE a fee for a whole domain.
 *   /admin/domain-fees/new         -> adds the fee to EVERY student of the chosen domain
 *   /admin/domain-fees/103/edit    -> changes it for all those students
 */
function DomainFeeForm() {
  const { domainFeeId } = useParams();
  const isEdit = Boolean(domainFeeId);
  const navigate = useNavigate();

  const [domains, setDomains] = useState([]);
  const [existing, setExisting] = useState(null);
  const [form, setForm] = useState({
    domainId: '',
    feeType: 'TUITION',
    description: '',
    amount: '',
    billDate: todayIso(),
    dueDate: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const domainsResponse = await getDomains();
        setDomains(domainsResponse.data);
        if (isEdit) {
          const response = await getDomainFee(domainFeeId);
          const item = response.data;
          setExisting(item);
          setForm({
            domainId: String(item.domainId),
            feeType: item.feeType,
            description: item.description,
            amount: String(item.amount),
            billDate: item.billDate,
            dueDate: item.dueDate,
          });
        }
      } catch (err) {
        setError(getErrorInfo(err));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [domainFeeId]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // Number of students in the selected domain (shown as a hint)
  let selectedStudentCount = null;
  for (const domain of domains) {
    if (String(domain.domainId) === form.domainId) {
      selectedStudentCount = domain.studentCount;
    }
  }

  function validate() {
    const errors = {};
    if (!form.domainId) errors.domainId = 'Please select a domain';
    if (!form.feeType) errors.feeType = 'Fee type is required';
    if (!form.description.trim()) errors.description = 'Description is required';
    if (form.amount === '') errors.amount = 'Amount is required';
    if (!form.billDate) errors.billDate = 'Bill date is required';
    if (!form.dueDate) errors.dueDate = 'Due date is required';
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const body = {
      domainId: Number(form.domainId),
      feeType: form.feeType,
      description: form.description,
      amount: Number(form.amount),
      billDate: form.billDate,
      dueDate: form.dueDate,
    };

    setSaving(true);
    try {
      let response;
      if (isEdit) {
        response = await updateDomainFee(domainFeeId, body);
      } else {
        response = await createDomainFee(body);
      }
      const saved = response.data;
      const message = isEdit
        ? `Domain fee #${saved.domainFeeId} updated for ${saved.studentCount} student(s).`
        : `Fee added to ${saved.studentCount} student(s) of ${saved.domainName}.`;
      navigate(`/admin/domain-fees/${saved.domainFeeId}`, { state: { message: message } });
    } catch (err) {
      const info = getErrorInfo(err);
      setError(info);
      setFieldErrors(info.fieldErrors);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading text="Loading form..." />;
  if (isEdit && !existing) {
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
      <PageHeader
        title={isEdit ? `Edit Domain Fee #${domainFeeId}` : 'Add Fee to a Domain'}
        subtitle={isEdit ? 'Changes are applied to every student who received this fee.' : 'The fee is added separately to every student of the selected domain.'}
      />

      {isEdit && (
        <div className="alert alert-info">
          This will update the fee for <strong>{existing.studentCount}</strong> student(s).
          {existing.studentsWithPayments > 0 &&
            ` ${existing.studentsWithPayments} of them have already paid, so the amount cannot be lower than what they paid.`}
        </div>
      )}

      <ErrorMessage error={error} />

      <form className="card form" onSubmit={handleSubmit} noValidate>
        <label className="form-field">
          <span>Domain *</span>
          <select className="input" name="domainId" value={form.domainId} onChange={handleChange} disabled={isEdit}>
            <option value="">-- Select domain --</option>
            {domains.map((domain) => (
              <option key={domain.domainId} value={domain.domainId}>
                {domain.name} ({domain.studentCount} students)
              </option>
            ))}
          </select>
          {!isEdit && selectedStudentCount !== null && (
            <small className={selectedStudentCount === 0 ? 'field-error' : 'muted'}>
              {selectedStudentCount === 0
                ? 'This domain has no students.'
                : `The fee will be added to ${selectedStudentCount} student(s).`}
            </small>
          )}
          {fieldErrors.domainId && <small className="field-error">{fieldErrors.domainId}</small>}
        </label>

        <div className="form-row">
          <label className="form-field">
            <span>Fee Type *</span>
            <select className="input" name="feeType" value={form.feeType} onChange={handleChange}>
              {FEE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
            {fieldErrors.feeType && <small className="field-error">{fieldErrors.feeType}</small>}
          </label>
          <label className="form-field">
            <span>Amount per Student (₹) *</span>
            <input className="input" name="amount" type="number" step="0.01" value={form.amount} onChange={handleChange} placeholder="50000" />
            {fieldErrors.amount && <small className="field-error">{fieldErrors.amount}</small>}
          </label>
        </div>

        <label className="form-field">
          <span>Description *</span>
          <input className="input" name="description" value={form.description} onChange={handleChange}
            placeholder="e.g. Semester 3 Tuition Fee (Aug-Dec 2027)" maxLength={250} />
          {fieldErrors.description && <small className="field-error">{fieldErrors.description}</small>}
        </label>

        <div className="form-row">
          <label className="form-field">
            <span>Bill Date *</span>
            <input className="input" name="billDate" type="date" value={form.billDate} onChange={handleChange} />
            {fieldErrors.billDate && <small className="field-error">{fieldErrors.billDate}</small>}
          </label>
          <label className="form-field">
            <span>Due Date *</span>
            <input className="input" name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
            {fieldErrors.dueDate && <small className="field-error">{fieldErrors.dueDate}</small>}
          </label>
        </div>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save for All Students' : 'Add to All Students'}
          </button>
          <button className="btn btn-light" type="button" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default DomainFeeForm;
