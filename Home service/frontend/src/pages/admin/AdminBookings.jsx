import React, { useState, useEffect } from 'react';
import { FiEye, FiCheckCircle, FiClock, FiAlertCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    filterBookings();
  }, [filter, bookings]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/bookings');
      
      if (response.data.success) {
        setBookings(response.data.data);
        toast.success('Bookings loaded successfully');
      } else {
        toast.error('Failed to load bookings');
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error(error.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const filterBookings = () => {
    if (filter === 'all') {
      setFilteredBookings(bookings);
    } else {
      setFilteredBookings(bookings.filter(b => b.status === filter));
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'completed': <span className="badge badge-success"><FiCheckCircle /> Completed</span>,
      'in-progress': <span className="badge badge-warning"><FiClock /> In Progress</span>,
      'pending': <span className="badge badge-info"><FiAlertCircle /> Pending</span>,
      'cancelled': <span className="badge badge-error"><FiAlertCircle /> Cancelled</span>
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
            <p className="mt-4">Loading bookings...</p>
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
          <h1 className="page-title">All Bookings</h1>
          <p className="page-subtitle">View and manage all service bookings</p>
        </div>

        <div className="card mb-3">
          <div className="card-body">
            <div className="flex flex-gap">
              <button
                className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('all')}
              >
                All ({bookings.length})
              </button>
              <button
                className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('pending')}
              >
                Pending ({bookings.filter(b => b.status === 'pending').length})
              </button>
              <button
                className={`btn ${filter === 'in-progress' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('in-progress')}
              >
                In Progress ({bookings.filter(b => b.status === 'in-progress').length})
              </button>
              <button
                className={`btn ${filter === 'completed' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('completed')}
              >
                Completed ({bookings.filter(b => b.status === 'completed').length})
              </button>
            </div>
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3 className="empty-title">No Bookings Found</h3>
            <p className="empty-text">
              {filter === 'all' 
                ? 'No bookings have been created yet' 
                : `No ${filter} bookings found`}
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>User</th>
                  <th>Worker</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking._id}>
                    <td><strong>{booking._id?.slice(-6).toUpperCase()}</strong></td>
                    <td>
                      <div>
                        <div style={{ fontWeight: '600' }}>{booking.userId?.name || 'Unknown'}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>
                          {booking.userId?.email || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>
                        <div style={{ fontWeight: '600' }}>{booking.workerId?.name || 'Unknown'}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>
                          {booking.workerId?.serviceType || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td>{booking.service}</td>
                    <td>{new Date(booking.date).toLocaleDateString()}</td>
                    <td><strong>₹{booking.amount}</strong></td>
                    <td>{booking.paymentMethod}</td>
                    <td>{getStatusBadge(booking.status)}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        <FiEye /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedBooking && (
          <div className="modal-overlay" onClick={() => setSelectedBooking(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Booking Details</h2>
                <button className="modal-close" onClick={() => setSelectedBooking(null)}>
                  ×
                </button>
              </div>
              <div className="modal-body">
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <strong>Booking ID:</strong> {selectedBooking._id}
                  </div>
                  <div>
                    <strong>User:</strong> {selectedBooking.userId?.name} ({selectedBooking.userId?.email})
                  </div>
                  <div>
                    <strong>Worker:</strong> {selectedBooking.workerId?.name} - {selectedBooking.workerId?.serviceType}
                  </div>
                  <div>
                    <strong>Service:</strong> {selectedBooking.service}
                  </div>
                  <div>
                    <strong>Date:</strong> {new Date(selectedBooking.date).toLocaleDateString()}
                  </div>
                  <div>
                    <strong>Time:</strong> {selectedBooking.time}
                  </div>
                  <div>
                    <strong>Address:</strong> {selectedBooking.address}
                  </div>
                  <div>
                    <strong>Description:</strong> {selectedBooking.description}
                  </div>
                  <div>
                    <strong>Amount:</strong> ₹{selectedBooking.amount}
                  </div>
                  <div>
                    <strong>Payment Method:</strong> {selectedBooking.paymentMethod}
                  </div>
                  <div>
                    <strong>Status:</strong> {getStatusBadge(selectedBooking.status)}
                  </div>
                  {selectedBooking.completedAt && (
                    <div>
                      <strong>Completed At:</strong> {new Date(selectedBooking.completedAt).toLocaleString()}
                    </div>
                  )}
                  <div>
                    <strong>Created At:</strong> {new Date(selectedBooking.createdAt).toLocaleString()}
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

export default AdminBookings;