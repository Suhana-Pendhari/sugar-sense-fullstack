// const mongoose = require('mongoose');

// const foodScanSchema = new mongoose.Schema({
//   user: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'User',
//     required: true,
//   },
//   barcode: {
//     type: String,
//     required: true,
//   },
//   productName: {
//     type: String,
//     required: true,
//   },
//   brand: String,
//   category: String,
//   imageUrl: String,
//   nutritionalInfo: {
//     servingSize: String,
//     servingWeight: Number,
//     calories: Number,
//     totalCarbohydrates: Number,
//     sugars: {
//       total: Number,
//       added: Number,
//     },
//     fiber: Number,
//     protein: Number,
//     fat: {
//       total: Number,
//       saturated: Number,
//       trans: Number,
//     },
//     sodium: Number,
//   },
//   glycemicAnalysis: {
//     glycemicIndex: {
//       value: Number,
//       source: String,
//       category: {
//         type: String,
//         enum: ['low', 'medium', 'high'],
//       },
//     },
//     glycemicLoad: Number,
//     interpretation: String,
//     recommendation: String,
//   },
//   classification: {
//     type: String,
//     enum: ['green', 'yellow', 'red'],
//     required: true,
//   },
//   servingRecommendation: {
//     safeServingSize: String,
//     safeServingGrams: Number,
//     explanation: String,
//     mealServing: String,
//     snackServing: String,
//   },
//   scannedAt: {
//     type: Date,
//     default: Date.now,
//   },
//   location: {
//     type: String,
//     enum: ['home', 'store', 'restaurant', 'other'],
//     default: 'home',
//   },
//   notes: String,
//   isFavorite: {
//     type: Boolean,
//     default: false,
//   },
// }, {
//   timestamps: true,
// });

// // Indexes for faster queries
// foodScanSchema.index({ user: 1, scannedAt: -1 });
// foodScanSchema.index({ barcode: 1, user: 1 });

// module.exports = mongoose.model('FoodScan', foodScanSchema);


const mongoose = require('mongoose');

const foodScanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  barcode: {
    type: String,
    required: true,
  },
  productName: {
    type: String,
    required: true,
  },
  brand: String,
  category: String,
  imageUrl: String,
  nutritionalInfo: {
    servingSize: String,
    servingWeight: Number,
    calories: Number,
    totalCarbohydrates: Number,
    sugars: {
      total: Number,
      added: Number,
    },
    fiber: Number,
    protein: Number,
    fat: {
      total: Number,
      saturated: Number,
      trans: Number,
    },
    sodium: Number,
  },
  glycemicAnalysis: {
    glycemicIndex: {
      value: Number,
      source: String,
      category: {
        type: String,
        enum: ['low', 'medium', 'high'],
      },
    },
    glycemicLoad: Number,
    interpretation: String,
    recommendation: String,
  },
  classification: {
    type: String,
    enum: ['green', 'yellow', 'red'],
    required: true,
  },
  servingRecommendation: {
    mealServing: String,
    snackServing: String,
    explanation: String,
  },
  scannedAt: {
    type: Date,
    default: Date.now,
  },
  scanCount: {
    type: Number,
    default: 1,
  },
  location: {
    type: String,
    enum: ['home', 'store', 'restaurant', 'other'],
    default: 'home',
  },
  notes: String,
  isFavorite: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Compound index for user+barcode (allows multiple scans with different times)
foodScanSchema.index({ user: 1, barcode: 1, scannedAt: -1 });

module.exports = mongoose.model('FoodScan', foodScanSchema);
