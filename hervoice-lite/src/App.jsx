import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Public pages
import AwarenessPage from './pages/public/AwarenessPage'
import LoginPage from './pages/public/LoginPage'
import RegisterPage from './pages/public/RegisterPage'

// Reporter pages
import ReporterDashboard from './pages/reporter/ReporterDashboard'
import SubmitComplaint from './pages/reporter/SubmitComplaint'
import MyComplaints from './pages/reporter/MyComplaints'
import ComplaintDetails from './pages/reporter/ComplaintDetails'

// Gender Affairs pages
import GenderDashboard from './pages/gender-affairs/GenderDashboard'
import ComplaintReview from './pages/gender-affairs/ComplaintReview'
import InvestigationReports from './pages/gender-affairs/InvestigationReports'

// Investigator pages
import InvestigatorDashboard from './pages/investigator/InvestigatorDashboard'
import AssignedComplaint from './pages/investigator/AssignedComplaint'

// President pages
import PresidentDashboard from './pages/president/PresidentDashboard'
import ReportReview from './pages/president/ReportReview'

function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }
  return children
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<AwarenessPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Reporter */}
      <Route path="/reporter/dashboard" element={
        <ProtectedRoute allowedRoles={['reporter']}><ReporterDashboard /></ProtectedRoute>
      } />
      <Route path="/reporter/submit" element={
        <ProtectedRoute allowedRoles={['reporter']}><SubmitComplaint /></ProtectedRoute>
      } />
      <Route path="/reporter/complaints" element={
        <ProtectedRoute allowedRoles={['reporter']}><MyComplaints /></ProtectedRoute>
      } />
      <Route path="/reporter/complaints/:id" element={
        <ProtectedRoute allowedRoles={['reporter']}><ComplaintDetails /></ProtectedRoute>
      } />

      {/* Gender Affairs */}
      <Route path="/gender-affairs/dashboard" element={
        <ProtectedRoute allowedRoles={['gender_affairs']}><GenderDashboard /></ProtectedRoute>
      } />
      <Route path="/gender-affairs/complaints/:id" element={
        <ProtectedRoute allowedRoles={['gender_affairs']}><ComplaintReview /></ProtectedRoute>
      } />
      <Route path="/gender-affairs/reports" element={
        <ProtectedRoute allowedRoles={['gender_affairs']}><InvestigationReports /></ProtectedRoute>
      } />

      {/* Investigator */}
      <Route path="/investigator/dashboard" element={
        <ProtectedRoute allowedRoles={['investigator']}><InvestigatorDashboard /></ProtectedRoute>
      } />
      <Route path="/investigator/complaints/:id" element={
        <ProtectedRoute allowedRoles={['investigator']}><AssignedComplaint /></ProtectedRoute>
      } />

      {/* President */}
      <Route path="/president/dashboard" element={
        <ProtectedRoute allowedRoles={['president']}><PresidentDashboard /></ProtectedRoute>
      } />
      <Route path="/president/reports/:id" element={
        <ProtectedRoute allowedRoles={['president']}><ReportReview /></ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
