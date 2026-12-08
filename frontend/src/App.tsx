import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './features/auth/AuthContext';
import { SocketProvider } from './features/socket/SocketProvider';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { Toaster } from 'react-hot-toast';
import ChatWidget from './components/ChatWidget';
// Add this import
import ProfilePage from './pages/ProfilePage';



import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminHomePage from './pages/AdminHomePage';
import AdminComplaintsPage from './pages/AdminComplaintsPage';
import AdminMapPage from './pages/AdminMapPage';
import CitizenHomePage from './pages/CitizenHomePage';
import ReportIssuePage from './pages/ReportIssuePage';
import MyComplaintsPage from './pages/MyComplaintsPage';
import ComplaintDetailPage from './pages/ComplaintDetailPage';
import WorkerHomePage from './pages/WorkerHomePage';
import WorkerAssignmentsPage from './pages/WorkerAssignmentsPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          {/* Global Toast Container for Real-Time Notifications */}
          <Toaster 
            position="top-right" 
            toastOptions={{ 
              style: { background: '#1e293b', color: '#fff', borderRadius: '12px' } 
            }} 
          />
          
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/profile" element={<ProfilePage />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute roles={['ADMIN', 'DEPT_MANAGER']}><AdminHomePage /></ProtectedRoute>} />
            <Route path="/admin/complaints" element={<ProtectedRoute roles={['ADMIN', 'DEPT_MANAGER']}><AdminComplaintsPage /></ProtectedRoute>} />
            <Route path="/admin/map" element={<ProtectedRoute roles={['ADMIN', 'DEPT_MANAGER']}><AdminMapPage /></ProtectedRoute>} />

            {/* Citizen Routes */}
            <Route path="/citizen" element={<ProtectedRoute roles={['CITIZEN']}><CitizenHomePage /></ProtectedRoute>} />
            <Route path="/citizen/report" element={<ProtectedRoute roles={['CITIZEN']}><ReportIssuePage /></ProtectedRoute>} />
            <Route path="/citizen/complaints" element={<ProtectedRoute roles={['CITIZEN']}><MyComplaintsPage /></ProtectedRoute>} />
            <Route path="/citizen/complaints/:id" element={<ProtectedRoute roles={['CITIZEN']}><ComplaintDetailPage /></ProtectedRoute>} />

            {/* Worker Routes */}
            <Route path="/worker" element={<ProtectedRoute roles={['WORKER']}><WorkerHomePage /></ProtectedRoute>} />
            <Route path="/worker/assignments" element={<ProtectedRoute roles={['WORKER']}><WorkerAssignmentsPage /></ProtectedRoute>} />

            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
          
          {/* Floating AI Chatbot */}
          <ChatWidget />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}