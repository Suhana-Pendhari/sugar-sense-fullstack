import React from 'react';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaExclamationTriangle, FaTimesCircle, FaLeaf, FaFire, FaWeight } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const ScanResult = ({ result, onNewScan }) => {
  const getClassificationConfig = (classification) => {
    switch (classification) {
      case 'green':
        return {
          icon: <FaCheckCircle size={48} />,
          color: '#4CAF50',
          title: 'Safe to Eat',
          bgColor: 'rgba(76, 175, 80, 0.1)',
        };
      case 'yellow':
        return {
          icon: <FaExclamationTriangle size={48} />,
          color: '#FFC107',
          title: 'Consume in Moderation',
          bgColor: 'rgba(255, 193, 7, 0.1)',
        };
      case 'red':
        return {
          icon: <FaTimesCircle size={48} />,
          color: '#F44336',
          title: 'Avoid or Limit Strictly',
          bgColor: 'rgba(244, 67, 54, 0.1)',
        };
      default:
        return {
          icon: <FaLeaf size={48} />,
          color: '#9E9E9E',
          title: 'Unknown',
          bgColor: 'rgba(158, 158, 158, 0.1)',
        };
    }
  };

  const config = getClassificationConfig(result.classification);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card"
      style={{ maxWidth: '500px', margin: '0 auto' }}
    >
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
      }}>
        <h2>Scan Result</h2>
        <button onClick={onNewScan} className="btn btn-outline" style={{ padding: '8px 16px' }}>
          New Scan
        </button>
      </div>

      {/* Product Info */}
      <div style={{
        display: 'flex',
        gap: '20px',
        marginBottom: '30px',
        padding: '20px',
        backgroundColor: 'var(--background-light)',
        borderRadius: '12px',
      }}>
        {result.imageUrl ? (
          <img
            src={result.imageUrl}
            alt={result.productName}
            style={{
              width: '100px',
              height: '100px',
              objectFit: 'contain',
              borderRadius: '8px',
            }}
          />
        ) : (
          <div style={{
            width: '100px',
            height: '100px',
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
        <div style={{ flex: 1 }}>
          <h3 style={{ marginBottom: '5px' }}>{result.productName}</h3>
          {result.brand && (
            <p style={{ color: 'var(--text-light)', marginBottom: '5px' }}>{result.brand}</p>
          )}
          <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>
            Barcode: {result.barcode}
          </p>
        </div>
      </div>

      {/* Classification */}
      <div style={{
        textAlign: 'center',
        padding: '30px',
        backgroundColor: config.bgColor,
        borderRadius: '12px',
        marginBottom: '30px',
      }}>
        <div style={{ color: config.color, marginBottom: '15px' }}>
          {config.icon}
        </div>
        <h2 style={{ color: config.color, marginBottom: '10px' }}>
          {config.title}
        </h2>
        <p style={{ color: 'var(--text-light)' }}>
          {result.analysis?.details && Object.entries(result.analysis.details).map(([key, value]) => (
            <span key={key} style={{
              display: 'inline-block',
              margin: '0 5px',
              padding: '4px 8px',
              backgroundColor: 'white',
              borderRadius: '20px',
              fontSize: '12px',
            }}>
              {key}: {value}
            </span>
          ))}
        </p>
      </div>

      {/* Nutritional Info */}
      <div style={{ marginBottom: '30px' }}>
        <h4 style={{ marginBottom: '15px' }}>Nutritional Information</h4>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '10px',
        }}>
          <div style={{
            padding: '15px',
            backgroundColor: 'var(--background-light)',
            borderRadius: '8px',
            textAlign: 'center',
          }}>
            <FaFire style={{ color: '#FF5722', marginBottom: '5px' }} />
            <div style={{ fontSize: '18px', fontWeight: '600' }}>
              {result.nutritionalInfo.calories || 0}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>Calories</div>
          </div>
          <div style={{
            padding: '15px',
            backgroundColor: 'var(--background-light)',
            borderRadius: '8px',
            textAlign: 'center',
          }}>
            <FaLeaf style={{ color: '#4CAF50', marginBottom: '5px' }} />
            <div style={{ fontSize: '18px', fontWeight: '600' }}>
              {result.nutritionalInfo.totalCarbohydrates || 0}g
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>Carbs</div>
          </div>
          <div style={{
            padding: '15px',
            backgroundColor: 'var(--background-light)',
            borderRadius: '8px',
            textAlign: 'center',
          }}>
            <FaWeight style={{ color: '#2196F3', marginBottom: '5px' }} />
            <div style={{ fontSize: '18px', fontWeight: '600' }}>
              {result.nutritionalInfo.sugars?.total || 0}g
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>Sugar</div>
          </div>
        </div>
      </div>

      {/* Serving Recommendation */}
      {result.servingRecommendation && (
        <div style={{
          padding: '20px',
          backgroundColor: 'var(--background-light)',
          borderRadius: '12px',
          marginBottom: '30px',
        }}>
          <h4 style={{ marginBottom: '15px' }}>Serving Recommendation</h4>
          <p style={{ marginBottom: '10px' }}>
            <strong>Meal:</strong> {result.servingRecommendation.mealServing}
          </p>
          <p style={{ marginBottom: '10px' }}>
            <strong>Snack:</strong> {result.servingRecommendation.snackServing}
          </p>
          {result.servingRecommendation.explanation && (
            <p style={{
              fontSize: '14px',
              color: 'var(--text-light)',
              fontStyle: 'italic',
            }}>
              {result.servingRecommendation.explanation}
            </p>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '10px',
      }}>
        <Link
          to={`/results/${result.barcode}`}
          className="btn btn-primary"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          View Details
        </Link>
        <button
          onClick={onNewScan}
          className="btn btn-outline"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          Scan Again
        </button>
      </div>
    </motion.div>
  );
};

export default ScanResult;
