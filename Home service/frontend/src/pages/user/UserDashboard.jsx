import React, { useState, useEffect } from 'react';
import { FiPackage, FiCheckCircle, FiClock, FiTool } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const UserDashboard = () => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    activeBookings: 0,
    completedBookings: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/user/dashboard');
      
      if (response.data.success) {
        setStats({
          totalBookings: response.data.data.totalBookings || 0,
          activeBookings: response.data.data.activeBookings || 0,
          completedBookings: response.data.data.completedBookings || 0
        });
        setRecentBookings(response.data.data.recentBookings || []);
        toast.success('Dashboard loaded successfully');
      } else {
        toast.error('Failed to load dashboard data');
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error(error.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'completed': <span className="badge badge-success"><FiCheckCircle /> Completed</span>,
      'in-progress': <span className="badge badge-warning"><FiClock /> In Progress</span>,
      'pending': <span className="badge badge-info"><FiClock /> Pending</span>
    };
    return badges[status] || status;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container">
          <div className="flex flex-col justify-center items-center min-h-[60vh]">
            <div className="loading-spinner"></div>
            <p className="mt-4">Loading dashboard...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Welcome Back!</h1>
          <p className="page-subtitle">Manage your home services and bookings</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <FiPackage />
            </div>
            <div className="stat-value">{stats.totalBookings}</div>
            <div className="stat-label">Total Bookings</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
              <FiClock />
            </div>
            <div className="stat-value">{stats.activeBookings}</div>
            <div className="stat-label">Active Bookings</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
              <FiCheckCircle />
            </div>
            <div className="stat-value">{stats.completedBookings}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>

        <div className="grid grid-2">
          <div className="card">
            <div className="card-header">
              <div className="flex-between">
                <h2 className="card-title">Recent Bookings</h2>
                <Link to="/user/bookings" className="auth-link">View All</Link>
              </div>
            </div>
            <div className="card-body">
              {recentBookings.length === 0 ? (
                <div className="empty-state">
                  <p className="empty-text">No recent bookings</p>
                  <Link to="/user/services" className="btn btn-primary btn-sm mt-2">
                    Book a Service
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {recentBookings.map((booking) => (
                    <div 
                      key={booking._id} 
                      style={{ 
                        padding: '1rem', 
                        background: 'var(--off-white)', 
                        borderRadius: '10px',
                        borderLeft: '4px solid var(--primary)'
                      }}
                    >
                      <div className="flex-between mb-1">
                        <strong>{booking.service}</strong>
                        {getStatusBadge(booking.status)}
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--gray)' }}>
                        Worker: {booking.workerId?.name || 'TBD'}
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--gray)' }}>
                        Date: {new Date(booking.date).toLocaleDateString()}
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: '600', marginTop: '0.5rem' }}>
                        ₹{booking.amount}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Quick Actions</h2>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <Link to="/user/services" className="btn btn-primary w-full">
                  <FiTool />
                  Book a Service
                </Link>
                <Link to="/user/bookings" className="btn btn-secondary w-full">
                  <FiPackage />
                  My Bookings
                </Link>
                <Link to="/user/complaints" className="btn btn-outline w-full">
                  Raise a Complaint
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserDashboard;