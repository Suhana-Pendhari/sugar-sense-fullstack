import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaHeart } from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer style={{
      backgroundColor: 'var(--primary-dark)',
      color: 'white',
      padding: '60px 0 20px',
      marginTop: '60px',
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '40px',
          marginBottom: '40px',
        }}>
          {/* About Section */}
          <div>
            <h3 style={{ marginBottom: '20px', color: 'white' }}>SugarSense</h3>
            <p style={{ opacity: 0.8, lineHeight: '1.8' }}>
              Empowering diabetic adults aged 18–80 to make informed food choices through smart technology and nutritional science.
            </p>
            <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white', opacity: 0.8, transition: 'opacity 0.3s' }}>
                <FaFacebook size={20} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white', opacity: 0.8, transition: 'opacity 0.3s' }}>
                <FaTwitter size={20} />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white', opacity: 0.8, transition: 'opacity 0.3s' }}>
                <FaInstagram size={20} />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white', opacity: 0.8, transition: 'opacity 0.3s' }}>
                <FaLinkedin size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ marginBottom: '20px', color: 'white' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {['Home', 'Scan', 'Dashboard', 'About'].map(link => (
                <li key={link} style={{ marginBottom: '10px' }}>
                  <Link 
                    to={link === 'Home' ? '/' : `/${link.toLowerCase()}`}
                    style={{ 
                      color: 'white', 
                      opacity: 0.8, 
                      textDecoration: 'none',
                      transition: 'opacity 0.3s',
                    }}
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 style={{ marginBottom: '20px', color: 'white' }}>Resources</h4>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {['About', 'Scan', 'Dashboard', 'Favorites'].map(resource => (
                <li key={resource} style={{ marginBottom: '10px' }}>
                  <Link 
                    to={resource === 'About' ? '/about' : `/${resource.toLowerCase()}`}
                    style={{ 
                      color: 'white', 
                      opacity: 0.8, 
                      textDecoration: 'none',
                      transition: 'opacity 0.3s',
                    }}
                  >
                    {resource}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 style={{ marginBottom: '20px', color: 'white' }}>Contact</h4>
            <p style={{ opacity: 0.8, marginBottom: '10px' }}>
              Annasaheb Dange College of Engineering<br />
              Ashta, Maharashtra
            </p>
            <p style={{ opacity: 0.8, marginBottom: '10px' }}>
              Email: info@sugarsense.com<br />
              Phone: +91 1234567890
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.1)',
          paddingTop: '20px',
          textAlign: 'center',
          opacity: 0.6,
          fontSize: '14px',
        }}>
          <p>
            © {currentYear} SugarSense. All rights reserved. | 
            Made with <FaHeart style={{ color: 'red', verticalAlign: 'middle', margin: '0 5px' }} /> for diabetic care
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
