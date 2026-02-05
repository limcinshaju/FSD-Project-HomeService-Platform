import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import '../Styles/Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  // 🔹 CHANGE 1: single source of truth for form
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'user'
  });

  const [loading, setLoading] = useState(false);

  // 🔹 CHANGE 2: prevent duplicate toast
  const toastShownRef = useRef(false);

  // 🔹 CHANGE 3: clear any saved session ONLY when login page opens
  useEffect(() => {
    localStorage.removeItem('user');
    toastShownRef.current = false;
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);

    try {
      const result = await login(
        formData.email,
        formData.password,
        formData.role
      );

      if (result.success) {
        // 🔹 CHANGE 4: toast guard
        if (!toastShownRef.current) {
          toast.success('Login successful!');
          toastShownRef.current = true;
        }

        // Existing role-based redirect (UNCHANGED)
        if (formData.role === 'admin') {
          navigate('/admin/dashboard');
        } else if (formData.role === 'worker') {
          navigate('/worker/dashboard');
        } else {
          navigate('/user/dashboard');
        }
      } else {
        if (!toastShownRef.current) {
          toast.error(result.message || 'Login failed');
          toastShownRef.current = true;
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      if (!toastShownRef.current) {
        toast.error('An error occurred. Please try again.');
        toastShownRef.current = true;
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-background">
        <div className="auth-shape shape-1"></div>
        <div className="auth-shape shape-2"></div>
        <div className="auth-shape shape-3"></div>
      </div>

      <div className="auth-content">
        <div className="auth-card">
          <div className="auth-header">
            <h1 className="auth-logo">HomeServe</h1>
            <p className="auth-tagline">
              Professional Home Services at Your Doorstep
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Login As</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="form-select"
                required
              >
                <option value="user">User</option>
                <option value="worker">Worker</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="auth-footer">
            <p>Don't have an account?</p>
            <div className="auth-links">
              <Link to="/register/user" className="auth-link">
                Register as User
              </Link>
              <span>•</span>
              <Link to="/register/worker" className="auth-link">
                Register as Worker
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
