import React from 'react';
import { motion } from 'framer-motion';

const TrafficLight = ({ classification }) => {
  const getConfig = () => {
    switch (classification) {
      case 'green':
        return {
          color: '#4CAF50',
          title: 'Safe to Eat',
          description: 'This food is diabetes-friendly. Good choice for regular consumption.',
          icon: '✅',
        };
      case 'yellow':
        return {
          color: '#FFC107',
          title: 'Consume in Moderation',
          description: 'This food requires caution. Limit portion sizes and frequency.',
          icon: '⚠️',
        };
      case 'red':
        return {
          color: '#F44336',
          title: 'Avoid or Limit Strictly',
          description: 'This food may cause blood sugar spikes. Consider alternatives.',
          icon: '❌',
        };
      default:
        return {
          color: '#9E9E9E',
          title: 'Unknown',
          description: 'Unable to classify this food.',
          icon: '❓',
        };
    }
  };

  const config = getConfig();

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'inline-block',
        padding: '20px 40px',
        borderRadius: '50px',
        backgroundColor: config.color,
        color: 'white',
        textAlign: 'center',
        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
      }}
    >
      <div style={{ fontSize: '48px', marginBottom: '10px' }}>{config.icon}</div>
      <h3 style={{ fontSize: '24px', marginBottom: '10px' }}>{config.title}</h3>
      <p style={{ fontSize: '14px', maxWidth: '300px', opacity: 0.9 }}>{config.description}</p>
    </motion.div>
  );
};

export default TrafficLight;
