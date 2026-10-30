import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCamera, FaBarcode, FaCloudUploadAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import BarcodeScanner from '../components/Scanner/BarcodeScanner';
import ManualEntry from '../components/Scanner/ManualEntry';
import FileUploadScanner from '../components/Scanner/FileUploadScanner';
import { scanService } from '../services/scanService';

const Scan = () => {
  const navigate = useNavigate();
  const [scanMode, setScanMode] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleBarcodeDetected = async (barcode) => {
    if (!barcode) {
      toast.error('No barcode detected');
      return;
    }

    console.log('Barcode detected:', barcode);
    setLoading(true);

    try {
      const result = await scanService.scanBarcode(barcode);
      console.log('Scan result:', result);
      
      if (result.success) {
        toast.success('Product found!');
        navigate(`/results/${barcode}`, { 
          state: { product: result.data },
          replace: true 
        });
      } else {
        toast.error(result.message || 'Product not found');
        setScanMode(null);
      }
    } catch (error) {
      console.error('Scan error:', error);
      toast.error('Error scanning product');
      setScanMode(null);
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = async (barcode) => {
    if (!barcode) {
      toast.error('Please enter a barcode');
      return;
    }

    console.log('Manual barcode:', barcode);
    setLoading(true);

    try {
      const result = await scanService.scanBarcode(barcode);
      console.log('Manual scan result:', result);
      
      if (result.success) {
        toast.success('Product found!');
        navigate(`/results/${barcode}`, { 
          state: { product: result.data },
          replace: true 
        });
      } else {
        toast.error(result.message || 'Product not found');
      }
    } catch (error) {
      console.error('Manual scan error:', error);
      toast.error('Error finding product');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadComplete = (result) => {
    if (result && result.barcode) {
      navigate(`/results/${result.barcode}`, { 
        state: { product: result },
        replace: true 
      });
    }
    setScanMode(null);
  };

  const scanOptions = [
    {
      id: 'camera',
      icon: <FaCamera size={32} />,
      title: 'Camera Scan',
      description: 'Use your device camera to scan barcode in real-time',
      color: 'var(--primary-color)',
    },
    {
      id: 'upload',
      icon: <FaCloudUploadAlt size={32} />,
      title: 'Upload Image',
      description: 'Upload a photo of the barcode from your device',
      color: '#2196F3',
    },
    {
      id: 'manual',
      icon: <FaBarcode size={32} />,
      title: 'Manual Entry',
      description: 'Type the barcode number manually',
      color: '#FF9800',
    },
  ];

  return (
    <div className="scan-page container" style={{ padding: '40px 20px' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 style={{ textAlign: 'center', marginBottom: '40px', color: 'var(--primary-color)' }}>
          Scan Food Product
        </h1>

        {!scanMode && !loading && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '30px',
            maxWidth: '900px',
            margin: '0 auto',
          }}>
            {scanOptions.map((option) => (
              <motion.div
                key={option.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="card"
                onClick={() => setScanMode(option.id)}
                style={{
                  cursor: 'pointer',
                  textAlign: 'center',
                  padding: '30px 20px',
                  border: `2px solid transparent`,
                  transition: 'all 0.3s',
                }}
              >
                <div style={{ color: option.color, marginBottom: '20px' }}>
                  {option.icon}
                </div>
                <h3 style={{ marginBottom: '10px' }}>{option.title}</h3>
                <p style={{ color: 'var(--text-light)', fontSize: '14px' }}>
                  {option.description}
                </p>
              </motion.div>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {scanMode === 'camera' && (
            <BarcodeScanner
              key="camera"
              onDetected={handleBarcodeDetected}
              onClose={(mode) => setScanMode(mode === 'manual' ? 'manual' : null)}
              isActive={true}
            />
          )}
          
          {scanMode === 'manual' && (
            <ManualEntry
              key="manual"
              onSubmit={handleManualSubmit}
              onSwitchToCamera={() => setScanMode('camera')}
            />
          )}
          
          {scanMode === 'upload' && (
            <FileUploadScanner
              key="upload"
              onScanComplete={handleUploadComplete}
              onClose={() => setScanMode(null)}
            />
          )}
        </AnimatePresence>

        {/* Loading Overlay */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255,255,255,0.9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2000,
              }}
            >
              <div className="card" style={{ textAlign: 'center', padding: '30px' }}>
                <div className="spinner"></div>
                <p style={{ marginTop: '20px' }}>Processing...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default Scan;
