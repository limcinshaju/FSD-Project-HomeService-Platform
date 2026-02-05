import React, { useState, useEffect } from 'react';
import { FiCheck, FiX, FiCheckCircle, FiClock, FiMapPin, FiPhone } from 'react-icons/fi';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const WorkerRequests = () => {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [filter, requests]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await api.get('/worker/requests');
      
      if (response.data.success) {
        setRequests(response.data.data);
        toast.success(`Loaded ${response.data.count} requests`);
      } else {
        toast.error('Failed to load requests');
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast.error(error.message || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const filterRequests = () => {
    if (filter === 'all') {
      setFilteredRequests(requests);
    } else {
      setFilteredRequests(requests.filter(r => r.status === filter));
    }
  };

  const handleAccept = async (requestId) => {
    try {
      const response = await api.put(`/worker/requests/${requestId}/accept`);
      
      if (response.data.success) {
        toast.success('Request accepted!');
        fetchRequests(); // Refresh the list
        setSelectedRequest(null);
      } else {
        toast.error(response.data.message || 'Failed to accept request');
      }
    } catch (error) {
      console.error('Error accepting request:', error);
      toast.error(error.message || 'Failed to accept request');
    }
  };

  const handleReject = async (requestId) => {
    try {
      const response = await api.put(`/worker/requests/${requestId}/reject`);
      
      if (response.data.success) {
        toast.success('Request rejected');
        fetchRequests(); // Refresh the list
        setSelectedRequest(null);
      } else {
        toast.error(response.data.message || 'Failed to reject request');
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      toast.error(error.message || 'Failed to reject request');
    }
  };

  const handleComplete = async (requestId) => {
    try {
      const response = await api.put(`/worker/requests/${requestId}/complete`);
      
      if (response.data.success) {
        toast.success('Job marked as completed!');
        fetchRequests(); // Refresh the list
        setSelectedRequest(null);
      } else {
        toast.error(response.data.message || 'Failed to complete job');
      }
    } catch (error) {
      console.error('Error completing job:', error);
      toast.error(error.message || 'Failed to complete job');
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
            <p className="mt-4">Loading requests...</p>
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
          <h1 className="page-title">Work Requests</h1>
          <p className="page-subtitle">Manage your service requests</p>
        </div>

        <div className="card mb-3">
          <div className="card-body">
            <div className="flex flex-gap">
              <button
                className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('all')}
              >
                All ({requests.length})
              </button>
              <button
                className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('pending')}
              >
                Pending ({requests.filter(r => r.status === 'pending').length})
              </button>
              <button
                className={`btn ${filter === 'in-progress' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('in-progress')}
              >
                In Progress ({requests.filter(r => r.status === 'in-progress').length})
              </button>
              <button
                className={`btn ${filter === 'completed' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('completed')}
              >
                Completed ({requests.filter(r => r.status === 'completed').length})
              </button>
            </div>
          </div>
        </div>

        {filteredRequests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3 className="empty-title">No Requests Found</h3>
            <p className="empty-text">
              {filter === 'all' 
                ? 'No work requests available at the moment' 
                : `No ${filter} requests found`}
            </p>
          </div>
        ) : (
          <div className="grid grid-2">
            {filteredRequests.map((request) => (
              <div key={request._id} className="card">
                <div className="card-header">
                  <div className="flex-between">
                    <h3 className="card-title">{request.service}</h3>
                    {getStatusBadge(request.status)}
                  </div>
                  <p className="card-subtitle">ID: {request._id?.slice(-6).toUpperCase()}</p>
                </div>
                <div className="card-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div>
                      <strong>Customer:</strong> {request.userId?.name || 'Unknown'}
                    </div>
                    <div>
                      <strong>Phone:</strong> {request.userId?.phone || 'N/A'}
                    </div>
                    <div>
                      <strong>Date & Time:</strong> {new Date(request.date).toLocaleDateString()} at {request.time}
                    </div>
                    <div>
                      <strong>Address:</strong>
                      <div style={{ fontSize: '0.9rem', color: 'var(--gray)', marginTop: '0.25rem' }}>
                        {request.address}
                      </div>
                    </div>
                    <div>
                      <strong>Amount:</strong> <span style={{ color: 'var(--primary)', fontSize: '1.1rem', fontWeight: '700' }}>₹{request.amount}</span>
                    </div>
                    
                    <div className="flex flex-gap mt-2">
                      <button
                        className="btn btn-outline btn-sm flex-1"
                        onClick={() => setSelectedRequest(request)}
                      >
                        View Details
                      </button>
                      
                      {request.status === 'pending' && (
                        <>
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleAccept(request._id)}
                          >
                            <FiCheck />
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleReject(request._id)}
                          >
                            <FiX />
                          </button>
                        </>
                      )}
                      
                      {request.status === 'in-progress' && (
                        <button
                          className="btn btn-success btn-sm flex-1"
                          onClick={() => handleComplete(request._id)}
                        >
                          <FiCheckCircle /> Complete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedRequest && (
          <div className="modal-overlay" onClick={() => setSelectedRequest(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Request Details</h2>
                <button className="modal-close" onClick={() => setSelectedRequest(null)}>
                  ×
                </button>
              </div>
              <div className="modal-body">
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div className="flex-between">
                    <div>
                      <strong>Request ID:</strong> {selectedRequest._id}
                    </div>
                    {getStatusBadge(selectedRequest.status)}
                  </div>
                  <div>
                    <strong>Service:</strong> {selectedRequest.service}
                  </div>
                  <div>
                    <strong>Customer:</strong> {selectedRequest.userId?.name}
                  </div>
                  <div>
                    <strong>Customer Email:</strong> {selectedRequest.userId?.email}
                  </div>
                  <div>
                    <strong>Customer Phone:</strong>
                    <a 
                      href={`tel:${selectedRequest.userId?.phone}`}
                      style={{ 
                        color: 'var(--primary)', 
                        textDecoration: 'none',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginTop: '0.25rem'
                      }}
                    >
                      <FiPhone /> {selectedRequest.userId?.phone}
                    </a>
                  </div>
                  <div>
                    <strong>Scheduled Date:</strong> {new Date(selectedRequest.date).toLocaleDateString()}
                  </div>
                  <div>
                    <strong>Scheduled Time:</strong> {selectedRequest.time}
                  </div>
                  <div>
                    <strong>Service Address:</strong>
                    <p style={{ marginTop: '0.25rem', color: 'var(--gray)' }}>
                      <FiMapPin style={{ display: 'inline', marginRight: '0.25rem' }} />
                      {selectedRequest.address}
                    </p>
                  </div>
                  <div>
                    <strong>Description:</strong>
                    <p style={{ marginTop: '0.25rem', color: 'var(--gray)' }}>
                      {selectedRequest.description}
                    </p>
                  </div>
                  <div>
                    <strong>Payment Method:</strong> {selectedRequest.paymentMethod}
                  </div>
                  <div>
                    <strong>Amount:</strong> <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--primary)' }}>₹{selectedRequest.amount}</span>
                  </div>
                  {selectedRequest.completedAt && (
                    <div>
                      <strong>Completed At:</strong> {new Date(selectedRequest.completedAt).toLocaleString()}
                    </div>
                  )}
                  <div>
                    <strong>Created At:</strong> {new Date(selectedRequest.createdAt).toLocaleString()}
                  </div>

                  {selectedRequest.status === 'pending' && (
                    <div className="flex flex-gap mt-2">
                      <button
                        className="btn btn-success flex-1"
                        onClick={() => handleAccept(selectedRequest._id)}
                      >
                        <FiCheck /> Accept Request
                      </button>
                      <button
                        className="btn btn-danger flex-1"
                        onClick={() => handleReject(selectedRequest._id)}
                      >
                        <FiX /> Reject
                      </button>
                    </div>
                  )}

                  {selectedRequest.status === 'in-progress' && (
                    <button
                      className="btn btn-success w-full"
                      onClick={() => handleComplete(selectedRequest._id)}
                    >
                      <FiCheckCircle /> Mark as Completed
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default WorkerRequests;