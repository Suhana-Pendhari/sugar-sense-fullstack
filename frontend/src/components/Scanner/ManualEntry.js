import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaBarcode, FaSearch, FaInfoCircle, FaCamera } from 'react-icons/fa';
import { validators } from '../../utils/validators';

const ManualEntry = ({ onSubmit, onSwitchToCamera }) => {
  const [barcode, setBarcode] = useState('');
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  const handleChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Remove non-digits
    setBarcode(value);
    setTouched(true);
    
    // Validate in real-time
    const errorMsg = validators.barcode(value);
    setError(errorMsg);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const errorMsg = validators.barcode(barcode);
    if (errorMsg) {
      setError(errorMsg);
      return;
    }

    if (onSubmit) {
      onSubmit(barcode);
    }
  };

  const handlePaste = (e) => {
    const pastedText = e.clipboardData.getData('text');
    const digits = pastedText.replace(/\D/g, '');
    setBarcode(digits);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
      style={{
        maxWidth: '400px',
        margin: '0 auto',
      }}
    >
      <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>
        <FaBarcode style={{ marginRight: '10px' }} />
        Manual Barcode Entry
      </h3>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontWeight: '500',
          }}>
            Enter Barcode Number
          </label>
          <input
            type="text"
            value={barcode}
            onChange={handleChange}
            onPaste={handlePaste}
            placeholder="e.g., 8901234567890"
            className={`form-control ${error && touched ? 'error' : ''}`}
            style={{
              width: '100%',
              padding: '12px',
              border: `1px solid ${error && touched ? '#F44336' : '#ddd'}`,
              borderRadius: '8px',
              fontSize: '18px',
              fontFamily: 'monospace',
              textAlign: 'center',
            }}
            autoFocus
          />
          {error && touched && (
            <p style={{
              color: '#F44336',
              fontSize: '14px',
              marginTop: '5px',
            }}>
              {error}
            </p>
          )}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '10px',
          marginBottom: '20px',
        }}>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!barcode || error}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <FaSearch />
            Look Up
          </button>
          <button
            type="button"
            onClick={onSwitchToCamera}
            className="btn btn-outline"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <FaCamera />
            Use Camera
          </button>
        </div>

        {/* Barcode Format Tips */}
        <div style={{
          padding: '15px',
          backgroundColor: 'var(--background-light)',
          borderRadius: '8px',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '10px',
            color: 'var(--primary-color)',
          }}>
            <FaInfoCircle />
            <strong>Barcode Format Tips:</strong>
          </div>
          <ul style={{
            paddingLeft: '20px',
            color: 'var(--text-light)',
            fontSize: '14px',
          }}>
            <li>EAN-13: 13 digits (most common in India)</li>
            <li>UPC-A: 12 digits (common in USA/Canada)</li>
            <li>EAN-8: 8 digits (small packages)</li>
            <li>Enter numbers only, without spaces or hyphens</li>
            <li>You can also scan the barcode using your camera</li>
          </ul>
        </div>

        {/* Recent Barcodes (Mock) */}
        <div style={{ marginTop: '20px' }}>
          <p style={{ fontSize: '14px', color: 'var(--text-light)', marginBottom: '10px' }}>
            Recent scans:
          </p>
          <div style={{
            display: 'flex',
            gap: '10px',
            flexWrap: 'wrap',
          }}>
            {['8901234567890', '8901234567891', '8901234567892'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setBarcode(code)}
                style={{
                  padding: '8px 12px',
                  backgroundColor: 'var(--background-light)',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  fontFamily: 'monospace',
                }}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </form>
    </motion.div>
  );
};

export default ManualEntry;
