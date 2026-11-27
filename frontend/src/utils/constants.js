export const AGE_GROUP = {
  min: 18,
  max: 80,
};

export const AGE_RESTRICTION_MESSAGE = 'This age group is not allowed in our website.';
export const AGE_GROUP_NOTICE = 'SugarSense is designed exclusively for adults aged 18 to 80.';

export const DIABETES_TYPES = [
  { value: 'type1', label: 'Type 1 Diabetes' },
  { value: 'type2', label: 'Type 2 Diabetes' },
  { value: 'gestational', label: 'Gestational Diabetes' },
  { value: 'pre-diabetic', label: 'Pre-diabetic' },
  { value: 'caregiver', label: 'Caregiver / Family Member' },
];

export const FOOD_CATEGORIES = [
  'Bakery',
  'Beverages',
  'Dairy',
  'Fruits',
  'Vegetables',
  'Grains',
  'Protein',
  'Snacks',
  'Sweets',
  'Sauces',
  'Frozen Foods',
  'Canned Goods',
  'Other',
];

export const CLASSIFICATION_COLORS = {
  green: '#4CAF50',
  yellow: '#FFC107',
  red: '#F44336',
};

export const CLASSIFICATION_LABELS = {
  green: 'Safe to Eat',
  yellow: 'Consume in Moderation',
  red: 'Avoid or Limit Strictly',
};

export const GLYCEMIC_INDEX_RANGES = {
  low: { min: 0, max: 55 },
  medium: { min: 56, max: 69 },
  high: { min: 70, max: 100 },
};

export const GLYCEMIC_LOAD_RANGES = {
  low: { min: 0, max: 10 },
  medium: { min: 11, max: 19 },
  high: { min: 20, max: Infinity },
};

export const DAILY_LIMITS = {
  carbohydrates: 200, // grams
  sugars: 25, // grams
  fiber: 25, // grams
  calories: 2000, // kcal
};

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    UPDATE_PROFILE: '/auth/profile',
    CHANGE_PASSWORD: '/auth/change-password',
  },
  FOOD: {
    BARCODE: (barcode) => `/food/barcode/${barcode}`,
    SCAN: '/food/scan',
    HISTORY: '/food/history',
    FAVORITES: '/food/favorites',
    FAVORITE: (barcode) => `/food/favorites/${barcode}`,
    SEARCH: '/food/search',
    CATEGORIES: '/food/categories',
    STATS: '/food/stats',
  },
  USER: {
    PROFILE: '/user/profile',
    PREFERENCES: '/user/preferences',
    GOALS: '/user/goals',
    PROGRESS: '/user/progress',
    EXPORT: '/user/export',
  },
};

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Session expired. Please login again.',
  NOT_FOUND: 'Product not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
};

export const SUCCESS_MESSAGES = {
  LOGIN: 'Login successful!',
  REGISTER: 'Registration successful!',
  LOGOUT: 'Logged out successfully.',
  PROFILE_UPDATED: 'Profile updated successfully.',
  FAVORITE_ADDED: 'Added to favorites.',
  FAVORITE_REMOVED: 'Removed from favorites.',
  SCAN_SAVED: 'Scan saved to history.',
};
