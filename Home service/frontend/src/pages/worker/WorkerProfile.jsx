import React, { useState, useEffect } from 'react';
import { FiUser, FiMail, FiPhone, FiMapPin, FiBriefcase, FiEdit2, FiSave } from 'react-icons/fi';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const WorkerProfile = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    serviceType: '',
    experience: 0,
    stats: {
      totalJobs: 0,
      completedJobs: 0,
      rating: 0,
      totalEarnings: 0
    }
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/worker/profile');
      
      if (response.data.success) {
        setProfile(response.data.data);
        toast.success('Profile loaded successfully');
      } else {
        toast.error('Failed to load profile');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error(error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await api.put('/worker/profile', {
        name: profile.name,
        phone: profile.phone,
        address: profile.address,
        serviceType: profile.serviceType,
        experience: profile.experience
      });

      if (response.data.success) {
        toast.success('Profile updated successfully!');
        setEditing(false);
        fetchProfile(); // Refresh profile data
      } else {
        toast.error(response.data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    }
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
            <p className="mt-4">Loading profile...</p>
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
          <div className="flex-between">
            <div>
              <h1 className="page-title">My Profile</h1>
              <p className="page-subtitle">Manage your account information</p>
            </div>
            {!editing && (
              <button 
                className="btn btn-primary"
                onClick={() => setEditing(true)}
              >
                <FiEdit2 /> Edit Profile
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-2">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Personal Information</h2>
            </div>
            <div className="card-body">
              {editing ? (
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      className="form-input"
                      value={profile.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email (Cannot be changed)</label>
                    <input
                      type="email"
                      className="form-input"
                      value={profile.email}
                      readOnly
                      disabled
                      style={{ background: 'var(--gray-light)', cursor: 'not-allowed' }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-input"
                      value={profile.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Address</label>
                    <textarea
                      name="address"
                      className="form-textarea"
                      value={profile.address}
                      onChange={handleChange}
                      rows="3"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Service Type</label>
                    <select
                      name="serviceType"
                      className="form-select"
                      value={profile.serviceType}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Service Type</option>
                      <option value="plumbing">Plumbing</option>
                      <option value="electrical">Electrical</option>
                      <option value="carpentry">Carpentry</option>
                      <option value="ac-repair">AC Repair</option>
                      <option value="painting">Painting</option>
                      <option value="cleaning">Cleaning</option>
                      <option value="appliance-repair">Appliance Repair</option>
                      <option value="gardening">Gardening</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Years of Experience</label>
                    <input
                      type="number"
                      name="experience"
                      className="form-input"
                      value={profile.experience}
                      onChange={handleChange}
                      min="0"
                      required
                    />
                  </div>

                  <div className="flex flex-gap">
                    <button type="submit" className="btn btn-primary flex-1">
                      <FiSave /> Save Changes
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-outline flex-1"
                      onClick={() => {
                        setEditing(false);
                        fetchProfile(); // Reset to original data
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <FiUser color="var(--primary)" />
                    <div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>Name</div>
                      <div style={{ fontWeight: '600' }}>{profile.name}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <FiMail color="var(--primary)" />
                    <div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>Email</div>
                      <div style={{ fontWeight: '600' }}>{profile.email}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <FiPhone color="var(--primary)" />
                    <div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>Phone</div>
                      <div style={{ fontWeight: '600' }}>{profile.phone}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <FiMapPin color="var(--primary)" style={{ marginTop: '0.2rem' }} />
                    <div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>Address</div>
                      <div style={{ fontWeight: '600' }}>{profile.address}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <FiBriefcase color="var(--primary)" />
                    <div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>Service Type</div>
                      <div style={{ fontWeight: '600' }}>{formatServiceType(profile.serviceType)}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <FiBriefcase color="var(--primary)" />
                    <div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>Experience</div>
                      <div style={{ fontWeight: '600' }}>{profile.experience} years</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Statistics</h2>
            </div>
            <div className="card-body">
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1.5rem'
              }}>
                <div style={{
                  padding: '1.5rem',
                  background: 'var(--off-white)',
                  borderRadius: '10px',
                  textAlign: 'center'
                }}>
                  <div style={{ color: 'var(--gray)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    Total Jobs
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--primary)' }}>
                    {profile.stats?.totalJobs || 0}
                  </div>
                </div>

                <div style={{
                  padding: '1.5rem',
                  background: 'var(--off-white)',
                  borderRadius: '10px',
                  textAlign: 'center'
                }}>
                  <div style={{ color: 'var(--gray)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    Completed
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--success)' }}>
                    {profile.stats?.completedJobs || 0}
                  </div>
                </div>

                <div style={{
                  padding: '1.5rem',
                  background: 'var(--off-white)',
                  borderRadius: '10px',
                  textAlign: 'center'
                }}>
                  <div style={{ color: 'var(--gray)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    Rating
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--warning)' }}>
                    {profile.stats?.rating || 0} ⭐
                  </div>
                </div>

                <div style={{
                  padding: '1.5rem',
                  background: 'var(--off-white)',
                  borderRadius: '10px',
                  textAlign: 'center'
                }}>
                  <div style={{ color: 'var(--gray)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    Total Earnings
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--secondary)' }}>
                    ₹{profile.stats?.totalEarnings || 0}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WorkerProfile;