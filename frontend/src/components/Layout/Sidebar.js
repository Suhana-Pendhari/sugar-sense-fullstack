import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FaHome,
  FaBarcode,
  FaHeart,
  FaChartLine,
  FaUser,
  FaQuestionCircle,
  FaSignOutAlt,
  FaTimes,
  FaSignInAlt,
  FaUserPlus,
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const publicItems = [
    { path: '/', icon: <FaHome />, label: 'Home' },
    { path: '/about', icon: <FaQuestionCircle />, label: 'About' },
  ];

  const privateItems = [
    { path: '/scan', icon: <FaBarcode />, label: 'Scan' },
    { path: '/favorites', icon: <FaHeart />, label: 'Favorites' },
    { path: '/dashboard', icon: <FaChartLine />, label: 'Dashboard' },
    { path: '/profile', icon: <FaUser />, label: 'Profile' },
  ];

  const menuItems = isAuthenticated ? [...publicItems, ...privateItems] : publicItems;

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/');
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      <aside className={`sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <NavLink to="/" className="sidebar-brand" onClick={onClose}>
            <span className="sidebar-logo">🍎</span>
            <span>SugarSense</span>
          </NavLink>
          <button type="button" className="sidebar-close" onClick={onClose} aria-label="Close navigation">
            <FaTimes />
          </button>
        </div>

        {user && (
          <div className="sidebar-user">
            <div className="sidebar-avatar">{user.name?.charAt(0).toUpperCase()}</div>
            <div>
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-meta">{user.diabetesType || 'Member'}</div>
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          {isAuthenticated ? (
            <button type="button" className="sidebar-logout" onClick={handleLogout}>
              <FaSignOutAlt />
              Logout
            </button>
          ) : (
            <div className="sidebar-auth">
              <NavLink to="/login" className="btn btn-outline" onClick={onClose}>
                <FaSignInAlt /> Login
              </NavLink>
              <NavLink to="/register" className="btn btn-primary" onClick={onClose}>
                <FaUserPlus /> Register
              </NavLink>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
