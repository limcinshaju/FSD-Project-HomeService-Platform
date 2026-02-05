import React, { useState, useEffect } from 'react';
import { FiEye, FiMapPin, FiCheckCircle, FiClock } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const UserBookings = () => {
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
      const response = await api.get('/user/bookings');
      
      if (response.data.success) {
        setBookings(response.data.data);
        toast.success(`Loaded ${response.data.count} bookings`);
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
      'pending': <span className="badge badge-info"><FiClock /> Pending</span>,
      'cancelled': <span className="badge badge-error">Cancelled</span>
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
          <h1 className="page-title">My Bookings</h1>
          <p className="page-subtitle">Track and manage your service bookings</p>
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
                ? "You haven't made any bookings yet" 
                : `You don't have any ${filter} bookings`}
            </p>
            <Link to="/user/services" className="btn btn-primary mt-2">
              Book a Service
            </Link>
          </div>
        ) : (
          <div className="grid grid-2">
            {filteredBookings.map((booking) => (
              <div key={booking._id} className="card">
                <div className="card-header">
                  <div className="flex-between">
                    <h3 className="card-title">{booking.service}</h3>
                    {getStatusBadge(booking.status)}
                  </div>
                  <p className="card-subtitle">Booking ID: {booking._id?.slice(-6).toUpperCase()}</p>
                </div>
                <div className="card-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div>
                      <strong>Worker:</strong> {booking.workerId?.name || 'TBD'}
                    </div>
                    <div>
                      <strong>Date & Time:</strong> {new Date(booking.date).toLocaleDateString()} at {booking.time}
                    </div>
                    <div>
                      <strong>Address:</strong>
                      <div style={{ fontSize: '0.9rem', color: 'var(--gray)', marginTop: '0.25rem' }}>
                        {booking.address}
                      </div>
                    </div>
                    <div>
                      <strong>Amount:</strong> <span style={{ color: 'var(--primary)', fontSize: '1.1rem', fontWeight: '700' }}>₹{booking.amount}</span>
                    </div>
                    <div className="flex flex-gap mt-2">
                      <button
                        className="btn btn-outline btn-sm flex-1"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        <FiEye /> Details
                      </button>
                      {booking.status === 'in-progress' && (
                        <Link
                          to={`/user/track-worker/${booking._id}`}
                          className="btn btn-primary btn-sm flex-1"
                        >
                          <FiMapPin /> Track
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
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
                  <div className="flex-between">
                    <div>
                      <strong>Booking ID:</strong> {selectedBooking._id}
                    </div>
                    {getStatusBadge(selectedBooking.status)}
                  </div>
                  <div>
                    <strong>Service:</strong> {selectedBooking.service}
                  </div>
                  <div>
                    <strong>Worker:</strong> {selectedBooking.workerId?.name || 'To be assigned'}
                  </div>
                  {selectedBooking.workerId?.phone && (
                    <div>
                      <strong>Worker Phone:</strong> {selectedBooking.workerId.phone}
                    </div>
                  )}
                  <div>
                    <strong>Scheduled Date:</strong> {new Date(selectedBooking.date).toLocaleDateString()}
                  </div>
                  <div>
                    <strong>Scheduled Time:</strong> {selectedBooking.time}
                  </div>
                  <div>
                    <strong>Service Address:</strong>
                    <p style={{ marginTop: '0.25rem', color: 'var(--gray)' }}>
                      {selectedBooking.address}
                    </p>
                  </div>
                  <div>
                    <strong>Description:</strong>
                    <p style={{ marginTop: '0.25rem', color: 'var(--gray)' }}>
                      {selectedBooking.description}
                    </p>
                  </div>
                  <div>
                    <strong>Amount:</strong> <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--primary)' }}>₹{selectedBooking.amount}</span>
                  </div>
                  <div>
                    <strong>Payment Method:</strong> {selectedBooking.paymentMethod}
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

export default UserBookings;