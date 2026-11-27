const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const { AGE_MIN, AGE_MAX, AGE_RESTRICTION_MESSAGE } = require('../middleware/validationMiddleware');

console.log('authController loaded:', authController ? 'Yes' : 'No');

// Validation rules
const registerValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('age')
    .notEmpty().withMessage('Age is required')
    .isInt({ min: AGE_MIN, max: AGE_MAX }).withMessage(AGE_RESTRICTION_MESSAGE),
];

const profileValidation = [
  body('age')
    .optional()
    .isInt({ min: AGE_MIN, max: AGE_MAX }).withMessage(AGE_RESTRICTION_MESSAGE),
];

const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Routes
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.get('/me', authMiddleware, authController.getMe);
router.post('/logout', authMiddleware, authController.logout);
router.put('/profile', authMiddleware, profileValidation, authController.updateProfile);
router.post('/change-password', authMiddleware, authController.changePassword);

module.exports = router;
