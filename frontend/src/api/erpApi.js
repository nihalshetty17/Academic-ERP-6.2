import axiosClient from './axiosClient';

// ------------------------------------------------------------
// Every backend call used by the React app, in one place.
// To add a new API call: add a function here, then use it in a page.
// ------------------------------------------------------------

// ---------- Auth ----------
export const getCurrentUser = () => axiosClient.get('/auth/me');
export const logoutRequest = () => axiosClient.post('/auth/logout');

// ---------- Student (read-only, own data) ----------
export const getStudentDashboard = () => axiosClient.get('/student/dashboard');
export const getMyFees = () => axiosClient.get('/student/fees');

// ---------- Admin: dashboard, domains, students ----------
export const getAdminDashboard = () => axiosClient.get('/admin/dashboard');
export const getDomains = () => axiosClient.get('/admin/domains');
export const searchStudents = (search, domainId) =>
  axiosClient.get('/admin/students', {
    params: { search: search || undefined, domainId: domainId || undefined },
  });
export const getAdminStudent = (studentId) => axiosClient.get(`/admin/students/${studentId}`);

// ---------- Admin: fee of ONE student (CRUD) ----------
export const getFees = (filters) => axiosClient.get('/admin/fees', { params: filters });
export const getFee = (feeId) => axiosClient.get(`/admin/fees/${feeId}`);
export const createFee = (fee) => axiosClient.post('/admin/fees', fee);
export const updateFee = (feeId, fee) => axiosClient.put(`/admin/fees/${feeId}`, fee);
export const deleteFee = (feeId) => axiosClient.delete(`/admin/fees/${feeId}`);

// ---------- Admin: fee for a whole DOMAIN (CRUD) ----------
export const getDomainFees = () => axiosClient.get('/admin/domain-fees');
export const getDomainFee = (domainFeeId) => axiosClient.get(`/admin/domain-fees/${domainFeeId}`);
export const createDomainFee = (domainFee) => axiosClient.post('/admin/domain-fees', domainFee);
export const updateDomainFee = (domainFeeId, domainFee) =>
  axiosClient.put(`/admin/domain-fees/${domainFeeId}`, domainFee);
export const deleteDomainFee = (domainFeeId) => axiosClient.delete(`/admin/domain-fees/${domainFeeId}`);
