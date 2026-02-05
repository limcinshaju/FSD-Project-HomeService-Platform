import React, { useState, useEffect } from 'react';
import { FiEye, FiCheck, FiX, FiMail, FiPhone, FiBriefcase, FiFileText } from 'react-icons/fi';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const AdminWorkers = () => {
  const [workers, setWorkers] = useState([]);
  const [filteredWorkers, setFilteredWorkers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedWorker, setSelectedWorker] = useState(null);

  useEffect(() => {
    fetchWorkers();
  }, []);

  useEffect(() => {
    filterWorkers();
  }, [filter, workers]);

  const fetchWorkers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/workers');
      
      if (response.data.success) {
        setWorkers(response.data.data);
        toast.success(`Loaded ${response.data.count} workers`);
      } else {
        toast.error('Failed to load workers');
      }
    } catch (error) {
      console.error('Error fetching workers:', error);
      toast.error(error.message || 'Failed to load workers');
    } finally {
      setLoading(false);
    }
  };

  const filterWorkers = () => {
    if (filter === 'all') {
      setFilteredWorkers(workers);
    } else {
      setFilteredWorkers(workers.filter(w => w.status === filter));
    }
  };

  const handleApprove = async (workerId) => {
    try {
      const response = await api.put(`/admin/workers/${workerId}/approve`);
      
      if (response.data.success) {
        toast.success('Worker approved successfully!');
        fetchWorkers(); // Refresh the list
        setSelectedWorker(null);
      } else {
        toast.error(response.data.message || 'Failed to approve worker');
      }
    } catch (error) {
      console.error('Error approving worker:', error);
      toast.error(error.message || 'Failed to approve worker');
    }
  };

  const handleReject = async (workerId) => {
    try {
      const response = await api.put(`/admin/workers/${workerId}/reject`);
      
      if (response.data.success) {
        toast.success('Worker rejected');
        fetchWorkers(); // Refresh the list
        setSelectedWorker(null);
      } else {
        toast.error(response.data.message || 'Failed to reject worker');
      }
    } catch (error) {
      console.error('Error rejecting worker:', error);
      toast.error(error.message || 'Failed to reject worker');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'approved': <span className="badge badge-success">Approved</span>,
      'pending': <span className="badge badge-warning">Pending</span>,
      'rejected': <span className="badge badge-error">Rejected</span>
    };
    return badges[status] || status;
  };

  const formatServiceType = (type) => {
    const types = {
      'plumbing': 'Plumbing',
      'electrical': 'Electrical',
      'carpentry': 'Carpentry',
      'ac-repair': 'AC Repair',
      'painting': 'Painting',
      'cleaning': 'Cleaning',
      'appliance-repair': 'Appliance Repair',
      'gardening': 'Gardening'
    };
    return types[type] || type;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container">
          <div className="flex flex-col justify-center items-center min-h-[60vh]">
            <div className="loading-spinner"></div>
            <p className="mt-4">Loading workers...</p>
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
          <h1 className="page-title">Worker Management</h1>
          <p className="page-subtitle">Approve, reject, and manage service workers</p>
        </div>

        <div className="card mb-3">
          <div className="card-body">
            <div className="flex flex-gap">
              <button
                className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('all')}
              >
                All Workers ({workers.length})
              </button>
              <button
                className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('pending')}
              >
                Pending ({workers.filter(w => w.status === 'pending').length})
              </button>
              <button
                className={`btn ${filter === 'approved' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('approved')}
              >
                Approved ({workers.filter(w => w.status === 'approved').length})
              </button>
              <button
                className={`btn ${filter === 'rejected' ? 'btn-primary' : 'btn-outline'} btn-sm`}
                onClick={() => setFilter('rejected')}
              >
                Rejected ({workers.filter(w => w.status === 'rejected').length})
              </button>
            </div>
          </div>
        </div>

        {filteredWorkers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <FiBriefcase size={64} />
            </div>
            <h3 className="empty-title">No Workers Found</h3>
            <p className="empty-text">
              {filter === 'all' 
                ? 'No workers have registered yet' 
                : `No ${filter} workers found`}
            </p>
          </div>
        ) : (
          <div className="grid grid-3">
            {filteredWorkers.map((worker) => (
              <div key={worker._id} className="card">
                <div className="card-header">
                  <div className="flex-between">
                    <h3 className="card-title">{worker.name}</h3>
                    {getStatusBadge(worker.status)}
                  </div>
                  <p className="card-subtitle">{formatServiceType(worker.serviceType)}</p>
                </div>
                <div className="card-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiMail color="var(--primary)" />
                      <span style={{ fontSize: '0.85rem' }}>{worker.email}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiPhone color="var(--primary)" />
                      <span style={{ fontSize: '0.85rem' }}>{worker.phone}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiBriefcase color="var(--primary)" />
                      <span style={{ fontSize: '0.85rem' }}>{worker.experience} years experience</span>
                    </div>
                    
                    {worker.status === 'approved' && worker.stats && (
                      <div style={{ 
                        marginTop: '0.5rem', 
                        paddingTop: '0.75rem', 
                        borderTop: '1px solid var(--gray-light)',
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '0.5rem',
                        fontSize: '0.85rem'
                      }}>
                        <div>
                          <div style={{ color: 'var(--gray)' }}>Completed</div>
                          <div style={{ fontWeight: '700', color: 'var(--success)' }}>
                            {worker.stats.completedJobs || 0}
                          </div>
                        </div>
                        <div>
                          <div style={{ color: 'var(--gray)' }}>Earnings</div>
                          <div style={{ fontWeight: '700', color: 'var(--primary)' }}>
                            ₹{worker.stats.totalEarnings || 0}
                          </div>
                        </div>
                      </div>
                    )}

                    <button
                      className="btn btn-outline btn-sm w-full mt-2"
                      onClick={() => setSelectedWorker(worker)}
                    >
                      <FiEye /> View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedWorker && (
          <div className="modal-overlay" onClick={() => setSelectedWorker(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Worker Details</h2>
                <button className="modal-close" onClick={() => setSelectedWorker(null)}>
                  ×
                </button>
              </div>
              <div className="modal-body">
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div className="flex-between">
                    <div>
                      <strong>Worker ID:</strong> {selectedWorker._id?.slice(-6).toUpperCase()}
                    </div>
                    {getStatusBadge(selectedWorker.status)}
                  </div>
                  <div>
                    <strong>Name:</strong> {selectedWorker.name}
                  </div>
                  <div>
                    <strong>Email:</strong> {selectedWorker.email}
                  </div>
                  <div>
                    <strong>Phone:</strong> {selectedWorker.phone}
                  </div>
                  <div>
                    <strong>Service Type:</strong> {formatServiceType(selectedWorker.serviceType)}
                  </div>
                  <div>
                    <strong>Experience:</strong> {selectedWorker.experience} years
                  </div>
                  <div>
                    <strong>Address:</strong> {selectedWorker.address}
                  </div>
                  <div>
                    <strong>Police Verification:</strong>{' '}
                    <span style={{ color: 'var(--primary)' }}>
                      <FiFileText style={{ display: 'inline', marginRight: '0.25rem' }} />
                      {selectedWorker.policeVerification}
                    </span>
                  </div>
                  <div>
                    <strong>Registered At:</strong> {new Date(selectedWorker.createdAt).toLocaleString()}
                  </div>

                  {selectedWorker.status === 'approved' && selectedWorker.stats && (
                    <div style={{
                      background: 'var(--off-white)',
                      padding: '1rem',
                      borderRadius: '10px',
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 1fr',
                      gap: '1rem'
                    }}>
                      <div>
                        <div style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>Total Jobs</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>
                          {selectedWorker.stats.totalJobs || 0}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>Completed</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--success)' }}>
                          {selectedWorker.stats.completedJobs || 0}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>Earnings</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--secondary)' }}>
                          ₹{selectedWorker.stats.totalEarnings || 0}
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedWorker.status === 'pending' && (
                    <div className="flex flex-gap mt-2">
                      <button
                        className="btn btn-success flex-1"
                        onClick={() => handleApprove(selectedWorker._id)}
                      >
                        <FiCheck /> Approve
                      </button>
                      <button
                        className="btn btn-danger flex-1"
                        onClick={() => handleReject(selectedWorker._id)}
                      >
                        <FiX /> Reject
                      </button>
                    </div>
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

export default AdminWorkers;