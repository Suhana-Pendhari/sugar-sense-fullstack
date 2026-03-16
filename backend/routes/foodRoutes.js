const express = require('express');
const router = express.Router();
const foodController = require('../controllers/foodController');
const authMiddleware = require('../middleware/authMiddleware');

console.log('foodController loaded:', foodController ? 'Yes' : 'No');

// All food routes require authentication
router.use(authMiddleware);

// Barcode scanning
router.get('/barcode/:barcode', foodController.getFoodByBarcode);

// Scan history
router.post('/scan', foodController.saveFoodScan);
router.get('/history', foodController.getScanHistory);
router.delete('/history/:id', foodController.deleteScan);

// Favorites
router.post('/favorites', foodController.addToFavorites);
router.get('/favorites', foodController.getFavorites);
router.delete('/favorites/:barcode', foodController.removeFromFavorites);
router.put('/favorites/:barcode', foodController.updateFavoriteNotes);

// Search and browse
router.get('/search', foodController.searchFoods);
router.get('/categories', foodController.getCategories);
router.get('/category/:category', foodController.getFoodsByCategory);

// Statistics
router.get('/stats', foodController.getUserStats);
router.get('/trends', foodController.getNutritionTrends);

module.exports = router;