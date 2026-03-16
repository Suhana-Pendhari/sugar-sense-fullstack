const mongoose = require('mongoose');

const foodDatabaseSchema = new mongoose.Schema({
  barcode: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  productName: {
    type: String,
    required: true,
  },
  brand: String,
  manufacturer: String,
  category: String,
  subCategory: String,
  imageUrl: String,
  ingredients: [String],
  allergens: [String],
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
      polyunsaturated: Number,
      monounsaturated: Number,
    },
    cholesterol: Number,
    sodium: Number,
    potassium: Number,
    vitamins: {
      vitaminA: Number,
      vitaminC: Number,
      vitaminD: Number,
      vitaminE: Number,
      vitaminK: Number,
      thiamin: Number,
      riboflavin: Number,
      niacin: Number,
      vitaminB6: Number,
      folate: Number,
      vitaminB12: Number,
    },
    minerals: {
      calcium: Number,
      iron: Number,
      magnesium: Number,
      phosphorus: Number,
      zinc: Number,
      copper: Number,
      manganese: Number,
      selenium: Number,
    },
  },
  glycemicData: {
    glycemicIndex: {
      value: Number,
      category: {
        type: String,
        enum: ['low', 'medium', 'high'],
      },
      confidence: {
        type: String,
        enum: ['high', 'medium', 'low'],
      },
    },
    glycemicLoad: Number,
  },
  classifications: {
    nova: Number, // 1-4 for ultra-processed foods
    nutriscore: {
      type: String,
      enum: ['a', 'b', 'c', 'd', 'e'],
    },
    diabetesScore: {
      type: String,
      enum: ['green', 'yellow', 'red'],
    },
  },
  packaging: {
    materials: [String],
    recycling: String,
  },
  labels: [String], // organic, gluten-free, vegan, etc.
  origins: [String],
  certifications: [String],
  dataSource: {
    type: String,
    enum: ['openfoodfacts', 'usda', 'manual', 'verified'],
    default: 'openfoodfacts',
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
  verifiedBy: {
    type: String,
    enum: ['system', 'expert', 'community'],
    default: 'system',
  },
  verificationDate: Date,
  confidenceScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 50,
  },
  metadata: {
    source: String,
    importedAt: Date,
    importVersion: String,
  },
}, {
  timestamps: true,
});

// Indexes for search
foodDatabaseSchema.index({ productName: 'text', brand: 'text', category: 'text' });
foodDatabaseSchema.index({ category: 1, subCategory: 1 });
foodDatabaseSchema.index({ 'classifications.diabetesScore': 1 });
foodDatabaseSchema.index({ 'glycemicData.glycemicIndex.category': 1 });

// Method to get safe serving size
foodDatabaseSchema.methods.getSafeServing = function(userLimits = {}) {
  const netCarbs = this.nutritionalInfo.totalCarbohydrates - (this.nutritionalInfo.fiber || 0);
  const dailyCarbLimit = userLimits.dailyCarbLimit || 200;
  
  if (netCarbs <= 0) return { type: 'unlimited', amount: 'Can be consumed freely' };
  
  const maxPerMeal = 60;
  const maxPerSnack = 30;
  
  const mealServings = Math.floor(maxPerMeal / netCarbs);
  const snackServings = Math.floor(maxPerSnack / netCarbs);
  
  return {
    netCarbs,
    mealServing: mealServings > 0 ? `${mealServings} serving(s)` : 'Not recommended for meals',
    snackServing: snackServings > 0 ? `${snackServings} serving(s)` : 'Not recommended for snacks',
    dailyPercentage: ((netCarbs / dailyCarbLimit) * 100).toFixed(1) + '%',
  };
};

// Static method to search foods
foodDatabaseSchema.statics.searchFoods = function(query, filters = {}) {
  const searchQuery = {};
  
  if (query) {
    searchQuery.$text = { $search: query };
  }
  
  if (filters.category) {
    searchQuery.category = filters.category;
  }
  
  if (filters.diabetesScore) {
    searchQuery['classifications.diabetesScore'] = filters.diabetesScore;
  }
  
  if (filters.maxCarbs) {
    searchQuery['nutritionalInfo.totalCarbohydrates'] = { $lte: filters.maxCarbs };
  }
  
  return this.find(searchQuery)
    .sort(filters.sort || { confidenceScore: -1 })
    .limit(filters.limit || 50);
};

module.exports = mongoose.model('FoodDatabase', foodDatabaseSchema);
