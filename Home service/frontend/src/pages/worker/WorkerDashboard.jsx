import React, { useState, useEffect } from 'react';
import { FiPackage, FiCheckCircle, FiClock, FiDollarSign } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const WorkerDashboard = () => {
  const [stats, setStats] = useState({
    totalJobs: 0,
    completedJobs: 0,
    pendingRequests: 0,
    totalEarnings: 0
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/worker/dashboard');
      
      if (response.data.success) {
        setStats({
          totalJobs: response.data.data.totalJobs || 0,
          completedJobs: response.data.data.completedJobs || 0,
          pendingRequests: response.data.data.pendingRequests || 0,
          totalEarnings: response.data.data.totalEarnings || 0
        });
        setRecentJobs(response.data.data.recentJobs || []);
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
          <h1 className="page-title">Worker Dashboard</h1>
          <p className="page-subtitle">Manage your jobs and track your earnings</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <FiPackage />
            </div>
            <div className="stat-value">{stats.totalJobs}</div>
            <div className="stat-label">Total Jobs</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
              <FiCheckCircle />
            </div>
            <div className="stat-value">{stats.completedJobs}</div>
            <div className="stat-label">Completed Jobs</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
              <FiClock />
            </div>
            <div className="stat-value">{stats.pendingRequests}</div>
            <div className="stat-label">Pending Requests</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8B5CF6, #A78BFA)' }}>
              <FiDollarSign />
            </div>
            <div className="stat-value">₹{stats.totalEarnings}</div>
            <div className="stat-label">Total Earnings</div>
          </div>
        </div>

        <div className="grid grid-2">
          <div className="card">
            <div className="card-header">
              <div className="flex-between">
                <h2 className="card-title">Recent Jobs</h2>
                <Link to="/worker/requests" className="auth-link">View All</Link>
              </div>
            </div>
            <div className="card-body">
              {recentJobs.length === 0 ? (
                <div className="empty-state">
                  <p className="empty-text">No recent jobs</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {recentJobs.map((job) => (
                    <div 
                      key={job._id} 
                      style={{ 
                        padding: '1rem', 
                        background: 'var(--off-white)', 
                        borderRadius: '10px',
                        borderLeft: '4px solid var(--primary)'
                      }}
                    >
                      <div className="flex-between mb-1">
                        <strong>{job.service}</strong>
                        {getStatusBadge(job.status)}
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--gray)' }}>
                        Customer: {job.userId?.name || 'Unknown'}
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--gray)' }}>
                        Date: {new Date(job.date).toLocaleDateString()}
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: '600', marginTop: '0.5rem' }}>
                        ₹{job.amount}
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
                <Link to="/worker/requests" className="btn btn-primary w-full">
                  <FiPackage />
                  View Requests
                </Link>
                <Link to="/worker/balance" className="btn btn-secondary w-full">
                  <FiDollarSign />
                  Check Balance
                </Link>
                <Link to="/worker/profile" className="btn btn-outline w-full">
                  Edit Profile
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WorkerDashboard;