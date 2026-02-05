import React, { useState, useEffect } from 'react';
import { FiEye, FiMail, FiPhone, FiMapPin, FiUsers } from 'react-icons/fi';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users');
      
      if (response.data.success) {
        setUsers(response.data.data);
        toast.success(`Loaded ${response.data.count} users`);
      } else {
        toast.error('Failed to load users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error(error.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.phone?.includes(searchTerm)
  );

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container">
          <div className="flex flex-col justify-center items-center min-h-[60vh]">
            <div className="loading-spinner"></div>
            <p className="mt-4">Loading users...</p>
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
          <h1 className="page-title">Registered Users</h1>
          <p className="page-subtitle">View all registered users and their details</p>
        </div>

        <div className="card mb-3">
          <div className="card-body">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <FiUsers size={64} />
            </div>
            <h3 className="empty-title">No Users Found</h3>
            <p className="empty-text">
              {searchTerm 
                ? 'No users match your search criteria' 
                : 'No users have registered yet'}
            </p>
          </div>
        ) : (
          <div className="grid grid-3">
            {filteredUsers.map((user) => (
              <div key={user._id} className="card">
                <div className="card-header">
                  <h3 className="card-title">{user.name}</h3>
                  <p className="card-subtitle">ID: {user._id?.slice(-6).toUpperCase()}</p>
                </div>
                <div className="card-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiMail color="var(--primary)" />
                      <span style={{ fontSize: '0.9rem' }}>{user.email}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiPhone color="var(--primary)" />
                      <span style={{ fontSize: '0.9rem' }}>{user.phone}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <FiMapPin color="var(--primary)" style={{ marginTop: '0.2rem' }} />
                      <span style={{ fontSize: '0.9rem' }}>{user.address}</span>
                    </div>
                    <div style={{ 
                      marginTop: '0.5rem', 
                      paddingTop: '0.75rem', 
                      borderTop: '1px solid var(--gray-light)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.85rem'
                    }}>
                      <div>
                        <div style={{ color: 'var(--gray)' }}>Total Bookings</div>
                        <div style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--primary)' }}>
                          {user.totalBookings || 0}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--gray)' }}>Active</div>
                        <div style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--secondary)' }}>
                          {user.activeBookings || 0}
                        </div>
                      </div>
                    </div>
                    <button
                      className="btn btn-outline btn-sm w-full mt-2"
                      onClick={() => setSelectedUser(user)}
                    >
                      <FiEye /> View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedUser && (
          <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">User Details</h2>
                <button className="modal-close" onClick={() => setSelectedUser(null)}>
                  ×
                </button>
              </div>
              <div className="modal-body">
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <strong>User ID:</strong> {selectedUser._id}
                  </div>
                  <div>
                    <strong>Name:</strong> {selectedUser.name}
                  </div>
                  <div>
                    <strong>Email:</strong> {selectedUser.email}
                  </div>
                  <div>
                    <strong>Phone:</strong> {selectedUser.phone}
                  </div>
                  <div>
                    <strong>Address:</strong> {selectedUser.address}
                  </div>
                  <div>
                    <strong>Registered At:</strong> {new Date(selectedUser.createdAt).toLocaleString()}
                  </div>
                  <div style={{
                    background: 'var(--off-white)',
                    padding: '1rem',
                    borderRadius: '10px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '1rem'
                  }}>
                    <div>
                      <div style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>Total Bookings</div>
                      <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>
                        {selectedUser.totalBookings || 0}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>Active Bookings</div>
                      <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--secondary)' }}>
                        {selectedUser.activeBookings || 0}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminUsers;