import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHeart, FaTrash, FaStar, FaNotesMedical } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { scanService } from '../services/scanService';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingNotes, setEditingNotes] = useState(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await scanService.getFavorites();
      setFavorites(response.data || []);
    } catch (error) {
      toast.error('Error loading favorites');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (barcode) => {
    try {
      await scanService.removeFromFavorites(barcode);
      setFavorites(favorites.filter(fav => fav.barcode !== barcode));
      toast.success('Removed from favorites');
    } catch (error) {
      toast.error('Error removing from favorites');
    }
  };

  const handleUpdateNotes = async (barcode) => {
    try {
      await scanService.updateFavoriteNotes(barcode, notes);
      setFavorites(favorites.map(fav => 
        fav.barcode === barcode ? { ...fav, notes } : fav
      ));
      setEditingNotes(null);
      setNotes('');
      toast.success('Notes updated');
    } catch (error) {
      toast.error('Error updating notes');
    }
  };

  const getClassificationColor = (classification) => {
    switch (classification) {
      case 'green': return '#4CAF50';
      case 'yellow': return '#FFC107';
      case 'red': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px',
      }}>
        <div className="loader">Loading favorites...</div>
      </div>
    );
  }

  return (
    <div className="favorites-page container" style={{ padding: '40px 20px' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '30px',
        }}>
          <h1 style={{ color: 'var(--primary-color)' }}>
            <FaHeart style={{ marginRight: '10px', color: 'red' }} />
            Your Favorites
          </h1>
          <p>{favorites.length} saved items</p>
        </div>

        {favorites.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: '20px',
          }}>
            {favorites.map((favorite) => (
              <motion.div
                key={favorite.barcode}
                className="card"
                whileHover={{ scale: 1.02 }}
                style={{ position: 'relative' }}
              >
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  display: 'flex',
                  gap: '5px',
                }}>
                  <button
                    onClick={() => handleRemove(favorite.barcode)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#F44336',
                      fontSize: '16px',
                    }}
                  >
                    <FaTrash />
                  </button>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '15px',
                  marginBottom: '15px',
                }}>
                  {favorite.imageUrl ? (
                    <img
                      src={favorite.imageUrl}
                      alt={favorite.productName}
                      style={{
                        width: '80px',
                        height: '80px',
                        objectFit: 'contain',
                        borderRadius: '8px',
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '80px',
                      height: '80px',
                      backgroundColor: 'var(--background-light)',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-light)',
                    }}>
                      No Image
                    </div>
                  )}

                  <div style={{ flex: 1 }}>
                    <h3 style={{ marginBottom: '5px', fontSize: '16px' }}>
                      {favorite.productName}
                    </h3>
                    {favorite.brand && (
                      <p style={{ color: 'var(--text-light)', fontSize: '14px' }}>
                        {favorite.brand}
                      </p>
                    )}
                    <div style={{
                      display: 'inline-block',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      backgroundColor: getClassificationColor(favorite.classification),
                      color: 'white',
                      fontSize: '12px',
                      fontWeight: '600',
                      marginTop: '5px',
                    }}>
                      {favorite.classification?.toUpperCase()}
                    </div>
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '15px',
                  marginBottom: '15px',
                  fontSize: '14px',
                  color: 'var(--text-light)',
                }}>
                  <span>⚡ {favorite.frequency || 1} scans</span>
                  <span>📅 {favorite.lastUsed ? new Date(favorite.lastUsed).toLocaleDateString() : '—'}</span>
                </div>

                {editingNotes === favorite.barcode ? (
                  <div style={{ marginBottom: '15px' }}>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add notes about this product..."
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        marginBottom: '10px',
                        minHeight: '80px',
                      }}
                    />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleUpdateNotes(favorite.barcode)}
                        style={{ padding: '8px 16px', fontSize: '14px' }}
                      >
                        Save
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => setEditingNotes(null)}
                        style={{ padding: '8px 16px', fontSize: '14px' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => {
                      setEditingNotes(favorite.barcode);
                      setNotes(favorite.notes || '');
                    }}
                    style={{
                      padding: '10px',
                      backgroundColor: 'var(--background-light)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      marginBottom: '15px',
                    }}
                  >
                    {favorite.notes ? (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <FaNotesMedical style={{ color: 'var(--primary-color)' }} />
                        <p style={{ fontSize: '14px', margin: 0 }}>{favorite.notes}</p>
                      </div>
                    ) : (
                      <p style={{ fontSize: '14px', color: 'var(--text-light)', margin: 0 }}>
                        Click to add notes...
                      </p>
                    )}
                  </div>
                )}

                <Link
                  to={`/results/${favorite.barcode}`}
                  className="btn btn-outline"
                  style={{
                    width: '100%',
                    padding: '10px',
                    fontSize: '14px',
                  }}
                >
                  View Details
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="card" style={{
            textAlign: 'center',
            padding: '60px 20px',
          }}>
            <FaHeart size={60} style={{ color: 'var(--text-light)', marginBottom: '20px', opacity: 0.5 }} />
            <h3 style={{ marginBottom: '10px' }}>No favorites yet</h3>
            <p style={{ color: 'var(--text-light)', marginBottom: '20px' }}>
              Start scanning foods and save your frequently used items for quick access
            </p>
            <Link to="/scan" className="btn btn-primary">
              Scan Now
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Favorites;
