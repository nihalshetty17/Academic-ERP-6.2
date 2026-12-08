import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { createFee, getFee, searchStudents, updateFee } from '../../api/erpApi';
import ErrorMessage from '../../components/ErrorMessage';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import { getErrorInfo } from '../../utils/errors';
import { FEE_TYPES, formatCurrency, todayIso } from '../../utils/format';

/**
 * One form for both CREATE and UPDATE of a single student's fee.
 *   /admin/fees/new?studentId=1  -> create
 *   /admin/fees/1019/edit         -> update
 * Only "required field" checks happen here; amount and date rules are checked by the
 * backend, so its validation can be shown in the demo.
 */
function FeeForm() {
  const { feeId } = useParams();
  const isEdit = Boolean(feeId);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [existingFee, setExistingFee] = useState(null);
  const [form, setForm] = useState({
    studentId: searchParams.get('studentId') || '',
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
        const studentsResponse = await searchStudents('', '');
        setStudents(studentsResponse.data);

        if (isEdit) {
          const feeResponse = await getFee(feeId);
          const fee = feeResponse.data;
          setExistingFee(fee);
          setForm({
            studentId: String(fee.studentId),
            feeType: fee.feeType,
            description: fee.description,
            amount: String(fee.amount),
            billDate: fee.billDate,
            dueDate: fee.dueDate,
          });
        }
      } catch (err) {
        setError(getErrorInfo(err));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [feeId]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function validate() {
    const errors = {};
    if (!form.studentId) errors.studentId = 'Please select a student';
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
      studentId: Number(form.studentId),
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
        response = await updateFee(feeId, body);
      } else {
        response = await createFee(body);
      }
      const saved = response.data;
      const message = isEdit ? `Fee #${saved.feeId} updated.` : `Fee #${saved.feeId} added.`;
      navigate(`/admin/students/${saved.studentId}`, { state: { message: message } });
    } catch (err) {
      const info = getErrorInfo(err);
      setError(info);
      setFieldErrors(info.fieldErrors);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading text="Loading form..." />;
  if (isEdit && !existingFee) {
    return (
      <div>
        <ErrorMessage error={error} />
        <Link className="btn btn-outline" to="/admin/fees">← Back to all fees</Link>
      </div>
    );
  }

  return (
    <div>
      <Link className="back-link" to={form.studentId ? `/admin/students/${form.studentId}` : '/admin/fees'}>← Back</Link>
      <PageHeader
        title={isEdit ? `Edit Fee #${feeId}` : 'Add Fee for a Student'}
        subtitle={isEdit ? 'Update the details of this fee.' : 'Charge a fee to one student. To charge a whole domain, use Domain Fees.'}
      />

      {isEdit && existingFee.source === 'DOMAIN' && (
        <div className="alert alert-info">
          This fee was added to the whole domain (domain fee #{existingFee.domainFeeId}). Saving changes here makes it an
          <strong> individual</strong> fee for this student only; later changes to the domain fee will not affect it.
        </div>
      )}
      {isEdit && existingFee.paymentCount > 0 && (
        <div className="alert alert-info">
          {formatCurrency(existingFee.totalPaid)} has already been paid towards this fee, so the amount cannot be set lower than that.
        </div>
      )}

      <ErrorMessage error={error} />

      <form className="card form" onSubmit={handleSubmit} noValidate>
        <label className="form-field">
          <span>Student *</span>
          <select className="input" name="studentId" value={form.studentId} onChange={handleChange} disabled={isEdit}>
            <option value="">-- Select student --</option>
            {students.map((student) => (
              <option key={student.studentId} value={student.studentId}>
                {student.rollNumber} - {student.fullName} ({student.domainName})
              </option>
            ))}
          </select>
          {isEdit && <small className="muted">The student of an existing fee cannot be changed.</small>}
          {fieldErrors.studentId && <small className="field-error">{fieldErrors.studentId}</small>}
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
            <span>Amount (₹) *</span>
            <input className="input" name="amount" type="number" step="0.01" value={form.amount} onChange={handleChange} placeholder="30000" />
            {fieldErrors.amount && <small className="field-error">{fieldErrors.amount}</small>}
          </label>
        </div>

        <label className="form-field">
          <span>Description *</span>
          <input className="input" name="description" value={form.description} onChange={handleChange}
            placeholder="e.g. Hostel Fee - Semester 2" maxLength={250} />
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
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Fee'}
          </button>
          <button className="btn btn-light" type="button" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default FeeForm;
