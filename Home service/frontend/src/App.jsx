import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './pages/Styles/App.css';

// Auth Pages
import Login from './pages/auth/Login.jsx';
import UserRegister from './pages/auth/UserRegister.jsx';
import WorkerRegister from './pages/auth/WorkerRegister.jsx';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminBookings from './pages/admin/AdminBookings.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminWorkers from './pages/admin/AdminWorkers.jsx';
import AdminComplaints from './pages/admin/AdminComplaints.jsx';

// User Pages
import UserDashboard from './pages/user/UserDashboard.jsx';
import UserServices from './pages/user/UserServices.jsx';
import UserBookings from './pages/user/UserBookings.jsx';
import UserComplaints from './pages/user/UserComplaints.jsx';
import UserTrackWorker from './pages/user/UserTrackWorker.jsx';

// Worker Pages
import WorkerDashboard from './pages/worker/WorkerDashboard.jsx';
import WorkerRequests from './pages/worker/WorkerRequests.jsx';
import WorkerProfile from './pages/worker/WorkerProfile.jsx';
import WorkerBalance from './pages/worker/WorkerBalance.jsx';

// Components
import PrivateRoute from './components/PrivateRoute.jsx';

// Context Provider
import { AuthProvider } from './context/AuthContext.jsx';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register/user" element={<UserRegister />} />
            <Route path="/register/worker" element={<WorkerRegister />} />

            {/* Admin Routes - Protected */}
            <Route path="/admin/dashboard" element={
              <PrivateRoute role="admin">
                <AdminDashboard />
              </PrivateRoute>
            } />
            <Route path="/admin/bookings" element={
              <PrivateRoute role="admin">
                <AdminBookings />
              </PrivateRoute>
            } />
            <Route path="/admin/users" element={
              <PrivateRoute role="admin">
                <AdminUsers />
              </PrivateRoute>
            } />
            <Route path="/admin/workers" element={
              <PrivateRoute role="admin">
                <AdminWorkers />
              </PrivateRoute>
            } />
            <Route path="/admin/complaints" element={
              <PrivateRoute role="admin">
                <AdminComplaints />
              </PrivateRoute>
            } />

            {/* User Routes - Protected */}
            <Route path="/user/dashboard" element={
              <PrivateRoute role="user">
                <UserDashboard />
              </PrivateRoute>
            } />
            <Route path="/user/services" element={
              <PrivateRoute role="user">
                <UserServices />
              </PrivateRoute>
            } />
            <Route path="/user/bookings" element={
              <PrivateRoute role="user">
                <UserBookings />
              </PrivateRoute>
            } />
            <Route path="/user/complaints" element={
              <PrivateRoute role="user">
                <UserComplaints />
              </PrivateRoute>
            } />
            <Route path="/user/track-worker/:bookingId" element={
              <PrivateRoute role="user">
                <UserTrackWorker />
              </PrivateRoute>
            } />

            {/* Worker Routes - Protected */}
            <Route path="/worker/dashboard" element={
              <PrivateRoute role="worker">
                <WorkerDashboard />
              </PrivateRoute>
            } />
            <Route path="/worker/requests" element={
              <PrivateRoute role="worker">
                <WorkerRequests />
              </PrivateRoute>
            } />
            <Route path="/worker/profile" element={
              <PrivateRoute role="worker">
                <WorkerProfile />
              </PrivateRoute>
            } />
            <Route path="/worker/balance" element={
              <PrivateRoute role="worker">
                <WorkerBalance />
              </PrivateRoute>
            } />

            {/* Fallback Route */}
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
          
          <ToastContainer 
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;