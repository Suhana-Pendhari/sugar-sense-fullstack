import React from 'react';
import { motion } from 'framer-motion';

const Loader = ({ size = 40, color = 'var(--primary-color)', text = 'Loading...' }) => {
  const variants = {
    animate: {
      rotate: 360,
      transition: {
        duration: 1,
        repeat: Infinity,
        ease: 'linear',
      },
    },
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <motion.div
        variants={variants}
        animate="animate"
        style={{
          width: size,
          height: size,
          border: `3px solid ${color}`,
          borderTopColor: 'transparent',
          borderRadius: '50%',
          marginBottom: '10px',
        }}
      />
      {text && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={{ color: 'var(--text-light)' }}
        >
          {text}
        </motion.p>
      )}
    </div>
  );
};

export const SkeletonLoader = ({ type = 'card', count = 1 }) => {
  const getSkeletonStyle = () => {
    switch (type) {
      case 'card':
        return {
          height: '300px',
          borderRadius: '12px',
        };
      case 'text':
        return {
          height: '20px',
          borderRadius: '4px',
        };
      case 'image':
        return {
          height: '150px',
          borderRadius: '8px',
        };
      default:
        return {
          height: '100px',
          borderRadius: '8px',
        };
    }
  };

  const skeletonVariants = {
    animate: {
      opacity: [0.5, 0.8, 0.5],
      transition: {
        duration: 1.5,
        repeat: Infinity,
        ease: 'linear',
      },
    },
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(auto-fit, minmax(250px, 1fr))`,
      gap: '20px',
    }}>
      {[...Array(count)].map((_, index) => (
        <motion.div
          key={index}
          variants={skeletonVariants}
          animate="animate"
          style={{
            ...getSkeletonStyle(),
            backgroundColor: '#e0e0e0',
          }}
        />
      ))}
    </div>
  );
};

export const PageLoader = () => {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(255,255,255,0.9)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
    }}>
      <Loader size={60} text="Loading page..." />
    </div>
  );
};

export const ButtonLoader = ({ size = 16 }) => {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      style={{
        width: size,
        height: size,
        border: `2px solid white`,
        borderTopColor: 'transparent',
        borderRadius: '50%',
      }}
    />
  );
};

export default Loader;
