import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiLogOut, FiHome, FiUsers, FiBriefcase, FiMessageSquare, FiPackage } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case 'admin':
        return [
          { to: '/admin/dashboard', icon: <FiHome />, label: 'Dashboard' },
          { to: '/admin/bookings', icon: <FiPackage />, label: 'Bookings' },
          { to: '/admin/users', icon: <FiUsers />, label: 'Users' },
          { to: '/admin/workers', icon: <FiBriefcase />, label: 'Workers' },
          { to: '/admin/complaints', icon: <FiMessageSquare />, label: 'Complaints' }
        ];
      case 'user':
        return [
          { to: '/user/dashboard', icon: <FiHome />, label: 'Dashboard' },
          { to: '/user/services', icon: <FiBriefcase />, label: 'Services' },
          { to: '/user/bookings', icon: <FiPackage />, label: 'My Bookings' },
          { to: '/user/complaints', icon: <FiMessageSquare />, label: 'Complaints' }
        ];
      case 'worker':
        return [
          { to: '/worker/dashboard', icon: <FiHome />, label: 'Dashboard' },
          { to: '/worker/requests', icon: <FiPackage />, label: 'Requests' },
          { to: '/worker/balance', icon: <FiBriefcase />, label: 'Balance' },
          { to: '/worker/profile', icon: <FiUsers />, label: 'Profile' }
        ];
      default:
        return [];
    }
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to={`/${user.role}/dashboard`} className="navbar-brand">
          HomeServe
        </Link>

        <ul className="navbar-menu">
          {getNavLinks().map((link, index) => (
            <li key={index}>
              <Link to={link.to} className="navbar-link">
                {link.icon}
                <span>{link.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="navbar-user">
          <div className="user-avatar" title={user?.name || user?.email}>
            {user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase()}
          </div>
          <button onClick={handleLogout} className="btn btn-outline btn-sm">
            <FiLogOut />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;