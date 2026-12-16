import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import LearnersPage from './pages/LearnersPage';
import InstructorsPage from './pages/InstructorsPage';
import LessonsPage from './pages/LessonsPage';
import CoursesPage from './pages/CoursesPage';
import PaymentsPage from './pages/PaymentsPage';
import LearnerPortal from './pages/LearnerPortal';
import InstructorPortal from './pages/InstructorPortal';

function ProtectedRoute({ roles, children }) {
  const { user, loading, getHomePath } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-navy-900 font-semibold">
        Loading DriveEase...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={getHomePath(user.role)} replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute roles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/learners"
                element={
                  <ProtectedRoute roles={['ADMIN', 'INSTRUCTOR']}>
                    <LearnersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/instructors"
                element={
                  <ProtectedRoute roles={['ADMIN']}>
                    <InstructorsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/lessons" element={<LessonsPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route
                path="/payments"
                element={
                  <ProtectedRoute roles={['ADMIN', 'LEARNER']}>
                    <PaymentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/learner-portal"
                element={
                  <ProtectedRoute roles={['LEARNER']}>
                    <LearnerPortal />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/instructor-portal"
                element={
                  <ProtectedRoute roles={['INSTRUCTOR']}>
                    <InstructorPortal />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
