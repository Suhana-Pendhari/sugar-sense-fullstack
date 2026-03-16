import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHeart, FaRegHeart, FaLeaf, FaFire, FaWeight } from 'react-icons/fa';

const FoodCard = ({ food, onToggleFavorite, isFavorite }) => {
  const getClassificationColor = (classification) => {
    switch (classification) {
      case 'green': return '#4CAF50';
      case 'yellow': return '#FFC107';
      case 'red': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getClassificationLabel = (classification) => {
    switch (classification) {
      case 'green': return 'Safe';
      case 'yellow': return 'Moderate';
      case 'red': return 'Avoid';
      default: return 'Unknown';
    }
  };

  return (
    <motion.div
      className="card"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      style={{
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Classification Badge */}
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '10px',
        padding: '4px 12px',
        backgroundColor: getClassificationColor(food.classification),
        color: 'white',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '600',
        zIndex: 1,
      }}>
        {getClassificationLabel(food.classification)}
      </div>

      {/* Favorite Button */}
      <button
        onClick={() => onToggleFavorite && onToggleFavorite(food)}
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          background: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          zIndex: 1,
          color: isFavorite ? '#F44336' : '#999',
          transition: 'all 0.3s',
        }}
      >
        {isFavorite ? <FaHeart /> : <FaRegHeart />}
      </button>

      {/* Product Image */}
      <div style={{
        height: '150px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        backgroundColor: 'var(--background-light)',
      }}>
        {food.imageUrl ? (
          <img
            src={food.imageUrl}
            alt={food.productName}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
            }}
          />
        ) : (
          <div style={{
            width: '80px',
            height: '80px',
            backgroundColor: '#e0e0e0',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#999',
          }}>
            No Image
          </div>
        )}
      </div>

      {/* Product Info */}
      <div style={{ padding: '20px' }}>
        <h3 style={{
          fontSize: '16px',
          marginBottom: '5px',
          lineHeight: '1.4',
          height: '44px',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
        }}>
          {food.productName}
        </h3>

        {food.brand && (
          <p style={{
            fontSize: '14px',
            color: 'var(--text-light)',
            marginBottom: '10px',
          }}>
            {food.brand}
          </p>
        )}

        {/* Nutritional Stats */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '15px',
          padding: '10px 0',
          borderTop: '1px solid #eee',
          borderBottom: '1px solid #eee',
        }}>
          <div style={{ textAlign: 'center' }}>
            <FaFire style={{ color: '#FF5722', marginBottom: '4px' }} />
            <div style={{ fontSize: '14px', fontWeight: '600' }}>
              {food.nutritionalInfo?.calories || 0}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-light)' }}>kcal</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <FaLeaf style={{ color: '#4CAF50', marginBottom: '4px' }} />
            <div style={{ fontSize: '14px', fontWeight: '600' }}>
              {food.nutritionalInfo?.totalCarbohydrates || 0}g
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-light)' }}>Carbs</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <FaWeight style={{ color: '#2196F3', marginBottom: '4px' }} />
            <div style={{ fontSize: '14px', fontWeight: '600' }}>
              {food.nutritionalInfo?.sugars?.total || 0}g
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-light)' }}>Sugar</div>
          </div>
        </div>

        {/* View Details Button */}
        <Link
          to={`/results/${food.barcode}`}
          className="btn btn-outline"
          style={{
            width: '100%',
            padding: '8px',
            fontSize: '14px',
          }}
        >
          View Details
        </Link>
      </div>
    </motion.div>
  );
};

export default FoodCard;
