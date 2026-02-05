import React, { useState, useEffect } from 'react';
import { 
  FiUsers, FiBriefcase, FiPackage, FiMessageSquare, 
  FiCheckCircle, FiClock, FiRefreshCw 
} from 'react-icons/fi';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalWorkers: 0,
    pendingWorkers: 0,
    totalBookings: 0,
    completedBookings: 0,
    activeBookings: 0,
    totalComplaints: 0,
    pendingComplaints: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      if (!refreshing) setLoading(true);
      
      console.log('Fetching dashboard data from API...');
      
      // Call actual backend API
      const response = await api.get('/admin/dashboard');
      
      console.log('API Response:', response.data);
      
      if (response.data.success) {
        setStats(response.data.data);
        
        // Create recent activity from real data
        const activities = [];
        
        if (response.data.data.pendingWorkers > 0) {
          activities.push({
            id: 1,
            type: 'worker',
            message: `${response.data.data.pendingWorkers} workers pending approval`,
            time: 'Just now',
            priority: 'high'
          });
        }
        
        if (response.data.data.activeBookings > 0) {
          activities.push({
            id: 2,
            type: 'booking',
            message: `${response.data.data.activeBookings} active bookings`,
            time: 'Live',
            priority: 'medium'
          });
        }
        
        if (response.data.data.pendingComplaints > 0) {
          activities.push({
            id: 3,
            type: 'complaint',
            message: `${response.data.data.pendingComplaints} complaints need attention`,
            time: 'Requires action',
            priority: 'high'
          });
        }
        
        // Add general stats
        activities.push({
          id: 4,
          type: 'stats',
          message: `Platform has ${response.data.data.totalUsers} users and ${response.data.data.totalWorkers} workers`,
          time: 'Overview',
          priority: 'low'
        });
        
        setRecentActivity(activities);
        
        if (!refreshing) {
          toast.success('Dashboard data loaded successfully');
        }
      } else {
        toast.error('Failed to load dashboard data');
      }
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      
      // Detailed error logging
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
        console.error('Response headers:', error.response.headers);
        
        if (error.response.status === 401) {
          toast.error('Session expired. Please login again.');
        } else if (error.response.status === 403) {
          toast.error('Access denied. Admin privileges required.');
        } else {
          toast.error(error.response.data?.message || 'Failed to load dashboard');
        }
      } else if (error.request) {
        console.error('No response received:', error.request);
        toast.error('Cannot connect to server. Check if backend is running.');
      } else {
        console.error('Error setting up request:', error.message);
        toast.error('Error: ' + error.message);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  if (loading) {
    return (
      <>
        <Navbar role="admin" />
        <div className="container">
          <div className="flex flex-col justify-center items-center min-h-[60vh]">
            <div className="loading-spinner mb-4"></div>
            <p className="text-lg font-medium">Loading dashboard data...</p>
            <p className="text-sm text-gray-500 mt-2">Connecting to backend server</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar role="admin" />
      <div className="container">
        <div className="page-header">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="page-title">Admin Dashboard</h1>
              <p className="page-subtitle">Real-time platform statistics</p>
            </div>
            <button 
              onClick={handleRefresh} 
              className="btn btn-outline flex items-center gap-2"
              disabled={refreshing}
            >
              <FiRefreshCw className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <StatCard 
            icon={<FiUsers />}
            value={stats.totalUsers}
            label="Total Users"
            color="bg-blue-500"
          />
          
          <StatCard 
            icon={<FiBriefcase />}
            value={stats.totalWorkers}
            label="Active Workers"
            color="bg-green-500"
          />
          
          <StatCard 
            icon={<FiClock />}
            value={stats.pendingWorkers}
            label="Pending Approvals"
            color="bg-yellow-500"
          />
          
          <StatCard 
            icon={<FiPackage />}
            value={stats.totalBookings}
            label="Total Bookings"
            color="bg-purple-500"
          />
          
          <StatCard 
            icon={<FiCheckCircle />}
            value={stats.completedBookings}
            label="Completed"
            color="bg-green-500"
          />
          
          <StatCard 
            icon={<FiMessageSquare />}
            value={stats.totalComplaints}
            label="Total Complaints"
            color="bg-red-500"
          />
          
          <StatCard 
            icon={<FiCheckCircle />}
            value={stats.activeBookings}
            label="Active Bookings"
            color="bg-orange-500"
          />
          
          <StatCard 
            icon={<FiMessageSquare />}
            value={stats.pendingComplaints}
            label="Pending Complaints"
            color="bg-pink-500"
          />
        </div>

        {/* Recent Activity & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          {/* Recent Activity */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Activity</h2>
              <p className="card-subtitle">Platform updates and notifications</p>
            </div>
            <div className="card-body">
              {recentActivity.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No recent activity</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div 
                      key={activity.id}
                      className={`p-4 rounded-lg border-l-4 ${
                        activity.priority === 'high' 
                          ? 'border-l-red-500 bg-red-50' 
                          : activity.priority === 'medium'
                          ? 'border-l-yellow-500 bg-yellow-50'
                          : 'border-l-blue-500 bg-blue-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{activity.message}</p>
                        <span className={`px-2 py-1 text-xs rounded ${
                          activity.priority === 'high' 
                            ? 'bg-red-100 text-red-800' 
                            : activity.priority === 'medium'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {activity.time}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Quick Actions</h2>
              <p className="card-subtitle">Common administrative tasks</p>
            </div>
            <div className="card-body">
              <div className="space-y-3">
                <a href="/admin/workers" className="btn btn-primary w-full flex items-center justify-center gap-2">
                  <FiBriefcase />
                  Review Pending Workers ({stats.pendingWorkers})
                </a>
                
                <a href="/admin/bookings" className="btn btn-secondary w-full flex items-center justify-center gap-2">
                  <FiPackage />
                  View Active Bookings ({stats.activeBookings})
                </a>
                
                <a href="/admin/complaints" className="btn btn-outline w-full flex items-center justify-center gap-2">
                  <FiMessageSquare />
                  Handle Complaints ({stats.pendingComplaints})
                </a>
                
                <a href="/admin/users" className="btn btn-outline w-full flex items-center justify-center gap-2">
                  <FiUsers />
                  Manage Users ({stats.totalUsers})
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// Stat Card Component
const StatCard = ({ icon, value, label, color }) => (
  <div className="stat-card">
    <div className={`stat-icon ${color}`}>
      {icon}
    </div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

export default AdminDashboard;