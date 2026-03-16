import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBarcode, FaHeart, FaUser, FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { to: '/', text: 'Home', public: true },
    { to: '/scan', text: 'Scan', public: false, icon: <FaBarcode /> },
    { to: '/favorites', text: 'Favorites', public: false, icon: <FaHeart /> },
    { to: '/dashboard', text: 'Dashboard', public: false },
    { to: '/about', text: 'About', public: true },
  ];

  return (
    <nav style={{
      backgroundColor: 'white',
      boxShadow: 'var(--shadow)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '15px 20px',
      }}>
        {/* Logo */}
        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          textDecoration: 'none',
          gap: '10px',
        }}>
          <img 
            src="https://i.pinimg.com/originals/84/d8/97/84d897882b37d47fc08ad3658c59dcfc.png" 
            alt="SugarSense" 
            style={{ width: '40px', height: '40px' }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://via.placeholder.com/40';
            }}
          />
          <span style={{
            fontSize: '1.5rem',
            fontWeight: '700',
            color: 'var(--primary-color)',
          }}>SugarSense</span>
        </Link>

        {/* Desktop Menu */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '30px',
        }}>
          <div style={{
            display: 'flex',
            gap: '20px',
          }}>
            {navLinks.map(link => {
              if (!link.public && !isAuthenticated) return null;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    textDecoration: 'none',
                    color: 'var(--text-dark)',
                    fontWeight: '500',
                    transition: 'var(--transition)',
                  }}
                  onMouseEnter={(e) => e.target.style.color = 'var(--primary-color)'}
                  onMouseLeave={(e) => e.target.style.color = 'var(--text-dark)'}
                >
                  {link.icon}
                  {link.text}
                </Link>
              );
            })}
          </div>

          {/* User Menu */}
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <Link to="/profile" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                textDecoration: 'none',
                color: 'var(--text-dark)',
              }}>
                <div style={{
                  width: '35px',
                  height: '35px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: '600',
                }}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <span>{user?.name?.split(' ')[0]}</span>
              </Link>
              <button
                onClick={handleLogout}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-light)',
                  fontSize: '1.2rem',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <FaSignOutAlt />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to="/login" className="btn btn-outline" style={{ padding: '8px 16px' }}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px' }}>
                Register
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: 'var(--text-dark)',
            }}
            className="mobile-menu-toggle"
          >
            {isOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              backgroundColor: 'white',
              borderTop: '1px solid #eee',
              overflow: 'hidden',
            }}
          >
            <div className="container" style={{ padding: '20px' }}>
              {navLinks.map(link => {
                if (!link.public && !isAuthenticated) return null;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsOpen(false)}
                    style={{
                      display: 'block',
                      padding: '12px',
                      textDecoration: 'none',
                      color: 'var(--text-dark)',
                      borderBottom: '1px solid #eee',
                    }}
                  >
                    {link.icon && <span style={{ marginRight: '10px' }}>{link.icon}</span>}
                    {link.text}
                  </Link>
                );
              })}
              {isAuthenticated ? (
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  style={{
                    width: '100%',
                    padding: '12px',
                    textAlign: 'left',
                    background: 'none',
                    border: 'none',
                    color: 'var(--danger-color)',
                    cursor: 'pointer',
                  }}
                >
                  <FaSignOutAlt style={{ marginRight: '10px' }} />
                  Logout
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                  <Link to="/login" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setIsOpen(false)}>
                    Login
                  </Link>
                  <Link to="/register" className="btn btn-primary" style={{ flex: 1 }} onClick={() => setIsOpen(false)}>
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
