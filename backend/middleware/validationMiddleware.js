const { body, validationResult } = require('express-validator');

const AGE_MIN = 18;
const AGE_MAX = 80;
const AGE_RESTRICTION_MESSAGE = 'This age group is not allowed in our website. SugarSense is only designed for ages 18 to 80.';

exports.AGE_MIN = AGE_MIN;
exports.AGE_MAX = AGE_MAX;
exports.AGE_RESTRICTION_MESSAGE = AGE_RESTRICTION_MESSAGE;

exports.validateAgeValue = (age, { required = false } = {}) => {
  if (age === undefined || age === null || age === '') {
    return required ? 'Age is required' : null;
  }
  const parsedAge = typeof age === 'number' ? age : Number(String(age).trim());
  if (!Number.isInteger(parsedAge)) {
    return 'Age must be a whole number between 18 and 80';
  }
  if (parsedAge < AGE_MIN || parsedAge > AGE_MAX) {
    return AGE_RESTRICTION_MESSAGE;
  }
  return null;
};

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
    .isIn(['type1', 'type2', 'gestational', 'pre-diabetic', 'caregiver', '']),

  body('age')
    .notEmpty().withMessage('Age is required')
    .isInt({ min: AGE_MIN, max: AGE_MAX }).withMessage(AGE_RESTRICTION_MESSAGE),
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
    .isInt({ min: AGE_MIN, max: AGE_MAX }).withMessage(AGE_RESTRICTION_MESSAGE),
  
  body('diabetesType')
    .optional()
    .isIn(['type1', 'type2', 'gestational', 'pre-diabetic', 'caregiver', '']),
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
    const mappedErrors = errors.array().map(err => ({
      field: err.path || err.param,
      message: err.msg
    }));
    return res.status(400).json({
      success: false,
      message: mappedErrors[0]?.message || 'Validation error',
      errors: mappedErrors
    });
  }
  next();
};
