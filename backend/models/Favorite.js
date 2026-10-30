const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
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
    calories: Number,
    totalCarbohydrates: Number,
    sugars: Number,
    fiber: Number,
  },
  classification: {
    type: String,
    enum: ['green', 'yellow', 'red', 'unknown'],
    default: 'unknown',
  },
  notes: String,
  frequency: {
    type: Number,
    default: 1,
  },
  lastUsed: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

favoriteSchema.index({ user: 1, barcode: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);
