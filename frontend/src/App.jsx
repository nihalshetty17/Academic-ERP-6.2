import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Loading from './components/Loading';
import { dashboardPathFor, useAuth } from './context/AuthContext';

import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';

import StudentDashboard from './pages/student/StudentDashboard';
import MyFees from './pages/student/MyFees';

import AdminDashboard from './pages/admin/AdminDashboard';
import StudentList from './pages/admin/StudentList';
import StudentFees from './pages/admin/StudentFees';
import AllFees from './pages/admin/AllFees';
import FeeForm from './pages/admin/FeeForm';
import DomainFees from './pages/admin/DomainFees';
import DomainFeeForm from './pages/admin/DomainFeeForm';
import DomainFeeDetails from './pages/admin/DomainFeeDetails';

// "/" sends the user to their own dashboard (or to the login page)
function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return <Loading text="Loading..." />;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={dashboardPathFor(user)} replace />;
}

/**
 * All the pages (routes) of the application.
 * /student/... pages need role STUDENT, /admin/... pages need role ADMIN (Accounts employee).
 */
function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/student"
        element={
          <ProtectedRoute role="STUDENT">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="fees" element={<MyFees />} />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="ADMIN">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="students" element={<StudentList />} />
        <Route path="students/:studentId" element={<StudentFees />} />
        <Route path="fees" element={<AllFees />} />
        <Route path="fees/new" element={<FeeForm />} />
        <Route path="fees/:feeId/edit" element={<FeeForm />} />
        <Route path="domain-fees" element={<DomainFees />} />
        <Route path="domain-fees/new" element={<DomainFeeForm />} />
        <Route path="domain-fees/:domainFeeId" element={<DomainFeeDetails />} />
        <Route path="domain-fees/:domainFeeId/edit" element={<DomainFeeForm />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
