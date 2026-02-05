import React, { useState, useEffect } from 'react';
import { FiTool, FiZap, FiDroplet, FiWind, FiHome, FiSettings } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const UserServices = () => {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingData, setBookingData] = useState({
    date: '',
    time: '',
    address: user?.address || '',
    paymentMethod: 'cash',
    description: '',
    amount: 0
  });
  const [loading, setLoading] = useState(true);
  const [loadingWorkers, setLoadingWorkers] = useState(false);

  const serviceIcons = {
    'plumbing': <FiDroplet />,
    'electrical': <FiZap />,
    'carpentry': <FiTool />,
    'ac-repair': <FiWind />,
    'painting': <FiHome />,
    'cleaning': <FiSettings />,
    'appliance-repair': <FiSettings />,
    'gardening': <FiHome />
  };

  const serviceColors = {
    'plumbing': '#3B82F6',
    'electrical': '#F59E0B',
    'carpentry': '#8B5CF6',
    'ac-repair': '#10B981',
    'painting': '#EF4444',
    'cleaning': '#06B6D4',
    'appliance-repair': '#EC4899',
    'gardening': '#84CC16'
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await api.get('/user/services');
      
      if (response.data.success) {
        setServices(response.data.data);
      } else {
        toast.error('Failed to load services');
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error(error.message || 'Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkersForService = async (serviceType) => {
    try {
      setLoadingWorkers(true);
      const response = await api.get(`/user/services/${serviceType}/workers`);
      
      if (response.data.success) {
        setWorkers(response.data.data);
        if (response.data.data.length === 0) {
          toast.info('No workers available for this service at the moment');
        }
      } else {
        toast.error('Failed to load workers');
      }
    } catch (error) {
      console.error('Error fetching workers:', error);
      toast.error(error.message || 'Failed to load workers');
    } finally {
      setLoadingWorkers(false);
    }
  };

  const handleServiceClick = (service) => {
    setSelectedService(service);
    fetchWorkersForService(service.type);
  };

  const handleWorkerSelect = (worker) => {
    setSelectedWorker(worker);
    setBookingData({
      ...bookingData,
      amount: 500 // Default amount, can be customized
    });
    setShowBookingModal(true);
  };

  const handleBookingChange = (e) => {
    setBookingData({
      ...bookingData,
      [e.target.name]: e.target.value
    });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.post('/user/bookings', {
        workerId: selectedWorker._id,
        service: selectedService.name,
        date: bookingData.date,
        time: bookingData.time,
        address: bookingData.address,
        description: bookingData.description,
        amount: bookingData.amount,
        paymentMethod: bookingData.paymentMethod
      });

      if (response.data.success) {
        toast.success('Booking created successfully!');
        setShowBookingModal(false);
        setSelectedService(null);
        setSelectedWorker(null);
        setBookingData({
          date: '',
          time: '',
          address: user?.address || '',
          paymentMethod: 'cash',
          description: '',
          amount: 0
        });
      } else {
        toast.error(response.data.message || 'Failed to create booking');
      }
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error(error.message || 'Failed to create booking');
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container">
          <div className="flex flex-col justify-center items-center min-h-[60vh]">
            <div className="loading-spinner"></div>
            <p className="mt-4">Loading services...</p>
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
          <h1 className="page-title">Available Services</h1>
          <p className="page-subtitle">Choose a service and book a professional worker</p>
        </div>

        {!selectedService ? (
          <div className="grid grid-3">
            {services.map((service) => (
              <div 
                key={service.id} 
                className="card" 
                style={{ cursor: 'pointer' }}
                onClick={() => handleServiceClick(service)}
              >
                <div className="card-body">
                  <div style={{ 
                    width: '60px', 
                    height: '60px', 
                    borderRadius: '12px',
                    background: `linear-gradient(135deg, ${serviceColors[service.type] || '#0D7377'}, ${serviceColors[service.type] || '#0D7377'}dd)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '1.75rem',
                    marginBottom: '1rem'
                  }}>
                    {serviceIcons[service.type] || <FiTool />}
                  </div>
                  <h3 className="card-title">{service.name}</h3>
                  <p style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>
                    Professional {service.name.toLowerCase()} services
                  </p>
                  <button className="btn btn-primary btn-sm w-full mt-3">
                    Select Service
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="card mb-3">
              <div className="card-body">
                <div className="flex-between">
                  <div>
                    <h2 className="card-title">{selectedService.name}</h2>
                    <p className="card-subtitle">Select a worker to continue</p>
                  </div>
                  <button 
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setSelectedService(null);
                      setWorkers([]);
                    }}
                  >
                    ← Back to Services
                  </button>
                </div>
              </div>
            </div>

            {loadingWorkers ? (
              <div className="flex flex-col justify-center items-center" style={{ padding: '3rem' }}>
                <div className="loading-spinner"></div>
                <p className="mt-4">Loading workers...</p>
              </div>
            ) : workers.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔧</div>
                <h3 className="empty-title">No Workers Available</h3>
                <p className="empty-text">No workers are available for this service at the moment</p>
                <button 
                  className="btn btn-primary mt-2"
                  onClick={() => {
                    setSelectedService(null);
                    setWorkers([]);
                  }}
                >
                  Choose Another Service
                </button>
              </div>
            ) : (
              <div className="grid grid-3">
                {workers.map((worker) => (
                  <div key={worker._id} className="card">
                    <div className="card-header">
                      <h3 className="card-title">{worker.name}</h3>
                      <p className="card-subtitle">{worker.experience} years experience</p>
                    </div>
                    <div className="card-body">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--gray)' }}>Rating</span>
                          <span style={{ fontWeight: '600', color: 'var(--primary)' }}>
                            ⭐ {worker.stats?.rating || 'New'}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--gray)' }}>Completed Jobs</span>
                          <span style={{ fontWeight: '600' }}>{worker.stats?.completedJobs || 0}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--gray)' }}>Location</span>
                          <span style={{ fontWeight: '600', fontSize: '0.85rem' }}>{worker.address?.substring(0, 20)}...</span>
                        </div>
                        <button
                          className="btn btn-primary w-full mt-2"
                          onClick={() => handleWorkerSelect(worker)}
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {showBookingModal && (
          <div className="modal-overlay" onClick={() => setShowBookingModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Book Service</h2>
                <button className="modal-close" onClick={() => setShowBookingModal(false)}>
                  ×
                </button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleBookingSubmit}>
                  <div className="form-group">
                    <label className="form-label">Service</label>
                    <input
                      type="text"
                      className="form-input"
                      value={selectedService.name}
                      readOnly
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Worker</label>
                    <input
                      type="text"
                      className="form-input"
                      value={`${selectedWorker.name} - ${selectedWorker.experience} years exp`}
                      readOnly
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Preferred Date</label>
                    <input
                      type="date"
                      name="date"
                      className="form-input"
                      value={bookingData.date}
                      onChange={handleBookingChange}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Preferred Time</label>
                    <input
                      type="time"
                      name="time"
                      className="form-input"
                      value={bookingData.time}
                      onChange={handleBookingChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Service Address</label>
                    <textarea
                      name="address"
                      className="form-textarea"
                      value={bookingData.address}
                      onChange={handleBookingChange}
                      placeholder="Enter the address where service is needed"
                      rows="3"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                      name="description"
                      className="form-textarea"
                      value={bookingData.description}
                      onChange={handleBookingChange}
                      placeholder="Describe the work that needs to be done"
                      rows="3"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Estimated Amount (₹)</label>
                    <input
                      type="number"
                      name="amount"
                      className="form-input"
                      value={bookingData.amount}
                      onChange={handleBookingChange}
                      min="100"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Payment Method</label>
                    <select
                      name="paymentMethod"
                      className="form-select"
                      value={bookingData.paymentMethod}
                      onChange={handleBookingChange}
                      required
                    >
                      <option value="cash">Cash on Service</option>
                      <option value="online">Online Payment</option>
                    </select>
                  </div>

                  <button type="submit" className="btn btn-primary w-full btn-lg">
                    Confirm Booking
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default UserServices;