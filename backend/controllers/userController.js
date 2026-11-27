const User = require('../models/User');
const FoodScan = require('../models/FoodScan');
const Favorite = require('../models/Favorite');
const { validateAgeValue } = require('../middleware/validationMiddleware');

// @desc    Get user profile
// @route   GET /api/user/profile
// @access  Private
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Get user statistics
    const totalScans = await FoodScan.countDocuments({ user: req.user.id });
    const totalFavorites = await Favorite.countDocuments({ user: req.user.id });
    
    // Get recent activity
    const recentScans = await FoodScan.find({ user: req.user.id })
      .sort({ scannedAt: -1 })
      .limit(5);
    
    res.json({
      success: true,
      data: {
        profile: user,
        stats: {
          totalScans,
          totalFavorites,
        },
        recentScans,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/user/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    if (req.body.age !== undefined) {
      const ageError = validateAgeValue(req.body.age, { required: false });
      if (ageError) {
        return res.status(400).json({
          success: false,
          message: ageError,
        });
      }
    }

    const updates = {
      name: req.body.name,
      diabetesType: req.body.diabetesType,
      age: req.body.age !== undefined && req.body.age !== '' ? Number(req.body.age) : undefined,
      profileImage: req.body.profileImage,
    };
    
    // Remove undefined fields
    Object.keys(updates).forEach(key => 
      updates[key] === undefined && delete updates[key]
    );
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error(error);
    if (error.name === 'ValidationError') {
      const firstMessage = Object.values(error.errors)[0]?.message || 'Validation error';
      return res.status(400).json({
        success: false,
        message: firstMessage,
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Delete user account
// @route   DELETE /api/user/profile
// @access  Private
exports.deleteAccount = async (req, res) => {
  try {
    // Delete user data
    await FoodScan.deleteMany({ user: req.user.id });
    await Favorite.deleteMany({ user: req.user.id });
    await User.findByIdAndDelete(req.user.id);
    
    res.json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Update dietary preferences
// @route   PUT /api/user/preferences
// @access  Private
exports.updatePreferences = async (req, res) => {
  try {
    const { dailyCarbLimit, dailySugarLimit, preferences, allergies } = req.body;
    
    const user = await User.findById(req.user.id);
    
    user.dietaryPreferences = {
      dailyCarbLimit: dailyCarbLimit || user.dietaryPreferences?.dailyCarbLimit || 200,
      dailySugarLimit: dailySugarLimit || user.dietaryPreferences?.dailySugarLimit || 25,
      preferences: preferences || user.dietaryPreferences?.preferences || [],
      allergies: allergies || user.dietaryPreferences?.allergies || [],
    };
    
    await user.save();
    
    res.json({
      success: true,
      data: user.dietaryPreferences,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Get dietary preferences
// @route   GET /api/user/preferences
// @access  Private
exports.getPreferences = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    res.json({
      success: true,
      data: user.dietaryPreferences || {
        dailyCarbLimit: 200,
        dailySugarLimit: 25,
        preferences: [],
        allergies: [],
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Set health goals
// @route   PUT /api/user/goals
// @access  Private
exports.setGoals = async (req, res) => {
  try {
    const { targetWeight, targetHbA1c, weeklyExercise, dailyCalories } = req.body;
    
    const user = await User.findById(req.user.id);
    
    user.healthGoals = {
      targetWeight,
      targetHbA1c,
      weeklyExercise,
      dailyCalories,
      updatedAt: Date.now(),
    };
    
    await user.save();
    
    res.json({
      success: true,
      data: user.healthGoals,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Get health goals
// @route   GET /api/user/goals
// @access  Private
exports.getGoals = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    res.json({
      success: true,
      data: user.healthGoals || {},
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Export user data
// @route   GET /api/user/export
// @access  Private
exports.exportData = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const scans = await FoodScan.find({ user: req.user.id });
    const favorites = await Favorite.find({ user: req.user.id });
    
    const exportData = {
      user: {
        name: user.name,
        email: user.email,
        diabetesType: user.diabetesType,
        age: user.age,
        preferences: user.dietaryPreferences,
        goals: user.healthGoals,
        createdAt: user.createdAt,
      },
      scans: scans.map(scan => ({
        productName: scan.productName,
        barcode: scan.barcode,
        classification: scan.classification,
        scannedAt: scan.scannedAt,
        nutritionalInfo: scan.nutritionalInfo,
      })),
      favorites: favorites.map(fav => ({
        productName: fav.productName,
        barcode: fav.barcode,
        classification: fav.classification,
        frequency: fav.frequency,
      })),
      exportDate: new Date(),
    };
    
    res.json({
      success: true,
      data: exportData,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};
