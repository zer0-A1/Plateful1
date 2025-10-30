/**
 * ML API Routes
 * Proxy routes to communicate with Python ML service
 */

const express = require('express');
const router = express.Router();
const mlService = require('../services/mlService');
const { protect } = require('../middleware/auth');
const Child = require('../models/Child');
const Meal = require('../models/Meal');

/**
 * @route   POST /api/ml/recommendations
 * @desc    Get food recommendations for a child
 * @access  Private
 */
router.post('/recommendations', protect, async (req, res) => {
  try {
    const { childId } = req.body;

    if (!childId) {
      return res.status(400).json({ message: 'Child ID is required' });
    }

    // Verify child belongs to user
    const child = await Child.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    if (child.parentUser.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Get recent meal history
    const recentMeals = await Meal.find({ child: childId })
      .sort({ date: -1 })
      .limit(50)
      .populate('foods.foodItem');

    // Prepare child data for ML service
    const childData = {
      childId: child._id.toString(),
      age: child.age,
      gender: child.gender,
      baselineFoodExperience: child.baselineFoodExperience,
      mealHistory: recentMeals.map(meal => ({
        date: meal.date,
        mealType: meal.mealType,
        foods: meal.foods.map(f => ({
          name: f.foodItem.name,
          foodGroup: f.foodItem.foodGroup,
          consumed: f.consumed,
        })),
      })),
      dietaryRestrictions: child.dietaryRestrictions || {
        allergies: [],
        cultural: [],
        preferences: [],
      },
    };

    const recommendations = await mlService.getFoodRecommendations(childData);
    res.json(recommendations);
  } catch (error) {
    console.error('ML recommendations error:', error);
    res.status(500).json({ 
      message: 'Error getting recommendations',
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/ml/macros
 * @desc    Calculate macro nutrient targets for a child
 * @access  Private
 */
router.post('/macros', protect, async (req, res) => {
  try {
    const { childId } = req.body;

    if (!childId) {
      return res.status(400).json({ message: 'Child ID is required' });
    }

    // Verify child belongs to user
    const child = await Child.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    if (child.parentUser.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const childData = {
      age: child.age,
      gender: child.gender,
      activityLevel: child.activityLevel || 'moderate',
    };

    const macros = await mlService.calculateMacros(childData);
    res.json(macros);
  } catch (error) {
    console.error('Calculate macros error:', error);
    res.status(500).json({ 
      message: 'Error calculating macros',
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/ml/patterns
 * @desc    Analyze eating patterns for a child
 * @access  Private
 */
router.post('/patterns', protect, async (req, res) => {
  try {
    const { childId, days } = req.body;

    if (!childId) {
      return res.status(400).json({ message: 'Child ID is required' });
    }

    // Verify child belongs to user
    const child = await Child.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    if (child.parentUser.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Get meal history
    const daysToAnalyze = days || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysToAnalyze);

    const meals = await Meal.find({
      child: childId,
      date: { $gte: startDate },
    })
      .sort({ date: -1 })
      .populate('foods.foodItem');

    const childData = {
      childId: child._id.toString(),
      age: child.age,
      mealHistory: meals.map(meal => ({
        date: meal.date,
        mealType: meal.mealType,
        foods: meal.foods.map(f => ({
          name: f.foodItem.name,
          foodGroup: f.foodItem.foodGroup,
          consumed: f.consumed,
        })),
      })),
    };

    const patterns = await mlService.analyzePatterns(childData);
    res.json(patterns);
  } catch (error) {
    console.error('Analyze patterns error:', error);
    res.status(500).json({ 
      message: 'Error analyzing patterns',
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/ml/next-food
 * @desc    Get next food suggestion for a child
 * @access  Private
 */
router.post('/next-food', protect, async (req, res) => {
  try {
    const { childId, mealType } = req.body;

    if (!childId) {
      return res.status(400).json({ message: 'Child ID is required' });
    }

    // Verify child belongs to user
    const child = await Child.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    if (child.parentUser.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Get recent meals
    const recentMeals = await Meal.find({ child: childId })
      .sort({ date: -1 })
      .limit(10)
      .populate('foods.foodItem');

    const childData = {
      childId: child._id.toString(),
      age: child.age,
      baselineFoodExperience: child.baselineFoodExperience,
      mealType: mealType || 'snack',
      mealHistory: recentMeals.map(meal => ({
        date: meal.date,
        mealType: meal.mealType,
        foods: meal.foods.map(f => ({
          name: f.foodItem.name,
          foodGroup: f.foodItem.foodGroup,
          consumed: f.consumed,
        })),
      })),
    };

    const nextFood = await mlService.getNextFood(childData);
    res.json(nextFood);
  } catch (error) {
    console.error('Get next food error:', error);
    res.status(500).json({ 
      message: 'Error getting next food',
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/ml/batch
 * @desc    Get batch recommendations (all at once)
 * @access  Private
 */
router.post('/batch', protect, async (req, res) => {
  try {
    const { childId } = req.body;

    if (!childId) {
      return res.status(400).json({ message: 'Child ID is required' });
    }

    // Verify child belongs to user
    const child = await Child.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    if (child.parentUser.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Get recent meal history
    const recentMeals = await Meal.find({ child: childId })
      .sort({ date: -1 })
      .limit(50)
      .populate('foods.foodItem');

    const childData = {
      childId: child._id.toString(),
      age: child.age,
      gender: child.gender,
      baselineFoodExperience: child.baselineFoodExperience,
      mealHistory: recentMeals.map(meal => ({
        date: meal.date,
        mealType: meal.mealType,
        foods: meal.foods.map(f => ({
          name: f.foodItem.name,
          foodGroup: f.foodItem.foodGroup,
          consumed: f.consumed,
        })),
      })),
      dietaryRestrictions: child.dietaryRestrictions || {
        allergies: [],
        cultural: [],
        preferences: [],
      },
    };

    const batchRecommendations = await mlService.getBatchRecommendations(childData);
    res.json(batchRecommendations);
  } catch (error) {
    console.error('Batch recommendations error:', error);
    res.status(500).json({ 
      message: 'Error getting batch recommendations',
      error: error.message 
    });
  }
});

/**
 * @route   GET /api/ml/health
 * @desc    Check ML service health status
 * @access  Public
 */
router.get('/health', async (req, res) => {
  try {
    const health = await mlService.healthCheck();
    res.json(health);
  } catch (error) {
    console.error('ML health check error:', error);
    res.status(503).json({ 
      available: false,
      message: 'ML service unavailable',
      error: error.message 
    });
  }
});

/**
 * @route   GET /api/ml/stats
 * @desc    Get ML service statistics
 * @access  Private
 */
router.get('/stats', protect, async (req, res) => {
  try {
    const stats = mlService.getStats();
    res.json(stats);
  } catch (error) {
    console.error('ML stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;