import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiMapPin, FiPhone, FiArrowLeft, FiNavigation } from 'react-icons/fi';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const UserTrackWorker = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [workerLocation, setWorkerLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookingDetails();
    // Simulate real-time location updates
    const interval = setInterval(() => {
      updateWorkerLocation();
    }, 5000);

    return () => clearInterval(interval);
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      // Replace with actual API call
      // const response = await api.get(`/user/bookings/${bookingId}`);
      
      // Mock data
      const mockBooking = {
        id: bookingId,
        service: 'Electrical',
        worker: {
          id: 'W002',
          name: 'Tom Brown',
          phone: '+91 9876543211',
          vehicle: 'Bike - KL 01 AB 1234'
        },
        date: '2026-02-02',
        time: '2:00 PM',
        status: 'in-progress',
        address: '456 Oak Ave, Town',
        estimatedArrival: '15 minutes'
      };

      setBooking(mockBooking);
      setWorkerLocation({
        lat: 10.5276,
        lng: 76.2144,
        lastUpdated: new Date()
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching booking details:', error);
      setLoading(false);
    }
  };

  const updateWorkerLocation = () => {
    // Simulate worker movement
    setWorkerLocation(prev => ({
      lat: prev.lat + (Math.random() - 0.5) * 0.001,
      lng: prev.lng + (Math.random() - 0.5) * 0.001,
      lastUpdated: new Date()
    }));
  };

  if (loading) {
    return (
      <>
        <Navbar role="user" />
        <div className="container">
          <div className="loading-spinner"></div>
        </div>
      </>
    );
  }

  if (!booking) {
    return (
      <>
        <Navbar role="user" />
        <div className="container">
          <div className="empty-state">
            <h3 className="empty-title">Booking Not Found</h3>
            <Link to="/user/bookings" className="btn btn-primary mt-2">
              Back to Bookings
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar role="user" />
      <div className="container">
        <div className="page-header">
          <Link to="/user/bookings" className="btn btn-outline btn-sm mb-2">
            <FiArrowLeft /> Back to Bookings
          </Link>
          <h1 className="page-title">Track Worker</h1>
          <p className="page-subtitle">Real-time location of your service worker</p>
        </div>

        <div className="grid grid-2">
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <div className="card-header">
              <h2 className="card-title">
                <FiMapPin /> Worker Location
              </h2>
              <p className="card-subtitle">
                Last updated: {workerLocation.lastUpdated.toLocaleTimeString()}
              </p>
            </div>
            <div className="card-body">
              {/* Map Placeholder - Replace with actual map integration (Google Maps, Leaflet, etc.) */}
              <div style={{
                width: '100%',
                height: '400px',
                background: 'linear-gradient(135deg, #0D7377 0%, #14FFEC 100%)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                color: 'white',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  left: '20px',
                  background: 'rgba(255, 255, 255, 0.95)',
                  padding: '1rem',
                  borderRadius: '10px',
                  color: 'var(--dark)',
                  boxShadow: 'var(--shadow-lg)'
                }}>
                  <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>
                    <FiNavigation style={{ display: 'inline', marginRight: '0.5rem' }} />
                    Worker En Route
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--gray)' }}>
                    ETA: {booking.estimatedArrival}
                  </div>
                </div>

                <FiMapPin size={64} />
                <p style={{ marginTop: '1rem', fontSize: '1.25rem', fontWeight: '600' }}>
                  Live Tracking Active
                </p>
                <p style={{ fontSize: '0.95rem', opacity: 0.9, maxWidth: '400px', textAlign: 'center', marginTop: '0.5rem' }}>
                  The worker's location is being tracked in real-time
                </p>
                <p style={{ fontSize: '0.85rem', opacity: 0.7, marginTop: '1rem' }}>
                  Coordinates: {workerLocation.lat.toFixed(4)}, {workerLocation.lng.toFixed(4)}
                </p>
                <p style={{ fontSize: '0.85rem', opacity: 0.7, marginTop: '0.5rem' }}>
                  (Integrate with Google Maps / Leaflet for actual map display)
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Booking Details</h2>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <strong>Booking ID:</strong>
                  <div style={{ color: 'var(--gray)', marginTop: '0.25rem' }}>{booking.id}</div>
                </div>
                <div>
                  <strong>Service:</strong>
                  <div style={{ color: 'var(--gray)', marginTop: '0.25rem' }}>{booking.service}</div>
                </div>
                <div>
                  <strong>Scheduled Date:</strong>
                  <div style={{ color: 'var(--gray)', marginTop: '0.25rem' }}>
                    {new Date(booking.date).toLocaleDateString()} at {booking.time}
                  </div>
                </div>
                <div>
                  <strong>Service Address:</strong>
                  <div style={{ color: 'var(--gray)', marginTop: '0.25rem' }}>{booking.address}</div>
                </div>
                <div>
                  <strong>Status:</strong>
                  <div style={{ marginTop: '0.25rem' }}>
                    <span className="badge badge-warning">In Progress</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Worker Information</h2>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <strong>Name:</strong>
                  <div style={{ color: 'var(--gray)', marginTop: '0.25rem' }}>{booking.worker.name}</div>
                </div>
                <div>
                  <strong>Phone:</strong>
                  <div style={{ marginTop: '0.25rem' }}>
                    <a 
                      href={`tel:${booking.worker.phone}`}
                      style={{ 
                        color: 'var(--primary)', 
                        textDecoration: 'none',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <FiPhone /> {booking.worker.phone}
                    </a>
                  </div>
                </div>
                <div>
                  <strong>Vehicle:</strong>
                  <div style={{ color: 'var(--gray)', marginTop: '0.25rem' }}>{booking.worker.vehicle}</div>
                </div>
                <div>
                  <strong>Estimated Arrival:</strong>
                  <div style={{ 
                    color: 'var(--primary)', 
                    fontWeight: '700',
                    fontSize: '1.25rem',
                    marginTop: '0.25rem'
                  }}>
                    {booking.estimatedArrival}
                  </div>
                </div>
                <a 
                  href={`tel:${booking.worker.phone}`}
                  className="btn btn-primary w-full mt-2"
                >
                  <FiPhone /> Call Worker
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="card mt-3" style={{
          background: 'linear-gradient(135deg, rgba(13, 115, 119, 0.1), rgba(20, 255, 236, 0.1))',
          borderLeft: '4px solid var(--primary)'
        }}>
          <div className="card-body">
            <h3 style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>💡 Tracking Information</h3>
            <p style={{ color: 'var(--gray)', fontSize: '0.95rem', lineHeight: '1.6', margin: 0 }}>
              The worker's location is updated in real-time. You can contact them directly if needed. 
              Please ensure someone is available at the service address at the scheduled time.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserTrackWorker;
