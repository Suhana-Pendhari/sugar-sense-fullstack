import React from 'react';
import { motion } from 'framer-motion';
import { ButtonLoader } from './Loader';

const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon = null,
  iconPosition = 'left',
  ...props
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: 'var(--primary-color)',
          color: 'white',
          border: 'none',
          '&:hover:not(:disabled)': {
            backgroundColor: 'var(--primary-dark)',
          },
        };
      case 'secondary':
        return {
          backgroundColor: 'var(--secondary-color)',
          color: 'white',
          border: 'none',
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          color: 'var(--primary-color)',
          border: '2px solid var(--primary-color)',
          '&:hover:not(:disabled)': {
            backgroundColor: 'var(--primary-color)',
            color: 'white',
          },
        };
      case 'danger':
        return {
          backgroundColor: '#F44336',
          color: 'white',
          border: 'none',
          '&:hover:not(:disabled)': {
            backgroundColor: '#D32F2F',
          },
        };
      case 'success':
        return {
          backgroundColor: '#4CAF50',
          color: 'white',
          border: 'none',
        };
      default:
        return {};
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          padding: '6px 12px',
          fontSize: '12px',
        };
      case 'medium':
        return {
          padding: '10px 20px',
          fontSize: '14px',
        };
      case 'large':
        return {
          padding: '14px 28px',
          fontSize: '16px',
        };
      default:
        return {};
    }
  };

  const styles = {
    ...getVariantStyles(),
    ...getSizeStyles(),
    width: fullWidth ? '100%' : 'auto',
    borderRadius: '8px',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.7 : 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.3s',
    fontWeight: '500',
    ...props.style,
  };

  const handleClick = (e) => {
    if (!disabled && !loading && onClick) {
      onClick(e);
    }
  };

  return (
    <motion.button
      type={type}
      onClick={handleClick}
      disabled={disabled || loading}
      style={styles}
      whileHover={!disabled && !loading ? { scale: 1.02 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      {...props}
    >
      {loading && <ButtonLoader size={size === 'small' ? 12 : 16} />}
      
      {!loading && icon && iconPosition === 'left' && (
        <span style={{ display: 'flex' }}>{icon}</span>
      )}
      
      <span>{children}</span>
      
      {!loading && icon && iconPosition === 'right' && (
        <span style={{ display: 'flex' }}>{icon}</span>
      )}
    </motion.button>
  );
};

export const IconButton = ({ icon, onClick, size = 'medium', ...props }) => {
  const getSize = () => {
    switch (size) {
      case 'small': return '32px';
      case 'medium': return '40px';
      case 'large': return '48px';
      default: return '40px';
    }
  };

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      style={{
        width: getSize(),
        height: getSize(),
        borderRadius: '50%',
        border: 'none',
        backgroundColor: 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'background 0.3s',
        ...props.style,
      }}
      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)'}
      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      {...props}
    >
      {icon}
    </motion.button>
  );
};

export default Button;
