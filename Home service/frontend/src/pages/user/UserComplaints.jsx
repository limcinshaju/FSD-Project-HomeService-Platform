// src/pages/user/UserComplaints.jsx

import React, { useEffect, useState } from "react";
import api from "../../utils/api.js"; // ✅ FIXED PATH
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar.jsx";

const UserComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    bookingId: "",
    subject: "",
    description: "",
  });

  // ================= FETCH COMPLAINTS =================
  const fetchComplaints = async () => {
    try {
      const res = await api.get("/user/complaints");
      setComplaints(res.data.data);
    } catch (error) {
      toast.error(error.message || "Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // ================= HANDLE FORM =================
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.bookingId || !formData.subject || !formData.description) {
      toast.error("All fields are required");
      return;
    }

    try {
      await api.post("/user/complaints", formData);
      toast.success("Complaint submitted successfully");
      setFormData({ bookingId: "", subject: "", description: "" });
      fetchComplaints();
    } catch (error) {
      toast.error(error.message || "Complaint submission failed");
    }
  };

  // ================= UI =================
  return (
    <>
      <Navbar />

      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My Complaints</h1>
          <p className="page-subtitle">
            Raise and track your service complaints
          </p>
        </div>

        {/* ================= CREATE COMPLAINT ================= */}
        <div className="card mb-4">
          <div className="card-header">
            <h3 className="card-title">Create Complaint</h3>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Booking ID</label>
              <input
                type="text"
                name="bookingId"
                className="form-input"
                value={formData.bookingId}
                onChange={handleChange}
                placeholder="Enter booking ID"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Subject</label>
              <input
                type="text"
                name="subject"
                className="form-input"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Complaint subject"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                className="form-textarea"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your issue"
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Submit Complaint
            </button>
          </form>
        </div>

        {/* ================= COMPLAINT LIST ================= */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Complaint History</h3>
          </div>

          {loading ? (
            <div className="loading-spinner"></div>
          ) : complaints.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3 className="empty-title">No complaints found</h3>
              <p className="empty-text">
                You have not raised any complaints yet
              </p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((c) => (
                    <tr key={c._id}>
                      <td>{c.subject}</td>
                      <td>
                        <span className="badge badge-info">
                          {c.status || "Pending"}
                        </span>
                      </td>
                      <td>
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default UserComplaints;
