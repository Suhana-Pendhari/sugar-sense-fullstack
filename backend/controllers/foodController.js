const FoodDatabase = require('../models/FoodDatabase');
const FoodScan = require('../models/FoodScan');
const Favorite = require('../models/Favorite');

const databaseConnector = require('../utils/databaseConnector');
const nutritionClassifier = require('../utils/nutritionClassifier');
const glycemicCalculator = require('../utils/glycemicCalculator');

function normalizeClassification(value) {
  return ['green', 'yellow', 'red'].includes(value) ? value : 'green';
}

function flattenSugars(sugars) {
  if (sugars == null) return 0;
  if (typeof sugars === 'object') return sugars.total || 0;
  return sugars;
}

function buildAnalysisFields(productData) {
  const nutritionalInfo = productData?.nutritionalInfo || {};
  const sugars = nutritionalInfo?.sugars || {};

  const classification = nutritionClassifier.classifyFood({
    totalSugars: sugars.total || flattenSugars(sugars) || 0,
    addedSugars: sugars.added || 0,
    totalCarbohydrates: nutritionalInfo.totalCarbohydrates || 0,
    fiber: nutritionalInfo.fiber || 0,
  });

  const glycemicIndex = glycemicCalculator.estimateGlycemicIndex(
    productData?.productName,
    productData?.category,
    {
      totalCarbohydrates: nutritionalInfo.totalCarbohydrates || 0,
      sugars: sugars.total || flattenSugars(sugars) || 0,
      fiber: nutritionalInfo.fiber || 0,
    }
  );

  const glycemicLoad = glycemicCalculator.calculateGlycemicLoad(
    glycemicIndex.value,
    nutritionalInfo.totalCarbohydrates || 0,
    100
  );

  return {
    classification: classification.classification,
    servingRecommendation: classification.safeServing,
    glycemicAnalysis: {
      glycemicIndex,
      glycemicLoad,
      interpretation: glycemicCalculator.interpretGlycemicLoad(glycemicLoad),
      recommendation: glycemicCalculator.getRecommendation(glycemicIndex.value, glycemicLoad),
    },
    analysis: classification.analysis,
  };
}

function sanitizeScanPayload(body, userId) {
  const nutritionalInfo = body.nutritionalInfo || {};
  const analysis = body.classification ? { classification: body.classification, servingRecommendation: body.servingRecommendation } : buildAnalysisFields(body);

  return {
    user: userId,
    barcode: String(body.barcode),
    productName: body.productName || 'Unknown Product',
    brand: body.brand || '',
    category: body.category || '',
    imageUrl: body.imageUrl || '',
    nutritionalInfo: {
      servingSize: nutritionalInfo.servingSize || '100g',
      servingWeight: nutritionalInfo.servingWeight || 100,
      calories: nutritionalInfo.calories || 0,
      totalCarbohydrates: nutritionalInfo.totalCarbohydrates || 0,
      sugars: {
        total: flattenSugars(nutritionalInfo.sugars),
        added: nutritionalInfo.sugars?.added || 0,
      },
      fiber: nutritionalInfo.fiber || 0,
      protein: nutritionalInfo.protein || 0,
      fat: {
        total: nutritionalInfo.fat?.total || 0,
        saturated: nutritionalInfo.fat?.saturated || 0,
        trans: nutritionalInfo.fat?.trans || 0,
      },
      sodium: nutritionalInfo.sodium || 0,
    },
    glycemicAnalysis: body.glycemicAnalysis,
    classification: normalizeClassification(analysis.classification || body.classification),
    servingRecommendation: body.servingRecommendation || analysis.servingRecommendation,
    scannedAt: new Date(),
  };
}

function sanitizeFavoritePayload(body) {
  const nutritionalInfo = body.nutritionalInfo || {};
  return {
    barcode: String(body.barcode),
    productName: body.productName || 'Unknown Product',
    brand: body.brand || '',
    category: body.category || '',
    imageUrl: body.imageUrl || '',
    nutritionalInfo: {
      servingSize: nutritionalInfo.servingSize || '100g',
      calories: nutritionalInfo.calories || 0,
      totalCarbohydrates: nutritionalInfo.totalCarbohydrates || 0,
      sugars: flattenSugars(nutritionalInfo.sugars),
      fiber: nutritionalInfo.fiber || 0,
    },
    classification: ['green', 'yellow', 'red'].includes(body.classification)
      ? body.classification
      : 'unknown',
  };
}

// @desc    Get food info by barcode
// @route   GET /api/food/barcode/:barcode
// @access  Private
exports.getFoodByBarcode = async (req, res) => {
  try {
    const { barcode } = req.params;
    if (!barcode) {
      return res.status(400).json({ success: false, message: 'Barcode is required' });
    }

    let product = await FoodDatabase.findOne({ barcode });
    if (!product) {
      product = await databaseConnector.getProductData(barcode, ['openfoodfacts']);
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const productObj = typeof product.toObject === 'function' ? product.toObject() : product;
    const enriched = { ...productObj, ...buildAnalysisFields(productObj), barcode };

    return res.json({ success: true, data: enriched });
  } catch (error) {
    console.error('getFoodByBarcode error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Save food scan (with duplicate handling)
// @route   POST /api/food/scan
// @access  Private
exports.saveFoodScan = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const { barcode } = req.body;
    if (!barcode) {
      return res.status(400).json({ success: false, message: 'Barcode is required' });
    }

    const scanData = sanitizeScanPayload(req.body, userId);

    const existingScan = await FoodScan.findOne({ user: userId, barcode });
    if (existingScan) {
      const updatedScan = await FoodScan.findByIdAndUpdate(
        existingScan._id,
        {
          $set: {
            ...scanData,
            scannedAt: new Date(),
          },
          $inc: { scanCount: 1 },
        },
        { new: true, runValidators: true }
      );

      return res.json({
        success: true,
        data: updatedScan,
        message: 'Scan updated successfully',
      });
    }

    const scan = await FoodScan.create({ ...scanData, scanCount: 1 });
    return res.json({
      success: true,
      data: scan,
      message: 'Scan saved successfully',
    });
  } catch (error) {
    console.error('saveFoodScan error:', error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Scan already exists',
        barcode: error.keyValue?.barcode,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getScanHistory = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;
    const skip = (page - 1) * limit;

    const scans = await FoodScan.find({ user: userId })
      .sort({ scannedAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await FoodScan.countDocuments({ user: userId });

    return res.json({
      success: true,
      data: scans,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('getScanHistory error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.deleteScan = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const scan = await FoodScan.findOneAndDelete({ _id: req.params.id, user: userId });
    if (!scan) return res.status(404).json({ success: false, message: 'Scan not found' });
    return res.json({ success: true, message: 'Scan deleted' });
  } catch (error) {
    console.error('deleteScan error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.addToFavorites = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const payload = sanitizeFavoritePayload(req.body);
    if (!payload.barcode) {
      return res.status(400).json({ success: false, message: 'Barcode is required' });
    }

    const fav = await Favorite.findOneAndUpdate(
      { user: userId, barcode: payload.barcode },
      {
        $set: payload,
        $inc: { frequency: 1 },
        $setOnInsert: { user: userId, lastUsed: new Date() },
      },
      { upsert: true, new: true, runValidators: true }
    );
    return res.json({ success: true, data: fav });
  } catch (error) {
    console.error('addToFavorites error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getFavorites = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const favs = await Favorite.find({ user: userId }).sort({ updatedAt: -1 });
    return res.json({ success: true, data: favs });
  } catch (error) {
    console.error('getFavorites error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.removeFromFavorites = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const fav = await Favorite.findOneAndDelete({ user: userId, barcode: req.params.barcode });
    if (!fav) return res.status(404).json({ success: false, message: 'Favorite not found' });
    return res.json({ success: true, message: 'Removed from favorites' });
  } catch (error) {
    console.error('removeFromFavorites error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.updateFavoriteNotes = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const fav = await Favorite.findOneAndUpdate(
      { user: userId, barcode: req.params.barcode },
      { $set: { notes: req.body.notes || '' } },
      { new: true }
    );
    if (!fav) return res.status(404).json({ success: false, message: 'Favorite not found' });
    return res.json({ success: true, data: fav });
  } catch (error) {
    console.error('updateFavoriteNotes error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.searchFoods = async (req, res) => {
  try {
    const { query } = req.query;
    const foods = await FoodDatabase.searchFoods(query || '', { limit: 50 });
    return res.json({ success: true, data: foods });
  } catch (error) {
    console.error('searchFoods error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await FoodDatabase.distinct('category');
    return res.json({ success: true, data: categories.filter(Boolean) });
  } catch (error) {
    console.error('getCategories error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getFoodsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const foods = await FoodDatabase.find({ category }).limit(50);
    return res.json({ success: true, data: foods });
  } catch (error) {
    console.error('getFoodsByCategory error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getUserStats = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const scans = await FoodScan.find({ user: userId });
    return res.json({
      success: true,
      data: {
        totalScans: scans.length,
        greenCount: scans.filter((s) => s.classification === 'green').length,
        yellowCount: scans.filter((s) => s.classification === 'yellow').length,
        redCount: scans.filter((s) => s.classification === 'red').length,
      },
    });
  } catch (error) {
    console.error('getUserStats error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getNutritionTrends = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const days = parseInt(req.query.days, 10) || 7;
    const start = new Date();
    start.setDate(start.getDate() - days);

    const scans = await FoodScan.find({
      user: userId,
      scannedAt: { $gte: start },
    }).sort({ scannedAt: 1 });

    const byDay = {};
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (days - 1 - i));
      const key = date.toISOString().split('T')[0];
      byDay[key] = { date: key, count: 0, green: 0, yellow: 0, red: 0, carbs: 0, sugar: 0 };
    }

    scans.forEach((scan) => {
      const key = new Date(scan.scannedAt).toISOString().split('T')[0];
      if (!byDay[key]) return;
      byDay[key].count += 1;
      if (scan.classification && byDay[key][scan.classification] != null) {
        byDay[key][scan.classification] += 1;
      }
      byDay[key].carbs += scan.nutritionalInfo?.totalCarbohydrates || 0;
      byDay[key].sugar += scan.nutritionalInfo?.sugars?.total || 0;
    });

    return res.json({ success: true, data: Object.values(byDay) });
  } catch (error) {
    console.error('getNutritionTrends error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};
