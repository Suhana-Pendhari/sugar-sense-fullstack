import React from 'react';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaExclamationTriangle, FaTimesCircle } from 'react-icons/fa';

const ServingGuide = ({ servingSize, glycemicLoad }) => {
  const getServingIcon = (type) => {
    switch (type) {
      case 'unlimited':
        return <FaCheckCircle style={{ color: '#4CAF50' }} />;
      case 'moderate':
        return <FaExclamationTriangle style={{ color: '#FFC107' }} />;
      case 'avoid':
        return <FaTimesCircle style={{ color: '#F44336' }} />;
      default:
        return <FaCheckCircle style={{ color: '#4CAF50' }} />;
    }
  };

  const getGlCategory = (gl) => {
    if (!gl && gl !== 0) return null;
    if (gl < 10) return { text: 'Low', color: '#4CAF50' };
    if (gl < 20) return { text: 'Medium', color: '#FFC107' };
    return { text: 'High', color: '#F44336' };
  };

  const glCategory = getGlCategory(glycemicLoad);

  // Safe defaults
  const safeServingSize = servingSize || {
    type: 'moderate',
    mealServing: '1 serving',
    snackServing: '1/2 serving',
    explanation: 'Please consult with your healthcare provider for personalized advice.'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '20px',
      }}>
        {/* Serving Size Info */}
        <div style={{
          padding: '20px',
          backgroundColor: 'var(--background-light)',
          borderRadius: 'var(--border-radius)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
            {getServingIcon(safeServingSize.type)}
            <h4 style={{ margin: 0 }}>Serving Guide</h4>
          </div>
          
          {safeServingSize.mealServing && (
            <p style={{ marginBottom: '10px' }}>
              <strong>Per Meal:</strong> {safeServingSize.mealServing}
            </p>
          )}
          {safeServingSize.snackServing && (
            <p style={{ marginBottom: '10px' }}>
              <strong>As Snack:</strong> {safeServingSize.snackServing}
            </p>
          )}
          {safeServingSize.amount && (
            <p style={{ marginBottom: '10px' }}>
              <strong>Safe Amount:</strong> {safeServingSize.amount}
            </p>
          )}
        </div>

        {/* Glycemic Load Info */}
        {glCategory && (
          <div style={{
            padding: '20px',
            backgroundColor: 'var(--background-light)',
            borderRadius: 'var(--border-radius)',
          }}>
            <h4 style={{ marginBottom: '15px' }}>Glycemic Load</h4>
            <div style={{
              width: '100%',
              height: '10px',
              backgroundColor: '#e0e0e0',
              borderRadius: '5px',
              overflow: 'hidden',
              marginBottom: '10px',
            }}>
              <div style={{
                width: `${Math.min((glycemicLoad / 40) * 100, 100)}%`,
                height: '100%',
                backgroundColor: glCategory.color,
              }} />
            </div>
            <p>
              <strong>Level:</strong> {glCategory.text}
            </p>
            <p>
              <strong>Value:</strong> {glycemicLoad?.toFixed(1) || 'N/A'}
            </p>
          </div>
        )}
      </div>

      {/* Explanation */}
      {safeServingSize.explanation && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{
            padding: '15px',
            backgroundColor: 'var(--background-light)',
            borderRadius: 'var(--border-radius)',
            borderLeft: `4px solid ${glCategory?.color || 'var(--primary-color)'}`,
          }}
        >
          <p style={{ margin: 0, fontStyle: 'italic' }}>{safeServingSize.explanation}</p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ServingGuide;
