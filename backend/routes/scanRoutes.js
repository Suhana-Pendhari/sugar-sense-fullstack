const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const scanController = require('../controllers/scanController');
const authMiddleware = require('../middleware/authMiddleware');
const { scanLimiter } = require('../middleware/rateLimiter');
const upload = require('../middleware/uploadMiddleware');

console.log('scanController loaded:', scanController ? 'Yes' : 'No');

// All scan routes require authentication
router.use(authMiddleware);
router.use(scanLimiter);

// Validation
const barcodeValidation = [
  body('barcode')
    .notEmpty().withMessage('Barcode is required')
    .matches(/^\d+$/).withMessage('Barcode must contain only numbers')
    .isLength({ min: 8, max: 14 }).withMessage('Barcode must be between 8 and 14 digits'),
];

// Scan routes - make sure all these methods exist in scanController
router.post('/barcode', barcodeValidation, scanController.scanBarcode);
router.post('/manual', barcodeValidation, scanController.manualEntry);
router.post('/image', scanController.scanImage || ((req, res) => res.json({ message: 'Coming soon' })));
router.get('/history', scanController.getScanHistory);
router.get('/history/:id', scanController.getScanDetails);
router.delete('/history/:id', scanController.deleteScan);
router.post('/compare', scanController.compareProducts || ((req, res) => res.json({ message: 'Coming soon' })));
router.get('/recent', scanController.getRecentScans || ((req, res) => res.json({ data: [] })));
router.get('/stats/daily', scanController.getDailyStats || ((req, res) => res.json({ data: {} })));
router.get('/stats/weekly', scanController.getWeeklyStats || ((req, res) => res.json({ data: [] })));
router.post('/batch', scanController.batchScan || ((req, res) => res.json({ message: 'Coming soon' })));
router.post('/upload', upload.single('barcodeImage'), scanController.scanFromImage);
router.post('/upload-multiple', upload.array('barcodeImages', 5), scanController.scanMultipleImages);

module.exports = router;