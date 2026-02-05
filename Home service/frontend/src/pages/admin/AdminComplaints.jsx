import React, { useState, useEffect } from 'react';
import { FiEye, FiAlertCircle, FiCheck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [resolveResponse, setResolveResponse] = useState('');

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/complaints');
      
      if (response.data.success) {
        setComplaints(response.data.data);
        toast.success(`Loaded ${response.data.count} complaints`);
      } else {
        toast.error('Failed to load complaints');
      }
    } catch (error) {
      console.error('Error fetching complaints:', error);
      toast.error(error.message || 'Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (complaintId) => {
    if (!resolveResponse.trim()) {
      toast.error('Please provide a response before resolving');
      return;
    }

    try {
      const response = await api.put(`/admin/complaints/${complaintId}/resolve`, {
        response: resolveResponse
      });
      
      if (response.data.success) {
        toast.success('Complaint resolved successfully!');
        fetchComplaints(); // Refresh the list
        setSelectedComplaint(null);
        setResolveResponse('');
      } else {
        toast.error(response.data.message || 'Failed to resolve complaint');
      }
    } catch (error) {
      console.error('Error resolving complaint:', error);
      toast.error(error.message || 'Failed to resolve complaint');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'pending': <span className="badge badge-warning">Pending</span>,
      'resolved': <span className="badge badge-success">Resolved</span>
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
            <p className="mt-4">Loading complaints...</p>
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
          <h1 className="page-title">User Complaints</h1>
          <p className="page-subtitle">View and manage user complaints</p>
        </div>

        {complaints.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <FiAlertCircle size={64} />
            </div>
            <h3 className="empty-title">No Complaints</h3>
            <p className="empty-text">There are no complaints to display</p>
          </div>
        ) : (
          <div className="grid grid-2">
            {complaints.map((complaint) => (
              <div key={complaint._id} className="card">
                <div className="card-header">
                  <div className="flex-between">
                    <h3 className="card-title">{complaint.subject}</h3>
                    {getStatusBadge(complaint.status)}
                  </div>
                  <p className="card-subtitle">ID: {complaint._id?.slice(-6).toUpperCase()}</p>
                </div>
                <div className="card-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div>
                      <strong>User:</strong> {complaint.userId?.name || 'Unknown'}
                    </div>
                    <div>
                      <strong>Booking ID:</strong> {complaint.bookingId?._id?.slice(-6).toUpperCase() || 'N/A'}
                    </div>
                    <div>
                      <strong>Worker:</strong> {complaint.workerId?.name || 'Unknown'}
                    </div>
                    <div>
                      <strong>Description:</strong>
                      <p style={{ 
                        marginTop: '0.25rem', 
                        color: 'var(--gray)',
                        fontSize: '0.9rem',
                        lineHeight: '1.5'
                      }}>
                        {complaint.description?.length > 100 
                          ? `${complaint.description.substring(0, 100)}...` 
                          : complaint.description
                        }
                      </p>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>
                      Submitted: {new Date(complaint.createdAt).toLocaleDateString()}
                    </div>
                    <button
                      className="btn btn-outline btn-sm w-full"
                      onClick={() => {
                        setSelectedComplaint(complaint);
                        setResolveResponse(complaint.response || '');
                      }}
                    >
                      <FiEye /> View Full Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedComplaint && (
          <div className="modal-overlay" onClick={() => {
            setSelectedComplaint(null);
            setResolveResponse('');
          }}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Complaint Details</h2>
                <button className="modal-close" onClick={() => {
                  setSelectedComplaint(null);
                  setResolveResponse('');
                }}>
                  ×
                </button>
              </div>
              <div className="modal-body">
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div className="flex-between">
                    <div>
                      <strong>Complaint ID:</strong> {selectedComplaint._id}
                    </div>
                    {getStatusBadge(selectedComplaint.status)}
                  </div>
                  <div>
                    <strong>Subject:</strong> {selectedComplaint.subject}
                  </div>
                  <div>
                    <strong>User:</strong> {selectedComplaint.userId?.name} ({selectedComplaint.userId?.email})
                  </div>
                  <div>
                    <strong>Booking ID:</strong> {selectedComplaint.bookingId?._id || 'N/A'}
                  </div>
                  <div>
                    <strong>Worker:</strong> {selectedComplaint.workerId?.name}
                  </div>
                  <div>
                    <strong>Description:</strong>
                    <p style={{ 
                      marginTop: '0.5rem', 
                      padding: '1rem',
                      background: 'var(--off-white)',
                      borderRadius: '8px',
                      lineHeight: '1.6'
                    }}>
                      {selectedComplaint.description}
                    </p>
                  </div>
                  <div>
                    <strong>Submitted At:</strong> {new Date(selectedComplaint.createdAt).toLocaleString()}
                  </div>
                  {selectedComplaint.resolvedAt && (
                    <div>
                      <strong>Resolved At:</strong> {new Date(selectedComplaint.resolvedAt).toLocaleString()}
                    </div>
                  )}
                  
                  {selectedComplaint.status === 'pending' ? (
                    <div className="mt-2">
                      <div className="form-group">
                        <label className="form-label">Resolution Response</label>
                        <textarea
                          className="form-textarea"
                          value={resolveResponse}
                          onChange={(e) => setResolveResponse(e.target.value)}
                          placeholder="Enter your response to resolve this complaint..."
                          rows="4"
                        />
                      </div>
                      <button 
                        className="btn btn-success w-full"
                        onClick={() => handleResolve(selectedComplaint._id)}
                      >
                        <FiCheck /> Mark as Resolved
                      </button>
                    </div>
                  ) : (
                    <div>
                      <strong>Admin Response:</strong>
                      <p style={{ 
                        marginTop: '0.5rem', 
                        padding: '1rem',
                        background: 'var(--off-white)',
                        borderRadius: '8px',
                        borderLeft: '4px solid var(--success)',
                        lineHeight: '1.6'
                      }}>
                        {selectedComplaint.response}
                      </p>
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

export default AdminComplaints;