import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { FaBars, FaBarcode, FaHeart, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/icons/logo.jpg';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();

  const publicLinks = [
    { to: '/', text: 'Home' },
    { to: '/about', text: 'About' },
  ];

  const privateLinks = [
    { to: '/scan', text: 'Scan', icon: <FaBarcode /> },
    { to: '/favorites', text: 'Favorites', icon: <FaHeart /> },
    { to: '/dashboard', text: 'Dashboard' },
  ];

  const desktopLinks = isAuthenticated ? [...publicLinks, ...privateLinks] : publicLinks;

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="menu-toggle"
            aria-label="Open navigation"
            onClick={() => setSidebarOpen(true)}
          >
            <FaBars />
          </button>

          <Link to="/" className="topbar-brand">
            <span className="topbar-logo"><img src={logo} width={50} height={50} alt="logo" /></span>
            <span>SugarSense</span>
          </Link>

          <nav className="desktop-nav" aria-label="Main">
            {desktopLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => `desktop-nav-link ${isActive ? 'active' : ''}`}
              >
                {link.icon}
                {link.text}
              </NavLink>
            ))}
          </nav>

          <div className="topbar-actions">
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="topbar-user" title={user?.name}>
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </Link>
                <span className="topbar-username">{user?.name?.split(' ')[0]}</span>
                <button
                  type="button"
                  className="topbar-logout"
                  onClick={handleLogout}
                  aria-label="Logout"
                  title="Logout"
                >
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline topbar-login">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary topbar-login desktop-only">
                  Register
                </Link>
              </>
            )}
          </div>
        </header>

        <div className="page-content">{children}</div>
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
