import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Show loading spinner
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-spinner"></div>
        <p className="ml-4">Loading...</p>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    // Store the attempted URL for redirect after login
    const from = location.pathname + location.search;
    toast.info('Please login to continue');
    return <Navigate to="/login" state={{ from }} replace />;
  }

  // Check role authorization
  if (role && user.role !== role) {
    toast.error(`Access denied. ${role} privileges required.`);
    
    // Redirect based on actual user role
    if (user.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (user.role === 'worker') {
      return <Navigate to="/worker/dashboard" replace />;
    } else {
      return <Navigate to="/user/dashboard" replace />;
    }
  }

  // Authorized - render children
  return children;
};

export default PrivateRoute;