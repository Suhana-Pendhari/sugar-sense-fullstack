const FoodDatabase = require('../models/FoodDatabase');
const FoodScan = require('../models/FoodScan');
const Favorite = require('../models/Favorite');

const databaseConnector = require('../utils/databaseConnector');
const nutritionClassifier = require('../utils/nutritionClassifier');
const glycemicCalculator = require('../utils/glycemicCalculator');

// @desc    Get food info by barcode from Open Food Facts
// @route   GET /api/food/barcode/:barcode
// @access  Private
// @desc    Get food info by barcode from Open Food Facts
// @route   GET /api/food/barcode/:barcode
// @access  Private
exports.getFoodByBarcode = async (req, res) => {
  try {
    const { barcode } = req.params;
    
    if (!barcode) {
      return res.status(400).json({ success: false, message: 'Barcode is required' });
    }

    console.log(`🔍 Fetching product with barcode: ${barcode}`);

    // Try to get from database first
    let productData = await FoodDatabase.findOne({ barcode });
    
    if (!productData) {
      // If not in database, try Open Food Facts
      productData = await databaseConnector.getProductData(barcode, ['openfoodfacts']);
    }

    if (!productData) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found in database' 
      });
    }

    console.log('✅ Product retrieved successfully:', productData.productName);

    // Convert to plain object and remove _id if present in nutritionalInfo
    const productObj = productData.toObject ? productData.toObject() : { ...productData };
    
    // Ensure nutritionalInfo has the correct structure
    if (!productObj.nutritionalInfo) {
      productObj.nutritionalInfo = {
        sugars: { total: 0, added: 0 },
        fat: { total: 0, saturated: 0 }
      };
    }

    // Classify the food
    const classification = nutritionClassifier.classifyFood({
      totalSugars: productObj.nutritionalInfo?.sugars?.total || 0,
      addedSugars: productObj.nutritionalInfo?.sugars?.added || 0,
      totalCarbohydrates: productObj.nutritionalInfo?.totalCarbohydrates || 0,
      fiber: productObj.nutritionalInfo?.fiber || 0,
    });

    // Calculate glycemic impact
    const glycemicIndex = glycemicCalculator.estimateGlycemicIndex(
      productObj.productName,
      productObj.category,
      productObj.nutritionalInfo
    );

    const glycemicLoad = glycemicCalculator.calculateGlycemicLoad(
      glycemicIndex.value,
      productObj.nutritionalInfo?.totalCarbohydrates || 0,
      100
    );

    // Prepare response data without any _id fields
    const enrichedData = {
      barcode: productObj.barcode,
      productName: productObj.productName,
      brand: productObj.brand,
      category: productObj.category,
      imageUrl: productObj.imageUrl,
      nutritionalInfo: productObj.nutritionalInfo,
      glycemicAnalysis: {
        glycemicIndex,
        glycemicLoad: parseFloat(glycemicLoad.toFixed(1)),
        interpretation: glycemicCalculator.interpretGlycemicLoad(glycemicLoad),
        recommendation: glycemicCalculator.getRecommendation(
          glycemicIndex.value, 
          glycemicLoad
        ),
      },
      classification: classification.classification,
      servingRecommendation: classification.safeServing,
      analysis: classification.analysis,
    };

    return res.json({ 
      success: true, 
      data: enrichedData
    });

  } catch (error) {
    console.error('getFoodByBarcode error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
};


function buildAnalysisFields(productData) {
  const nutritionalInfo = productData?.nutritionalInfo || {};
  const sugars = nutritionalInfo?.sugars || {};

  const classification = nutritionClassifier.classifyFood({
    totalSugars: sugars.total || 0,
    addedSugars: sugars.added || 0,
    totalCarbohydrates: nutritionalInfo.totalCarbohydrates || 0,
    fiber: nutritionalInfo.fiber || 0,
  });

  const glycemicIndex = glycemicCalculator.estimateGlycemicIndex(
    productData?.productName,
    productData?.category,
    {
      totalCarbohydrates: nutritionalInfo.totalCarbohydrates || 0,
      sugars: sugars.total || 0,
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

exports.getFoodByBarcode = async (req, res) => {
  try {
    const { barcode } = req.params;
    if (!barcode) {
      return res.status(400).json({ success: false, message: 'Barcode is required' });
    }

    // Try cache first
    let product = await FoodDatabase.findOne({ barcode });
    if (!product) {
      product = await databaseConnector.getProductData(barcode, ['openfoodfacts', 'usda']);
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
// @desc    Save food scan (with duplicate handling)
// @route   POST /api/food/scan
// @access  Private
exports.saveFoodScan = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const { barcode } = req.body;
    
    if (!barcode) {
      return res.status(400).json({ success: false, message: 'Barcode is required' });
    }

    console.log('Saving scan for barcode:', barcode, 'user:', userId);

    // Check if scan already exists for this user and barcode
    const existingScan = await FoodScan.findOne({ 
      user: userId, 
      barcode: barcode 
    });

    if (existingScan) {
      // Update the existing scan - DON'T include _id in the update
      const updateData = { ...req.body };
      delete updateData._id; // Remove _id from update data
      delete updateData.user; // Don't update user
      delete updateData.barcode; // Don't update barcode
      
      updateData.scannedAt = new Date(); // Update the scan time
      updateData.scanCount = (existingScan.scanCount || 1) + 1; // Increment scan count
      
      const updatedScan = await FoodScan.findByIdAndUpdate(
        existingScan._id,
        { $set: updateData },
        { new: true, runValidators: true }
      );
      
      console.log('✅ Updated existing scan for barcode:', barcode);
      return res.json({ 
        success: true, 
        data: updatedScan,
        message: 'Scan updated successfully'
      });
    }

    // Create new scan
    const scanData = {
      ...req.body,
      user: userId,
      scannedAt: new Date(),
      scanCount: 1
    };
    
    // Remove any _id that might be in the request body
    delete scanData._id;

    const scan = await FoodScan.create(scanData);
    console.log('✅ Created new scan for barcode:', barcode);
    
    return res.json({ 
      success: true, 
      data: scan,
      message: 'Scan saved successfully'
    });

  } catch (error) {
    console.error('saveFoodScan error:', error);
    
    // Handle duplicate key error gracefully
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false, 
        message: 'Scan already exists',
        barcode: error.keyValue?.barcode
      });
    }
    
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
};

exports.getScanHistory = async (req, res) => {
  try {
    const userId = req.user?.id;
    const scans = await FoodScan.find({ user: userId }).sort({ scannedAt: -1 }).limit(50);
    return res.json({ success: true, data: scans });
  } catch (error) {
    console.error('getScanHistory error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.deleteScan = async (req, res) => {
  try {
    const userId = req.user?.id;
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
    const userId = req.user?.id;
    const payload = { ...req.body, user: userId };
    if (!payload.barcode) return res.status(400).json({ success: false, message: 'Barcode is required' });
    if (!payload.productName) payload.productName = 'Unknown Product';

    const fav = await Favorite.findOneAndUpdate(
      { user: userId, barcode: payload.barcode },
      { $set: payload, $inc: { frequency: 1 }, $setOnInsert: { lastUsed: new Date() } },
      { upsert: true, new: true }
    );
    return res.json({ success: true, data: fav });
  } catch (error) {
    console.error('addToFavorites error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getFavorites = async (req, res) => {
  try {
    const userId = req.user?.id;
    const favs = await Favorite.find({ user: userId }).sort({ updatedAt: -1 });
    return res.json({ success: true, data: favs });
  } catch (error) {
    console.error('getFavorites error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.removeFromFavorites = async (req, res) => {
  try {
    const userId = req.user?.id;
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
    const userId = req.user?.id;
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

// Prototype-friendly minimal endpoints used by frontend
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
    const userId = req.user?.id;
    const total = await FoodScan.countDocuments({ user: userId });
    return res.json({ success: true, data: { totalScans: total } });
  } catch (error) {
    console.error('getUserStats error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getNutritionTrends = async (req, res) => {
  try {
    return res.json({ success: true, data: [] });
  } catch (error) {
    console.error('getNutritionTrends error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

