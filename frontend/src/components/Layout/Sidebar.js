import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaHome,
  FaBarcode,
  FaHeart,
  FaChartLine,
  FaUser,
  FaCog,
  FaQuestionCircle,
  FaSignOutAlt,
  FaLeaf,
} from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';

const Sidebar = ({ isOpen, onClose, isMobile }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { path: '/', icon: <FaHome />, label: 'Home' },
    { path: '/scan', icon: <FaBarcode />, label: 'Scan' },
    { path: '/favorites', icon: <FaHeart />, label: 'Favorites' },
    { path: '/dashboard', icon: <FaChartLine />, label: 'Dashboard' },
    { path: '/profile', icon: <FaUser />, label: 'Profile' },
    { path: '/settings', icon: <FaCog />, label: 'Settings' },
    { path: '/about', icon: <FaQuestionCircle />, label: 'About' },
  ];

  const sidebarVariants = {
    open: {
      x: 0,
      transition: { type: 'spring', stiffness: 300, damping: 30 }
    },
    closed: {
      x: '-100%',
      transition: { type: 'spring', stiffness: 300, damping: 30 }
    }
  };

  const overlayVariants = {
    open: { opacity: 1, pointerEvents: 'auto' },
    closed: { opacity: 0, pointerEvents: 'none' }
  };

  const handleLogout = async () => {
    await logout();
    if (isMobile && onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isMobile && (
        <motion.div
          variants={overlayVariants}
          initial="closed"
          animate={isOpen ? 'open' : 'closed'}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 999,
          }}
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        variants={sidebarVariants}
        initial="closed"
        animate={isOpen ? 'open' : 'closed'}
        style={{
          position: isMobile ? 'fixed' : 'sticky',
          top: 0,
          left: 0,
          width: '280px',
          height: '100vh',
          backgroundColor: 'white',
          boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
          zIndex: 1000,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Logo */}
        <div style={{
          padding: '24px 20px',
          borderBottom: '1px solid #eee',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}>
            <FaLeaf size={30} color="var(--primary-color)" />
            <span style={{
              fontSize: '1.5rem',
              fontWeight: '700',
              color: 'var(--primary-color)',
            }}>
              SugarSense
            </span>
          </div>
        </div>

        {/* User Info */}
        {user && (
          <div style={{
            padding: '20px',
            borderBottom: '1px solid #eee',
            backgroundColor: 'var(--background-light)',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}>
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '20px',
                fontWeight: '600',
              }}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: '600' }}>{user.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>
                  {user.diabetesType || 'Diabetes Manager'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav style={{
          flex: 1,
          padding: '20px',
        }}>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => isMobile && onClose && onClose()}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                marginBottom: '8px',
                borderRadius: '8px',
                textDecoration: 'none',
                color: isActive ? 'var(--primary-color)' : 'var(--text-dark)',
                backgroundColor: isActive ? 'var(--background-light)' : 'transparent',
                transition: 'all 0.3s',
              })}
            >
              <span style={{ fontSize: '18px' }}>{item.icon}</span>
              <span>{item.label}</span>
              {item.label === 'Scan' && (
                <span style={{
                  marginLeft: 'auto',
                  fontSize: '11px',
                  padding: '2px 6px',
                  backgroundColor: 'var(--primary-color)',
                  color: 'white',
                  borderRadius: '12px',
                }}>
                  NEW
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div style={{
          padding: '20px',
          borderTop: '1px solid #eee',
        }}>
          {user ? (
            <button
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                width: '100%',
                border: 'none',
                background: 'none',
                color: '#F44336',
                cursor: 'pointer',
                borderRadius: '8px',
                transition: 'background 0.3s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(244,67,54,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <FaSignOutAlt />
              <span>Logout</span>
            </button>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
            }}>
              <NavLink
                to="/login"
                className="btn btn-outline"
                style={{ textAlign: 'center' }}
                onClick={() => isMobile && onClose && onClose()}
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="btn btn-primary"
                style={{ textAlign: 'center' }}
                onClick={() => isMobile && onClose && onClose()}
              >
                Register
              </NavLink>
            </div>
          )}
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
