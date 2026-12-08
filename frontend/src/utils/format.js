// Small helpers for showing money, dates and statuses nicely.

// 50000 -> "₹50,000.00"  (Indian number format)
export function formatCurrency(value) {
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(Number(value));
}

// "2026-09-01" -> "01-09-2026"
export function formatDate(value) {
  if (!value) {
    return '-';
  }
  const parts = value.split('-');
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

// "PARTIALLY_PAID" -> "PARTIALLY PAID"
export function formatStatus(status) {
  if (!status) {
    return '-';
  }
  return status.replace(/_/g, ' ');
}

// Today's date as "yyyy-MM-dd" (the format used by <input type="date"> and the backend)
export function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// Fee types used in drop-downs and tables
export const FEE_TYPES = [
  { value: 'TUITION', label: 'Tuition' },
  { value: 'HOSTEL', label: 'Hostel' },
  { value: 'MESS', label: 'Mess' },
  { value: 'EXAMINATION', label: 'Examination' },
  { value: 'LIBRARY', label: 'Library' },
  { value: 'OTHER', label: 'Other' },
];

// "EXAMINATION" -> "Examination"
export function formatFeeType(value) {
  for (const type of FEE_TYPES) {
    if (type.value === value) {
      return type.label;
    }
  }
  return value || '-';
}
