import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { VideoCallProvider } from './context/VideoCallContext';
import IncomingCallNotification from './components/IncomingCallNotification';
import { useVideoCall } from './context/VideoCallContext';

// Public pages
import HomePage from './pages/public/HomePage';
import LoginPage from './pages/public/LoginPage';
import SignupPage from './pages/public/SignupPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';

// Patient pages
import PatientDashboard from './pages/patient/Dashboard';
import FindDoctor from './pages/patient/FindDoctor';
import DoctorProfilePage from './pages/patient/DoctorProfile';
import MyAppointments from './pages/patient/MyAppointments';
import MyPrescriptions from './pages/patient/MyPrescriptions';
import PatientPrescriptions from './pages/patient/Prescriptions';
import PatientLabReports from './pages/patient/LabReports';
import UploadLabReport from './pages/patient/UploadLabReport';
import LabTests from './pages/patient/LabTests';
import SymptomChecker from './pages/patient/SymptomChecker';
import Reminders from './pages/patient/Reminders';
import MedicineReminders from './pages/patient/MedicineReminders';
import PatientProfile from './pages/patient/Profile';
import MedicalHistory from './pages/patient/MedicalHistory';

// Doctor pages
import DoctorDashboard from './pages/doctor/Dashboard';
import DoctorAppointments from './pages/doctor/Appointments';
import DoctorAvailability from './pages/doctor/Availability';
import PatientManagement from './pages/doctor/PatientManagement';
import CreatePrescription from './pages/doctor/CreatePrescription';
import DoctorPrescriptions from './pages/doctor/Prescriptions';
import DoctorLabReports from './pages/doctor/LabReports';
import LabReviews from './pages/doctor/LabReviews';
import DoctorChat from './pages/doctor/DoctorChat';
import DoctorProfile from './pages/doctor/Profile';
import MyPatients from './pages/doctor/MyPatients';
import PatientRecord from './pages/doctor/PatientRecord';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import UserManagement from './pages/admin/UserManagement';
import DoctorApproval from './pages/admin/DoctorApproval';
import AppointmentOversight from './pages/admin/AppointmentOversight';
import AdminPrescriptions from './pages/admin/Prescriptions';
import NewsManagement from './pages/admin/NewsManagement';
import SystemLogs from './pages/admin/SystemLogs';
import Analytics from './pages/admin/Analytics';

// Shared pages
import Chat from './pages/shared/Chat';
import ChatPage from './pages/shared/ChatPage';
import Notifications from './pages/shared/Notifications';
import MedicalNews from './pages/shared/MedicalNews';
import VideoCall from './pages/shared/VideoCall';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" />;
  }
  
  return children;
};

// App Content with Video Call functionality
const AppContent = () => {
  const { incomingCall, acceptCall, rejectCall } = useVideoCall();

  return (
    <>
      {/* Incoming Call Notification */}
      {incomingCall && (
        <IncomingCallNotification
          callData={incomingCall}
          onAccept={acceptCall}
          onReject={rejectCall}
        />
      )}

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        
        {/* Patient routes */}
        <Route path="/patient/dashboard" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientDashboard />
          </ProtectedRoute>
        } />
        <Route path="/patient/find-doctor" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <FindDoctor />
          </ProtectedRoute>
        } />
        <Route path="/patient/doctor/:id" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <DoctorProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/patient/appointments" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <MyAppointments />
          </ProtectedRoute>
        } />
        <Route path="/patient/prescriptions" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientPrescriptions />
          </ProtectedRoute>
        } />
        <Route path="/patient/lab-reports" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientLabReports />
          </ProtectedRoute>
        } />
        <Route path="/patient/upload-report" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <UploadLabReport />
          </ProtectedRoute>
        } />
        <Route path="/patient/lab-tests" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <LabTests />
          </ProtectedRoute>
        } />
        <Route path="/patient/symptom-checker" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <SymptomChecker />
          </ProtectedRoute>
        } />
        <Route path="/patient/reminders" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <Reminders />
          </ProtectedRoute>
        } />
        <Route path="/patient/medicine-reminders" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <MedicineReminders />
          </ProtectedRoute>
        } />
        <Route path="/patient/profile" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientProfile />
          </ProtectedRoute>
        } />
        <Route path="/patient/medical-history" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <MedicalHistory />
          </ProtectedRoute>
        } />
        
        
        {/* Shared routes - available to both patient and doctor */}
        <Route path="/notifications" element={
          <ProtectedRoute allowedRoles={['patient', 'doctor']}>
            <Notifications />
          </ProtectedRoute>
        } />
        
        {/* Doctor routes */}
        <Route path="/doctor/dashboard" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorDashboard />
          </ProtectedRoute>
        } />
        <Route path="/doctor/appointments" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorAppointments />
          </ProtectedRoute>
        } />
        <Route path="/doctor/availability" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorAvailability />
          </ProtectedRoute>
        } />
        <Route path="/doctor/patients" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <PatientManagement />
          </ProtectedRoute>
        } />
        <Route path="/doctor/prescriptions" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorPrescriptions />
          </ProtectedRoute>
        } />
        <Route path="/doctor/prescriptions/create" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <CreatePrescription />
          </ProtectedRoute>
        } />
        <Route path="/doctor/lab-reports" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorLabReports />
          </ProtectedRoute>
        } />
        <Route path="/doctor/lab-reviews" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <LabReviews />
          </ProtectedRoute>
        } />
        <Route path="/doctor/chat" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorChat />
          </ProtectedRoute>
        } />
        <Route path="/doctor/profile" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorProfile />
          </ProtectedRoute>
        } />
        <Route path="/doctor/my-patients" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <MyPatients />
          </ProtectedRoute>
        } />
        <Route path="/doctor/patient-record/:patientId" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <PatientRecord />
          </ProtectedRoute>
        } />
        
        
        {/* Admin routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <UserManagement />
          </ProtectedRoute>
        } />
        <Route path="/admin/doctor-approval" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DoctorApproval />
          </ProtectedRoute>
        } />
        <Route path="/admin/appointments" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AppointmentOversight />
          </ProtectedRoute>
        } />
        <Route path="/admin/prescriptions" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminPrescriptions />
          </ProtectedRoute>
        } />
        <Route path="/admin/news" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <NewsManagement />
          </ProtectedRoute>
        } />
        <Route path="/admin/logs" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <SystemLogs />
          </ProtectedRoute>
        } />
        <Route path="/admin/analytics" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Analytics />
          </ProtectedRoute>
        } />
        
        {/* Shared routes (accessible by all authenticated users) */}
        <Route path="/chat" element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        } />
        <Route path="/chat/:roomId" element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        } />
        <Route path="/notifications" element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        } />
        <Route path="/news" element={
          <ProtectedRoute>
            <MedicalNews />
          </ProtectedRoute>
        } />
        <Route path="/video-call/:appointmentId" element={
          <ProtectedRoute allowedRoles={['doctor', 'patient']}>
            <VideoCall />
          </ProtectedRoute>
        } />
        
        {/* 404 route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <div className="App">
      <VideoCallProvider>
        <AppContent />
      </VideoCallProvider>
    </div>
  );
}

export default App;
