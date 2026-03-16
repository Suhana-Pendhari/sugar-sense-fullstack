const { body, validationResult } = require('express-validator');

// Validation rules for different operations
exports.validateRegistration = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  
  body('email')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/).withMessage('Password must contain at least one letter and one number'),
  
  body('diabetesType')
    .optional()
    .isIn(['type1', 'type2', 'gestational', 'pre-diabetic', 'caregiver']),
];

exports.validateLogin = [
  body('email')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required'),
];

exports.validateProfileUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  
  body('age')
    .optional()
    .isInt({ min: 0, max: 120 }).withMessage('Age must be between 0 and 120'),
  
  body('diabetesType')
    .optional()
    .isIn(['type1', 'type2', 'gestational', 'pre-diabetic', 'caregiver']),
];

exports.validateBarcode = [
  body('barcode')
    .notEmpty().withMessage('Barcode is required')
    .isString().withMessage('Barcode must be a string')
    .matches(/^\d+$/).withMessage('Barcode must contain only numbers'),
];

exports.validateScan = [
  body('barcode')
    .notEmpty().withMessage('Barcode is required'),
  
  body('productName')
    .notEmpty().withMessage('Product name is required'),
  
  body('classification')
    .isIn(['green', 'yellow', 'red']).withMessage('Invalid classification'),
];

// Middleware to check validation results
exports.checkValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  next();
};
