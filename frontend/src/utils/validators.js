import { AGE_GROUP, AGE_RESTRICTION_MESSAGE } from './constants';

export const validators = {
  // Email validation
  email: (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return 'Email is required';
    if (!re.test(email)) return 'Please enter a valid email address';
    return '';
  },

  // Password validation
  password: (password) => {
    if (!password) return 'Password is required';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter';
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
    return '';
  },

  // Confirm password validation
  confirmPassword: (password, confirmPassword) => {
    if (!confirmPassword) return 'Please confirm your password';
    if (password !== confirmPassword) return 'Passwords do not match';
    return '';
  },

  // Name validation
  name: (name) => {
    if (!name) return 'Name is required';
    if (name.length < 2) return 'Name must be at least 2 characters';
    if (name.length > 50) return 'Name must be less than 50 characters';
    return '';
  },

  // Barcode validation
  barcode: (barcode) => {
    if (!barcode) return 'Barcode is required';
    if (!/^\d+$/.test(barcode)) return 'Barcode must contain only numbers';
    if (barcode.length < 8 || barcode.length > 14) {
      return 'Barcode must be between 8 and 14 digits';
    }
    return '';
  },

  // Age validation (strictly 18 to 80)
  age: (age, { required = false } = {}) => {
    const trimmed = age === undefined || age === null ? '' : String(age).trim();
    if (!trimmed) {
      return required ? 'Age is required (18 to 80)' : '';
    }
    const parsed = Number(trimmed);
    if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
      return 'Age must be a number';
    }
    if (!Number.isInteger(parsed)) {
      return 'Age must be a whole number between 18 and 80';
    }
    if (parsed < AGE_GROUP.min || parsed > AGE_GROUP.max) {
      return AGE_RESTRICTION_MESSAGE;
    }
    return '';
  },

  // Serving size validation
  servingSize: (size) => {
    if (!size) return 'Serving size is required';
    if (size <= 0) return 'Serving size must be greater than 0';
    return '';
  },

  // Carbohydrate limit validation
  carbLimit: (limit) => {
    if (!limit) return '';
    const numLimit = parseInt(limit);
    if (isNaN(numLimit)) return 'Limit must be a number';
    if (numLimit < 0) return 'Limit must be greater than 0';
    if (numLimit > 500) return 'Limit seems too high';
    return '';
  },

  // Sugar limit validation
  sugarLimit: (limit) => {
    if (!limit) return '';
    const numLimit = parseInt(limit);
    if (isNaN(numLimit)) return 'Limit must be a number';
    if (numLimit < 0) return 'Limit must be greater than 0';
    if (numLimit > 100) return 'Limit seems too high';
    return '';
  },

  // Form validation helper
  validateForm: (data, rules) => {
    const errors = {};
    let isValid = true;

    Object.keys(rules).forEach(field => {
      const value = data[field];
      const rule = rules[field];
      
      if (typeof rule === 'function') {
        const error = rule(value);
        if (error) {
          errors[field] = error;
          isValid = false;
        }
      } else if (Array.isArray(rule)) {
        rule.forEach(r => {
          const error = r(value);
          if (error) {
            errors[field] = error;
            isValid = false;
          }
        });
      }
    });

    return { isValid, errors };
  },

  // Login form validation
  validateLogin: (data) => {
    return validators.validateForm(data, {
      email: validators.email,
      password: (pass) => !pass ? 'Password is required' : '',
    });
  },

  // Register form validation
  validateRegister: (data) => {
    const errors = {};
    
    const nameError = validators.name(data.name);
    if (nameError) errors.name = nameError;
    
    const emailError = validators.email(data.email);
    if (emailError) errors.email = emailError;
    
    const passwordError = validators.password(data.password);
    if (passwordError) errors.password = passwordError;
    
    const confirmError = validators.confirmPassword(data.password, data.confirmPassword);
    if (confirmError) errors.confirmPassword = confirmError;

    const ageError = validators.age(data.age, { required: true });
    if (ageError) errors.age = ageError;
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  },

  // Profile form validation
  validateProfile: (data) => {
    const errors = {};
    
    const nameError = validators.name(data.name);
    if (nameError) errors.name = nameError;
    
    const ageError = validators.age(data.age, { required: true });
    if (ageError) errors.age = ageError;
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  },

  // Barcode form validation
  validateBarcode: (data) => {
    const errors = {};
    
    const barcodeError = validators.barcode(data.barcode);
    if (barcodeError) errors.barcode = barcodeError;
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  },

  // Preferences validation
  validatePreferences: (data) => {
    const errors = {};
    
    const carbError = validators.carbLimit(data.dailyCarbLimit);
    if (carbError) errors.dailyCarbLimit = carbError;
    
    const sugarError = validators.sugarLimit(data.dailySugarLimit);
    if (sugarError) errors.dailySugarLimit = sugarError;
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  },
};

export default validators;
