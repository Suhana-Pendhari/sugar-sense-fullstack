import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHeart, FaRegHeart, FaShare, FaDownload, FaInfoCircle, FaArrowLeft } from 'react-icons/fa';
import { toast } from 'react-toastify';
import TrafficLight from '../components/FoodCard/TrafficLight';
import ServingGuide from '../components/FoodCard/ServingGuide';
import { scanService } from '../services/scanService';

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [product, setProduct] = useState(location.state?.product || null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(!product);
  const [error, setError] = useState(null);

  useEffect(() => {
    // If no product data, try to get from location state or redirect
    if (!product) {
      // Check if we have barcode in params
      const barcode = location.pathname.split('/').pop();
      if (barcode && barcode !== 'results') {
        fetchProduct(barcode);
      } else {
        setError('No product data found');
        toast.error('No product data found');
        setTimeout(() => navigate('/scan'), 3000);
      }
    } else {
      checkIfFavorite();
      setLoading(false);
    }
  }, [product, location.pathname, navigate]);

  const fetchProduct = async (barcode) => {
    try {
      setLoading(true);
      const result = await scanService.scanBarcode({ barcode });
      if (result.success) {
        setProduct(result.data);
        checkIfFavorite(barcode);
      } else {
        setError('Product not found');
        toast.error('Product not found');
      }
    } catch (error) {
      setError('Error fetching product');
      toast.error('Error fetching product details');
    } finally {
      setLoading(false);
    }
  };

  const checkIfFavorite = async (barcode = product?.barcode) => {
    if (!barcode) return;
    try {
      const favorites = await scanService.getFavorites();
      const exists = favorites.data?.some(fav => fav.barcode === barcode);
      setIsFavorite(exists);
    } catch (error) {
      console.error('Error checking favorites:', error);
    }
  };

  const toggleFavorite = async () => {
    if (!product) return;
    
    try {
      if (isFavorite) {
        await scanService.removeFromFavorites(product.barcode);
        toast.success('Removed from favorites');
      } else {
        await scanService.addToFavorites({
          barcode: product.barcode,
          productName: product.productName || 'Unknown Product',
          brand: product.brand || '',
          category: product.category || '',
          imageUrl: product.imageUrl || '',
          nutritionalInfo: {
            servingSize: product.nutritionalInfo?.servingSize || '100g',
            calories: product.nutritionalInfo?.calories || 0,
            totalCarbohydrates: product.nutritionalInfo?.totalCarbohydrates || 0,
            sugars: product.nutritionalInfo?.sugars?.total ?? product.nutritionalInfo?.sugars ?? 0,
            fiber: product.nutritionalInfo?.fiber || 0,
          },
          classification: product.classification || 'unknown',
        });
        toast.success('Added to favorites');
      }
      setIsFavorite(!isFavorite);
    } catch (error) {
      toast.error('Error updating favorites');
    }
  };

  const saveScan = async () => {
    if (!product) return;
    
    try {
      await scanService.saveScan({
        ...product,
        scannedAt: new Date(),
      });
    } catch (error) {
      console.error('Error saving scan:', error);
    }
  };

  useEffect(() => {
    if (product && product.barcode) {
      saveScan();
    }
  }, [product]);

  const handleGoBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px',
      }}>
        <div className="loader">
          <div className="spinner"></div>
          <p style={{ marginTop: '20px' }}>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '400px', margin: '0 auto' }}>
          <FaInfoCircle size={48} style={{ color: '#F44336', marginBottom: '20px' }} />
          <h2>Product Not Found</h2>
          <p style={{ color: 'var(--text-light)', margin: '20px 0' }}>
            {error || 'Unable to load product details'}
          </p>
          <button onClick={handleGoBack} className="btn btn-primary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Safe access with defaults
  const nutritionalInfo = product.nutritionalInfo || {};
  const sugars = nutritionalInfo.sugars || { total: 0, added: 0 };
  const fat = nutritionalInfo.fat || { total: 0, saturated: 0 };
  const glycemicAnalysis = product.glycemicAnalysis || {};
  const servingRecommendation = product.servingRecommendation || {
    mealServing: 'Not specified',
    snackServing: 'Not specified',
    explanation: 'Please consult with your healthcare provider for personalized advice.'
  };

  return (
    <div className="results-page container" style={{ padding: '40px 20px' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Back Button */}
        <button
          onClick={handleGoBack}
          style={{
            background: 'none',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--primary-color)',
            cursor: 'pointer',
            marginBottom: '20px',
            fontSize: '16px'
          }}
        >
          <FaArrowLeft />
          Back
        </button>

        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '30px',
          flexWrap: 'wrap',
          gap: '20px',
        }}>
          <h1 style={{ color: 'var(--primary-color)' }}>Analysis Results</h1>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              className="btn btn-outline"
              onClick={toggleFavorite}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {isFavorite ? <FaHeart color="red" /> : <FaRegHeart />}
              {isFavorite ? 'Saved' : 'Save'}
            </button>
            <button className="btn btn-outline" onClick={() => {}}>
              <FaShare />
            </button>
          </div>
        </div>

        {/* Product Info Card */}
        <div className="card" style={{ marginBottom: '30px' }}>
          <div style={{
            display: 'flex',
            gap: '30px',
            flexWrap: 'wrap',
            alignItems: 'center',
          }}>
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.productName || 'Product'}
                style={{
                  width: '150px',
                  height: '150px',
                  objectFit: 'contain',
                  borderRadius: 'var(--border-radius)',
                }}
              />
            ) : (
              <div style={{
                width: '150px',
                height: '150px',
                backgroundColor: 'var(--background-light)',
                borderRadius: 'var(--border-radius)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-light)',
              }}>
                No Image
              </div>
            )}
            <div style={{ flex: 1 }}>
              <h2 style={{ marginBottom: '10px' }}>{product.productName || 'Unknown Product'}</h2>
              {product.brand && (
                <p style={{ color: 'var(--text-light)', marginBottom: '5px' }}>
                  Brand: {product.brand}
                </p>
              )}
              {product.category && (
                <p style={{ color: 'var(--text-light)', marginBottom: '5px' }}>
                  Category: {product.category}
                </p>
              )}
              {product.barcode && (
                <p style={{ color: 'var(--text-light)' }}>
                  Barcode: {product.barcode}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Traffic Light */}
        <div className="card" style={{ marginBottom: '30px', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '20px' }}>Safety Rating</h3>
          <TrafficLight classification={product.classification || 'unknown'} />
        </div>

        {/* Serving Guide */}
        <div className="card" style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '20px' }}>Serving Recommendations</h3>
          <ServingGuide
            servingSize={servingRecommendation}
            glycemicLoad={glycemicAnalysis.glycemicLoad}
          />
        </div>

        {/* Nutritional Information */}
        <div className="card" style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '20px' }}>Nutritional Information</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
          }}>
            <div>
              <p style={{ color: 'var(--text-light)' }}>Serving Size</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                {nutritionalInfo.servingSize || '100g'}
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-light)' }}>Calories</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                {nutritionalInfo.calories || 0} kcal
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-light)' }}>Total Carbs</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                {nutritionalInfo.totalCarbohydrates || 0}g
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-light)' }}>Total Sugars</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                {sugars.total || 0}g
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-light)' }}>Added Sugars</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                {sugars.added || 0}g
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-light)' }}>Fiber</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                {nutritionalInfo.fiber || 0}g
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-light)' }}>Protein</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                {nutritionalInfo.protein || 0}g
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-light)' }}>Total Fat</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                {fat.total || 0}g
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-light)' }}>Saturated Fat</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                {fat.saturated || 0}g
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-light)' }}>Sodium</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                {nutritionalInfo.sodium || 0}mg
              </p>
            </div>
          </div>
        </div>

        {/* Glycemic Analysis */}
        {glycemicAnalysis.glycemicIndex && (
          <div className="card">
            <h3 style={{ marginBottom: '20px' }}>Glycemic Analysis</h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '20px',
            }}>
              <div>
                <p style={{ color: 'var(--text-light)' }}>Glycemic Index</p>
                <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                  {glycemicAnalysis.glycemicIndex.value || 'N/A'} 
                  {glycemicAnalysis.glycemicIndex.category && ` (${glycemicAnalysis.glycemicIndex.category})`}
                </p>
              </div>
              <div>
                <p style={{ color: 'var(--text-light)' }}>Glycemic Load</p>
                <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                  {glycemicAnalysis.glycemicLoad?.toFixed(1) || 'N/A'} 
                  {glycemicAnalysis.interpretation && ` (${glycemicAnalysis.interpretation})`}
                </p>
              </div>
              {glycemicAnalysis.recommendation && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <p style={{
                    padding: '15px',
                    backgroundColor: 'var(--background-light)',
                    borderRadius: 'var(--border-radius)',
                    marginTop: '10px',
                  }}>
                    {glycemicAnalysis.recommendation}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Results;
