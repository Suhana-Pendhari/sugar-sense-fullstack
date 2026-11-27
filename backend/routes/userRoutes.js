const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateProfileUpdate, checkValidation } = require('../middleware/validationMiddleware');

// Debug line to check if controller is loaded
console.log('userController loaded:', userController ? 'Yes' : 'No');
if (userController) {
    console.log('Available methods:', Object.keys(userController));
}

// All routes require authentication
router.use(authMiddleware);

// User profile routes
router.get('/profile', userController.getProfile);
router.put('/profile', validateProfileUpdate, checkValidation, userController.updateProfile);
router.delete('/profile', userController.deleteAccount);

// Dietary preferences
router.get('/preferences', userController.getPreferences);
router.put('/preferences', userController.updatePreferences);

// Goals routes
router.get('/goals', userController.getGoals);
router.put('/goals', userController.setGoals);

// Export data
router.get('/export', userController.exportData);

// Progress route - if you want to implement it
router.get('/progress', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Progress feature coming soon',
        data: {
            weeklyProgress: [],
            monthlyProgress: []
        }
    });
});

// Notifications - placeholder routes
router.get('/notifications', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Notifications feature coming soon',
        data: []
    });
});

router.put('/notifications/:id/read', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Notification marked as read' 
    });
});

router.put('/notifications/read-all', (req, res) => {
    res.json({ 
        success: true, 
        message: 'All notifications marked as read' 
    });
});

module.exports = router;
