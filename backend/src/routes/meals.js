const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { Meal, Child, Food, Video } = require('../models');
const { protect, verifyChildAccess } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   POST /api/meals
// @desc    Log a new meal (with automatic video triggering)
// @access  Private (Parent)
router.post('/', [
  body('childId').notEmpty().withMessage('Child ID is required'),
  body('mealType').isIn(['breakfast', 'lunch', 'dinner', 'snack']).withMessage('Invalid meal type'),
  body('foodsServed').isArray({ min: 1 }).withMessage('At least one food item is required')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { childId, mealType, foodsServed, mealDate } = req.body;
    
    // Verify child belongs to parent
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }
    
    // Create meal
    const meal = await Meal.create({
      childId,
      parentId: req.user._id,
      mealType,
      mealDate: mealDate || new Date(),
      foodsServed,
      status: 'in-progress'
    });
    
    // Calculate initial consumption data (served amounts)
    const foodGroups = ['protein', 'carbs', 'fruit', 'dairy', 'vegetables', 'fats'];
    for (const group of foodGroups) {
      const groupFoods = foodsServed.filter(f => f.foodGroup === group);
      const totalServed = groupFoods.reduce((sum, f) => sum + f.portionSize, 0);
      meal.consumption[group].served = totalServed;
    }
    
    // AUTOMATIC VIDEO TRIGGERING - Core Feature!
    const triggeredVideos = await triggerVideosForMeal(foodsServed, child.ageInMonths);
    meal.triggeredVideos = triggeredVideos.map(v => v._id);
    
    await meal.save();
    
    // Populate meal data
    await meal.populate('foodsServed.foodId triggeredVideos');
    
    res.status(201).json({
      success: true,
      message: 'Meal logged successfully',
      data: {
        meal,
        triggeredVideos: triggeredVideos.length
      }
    });
    
  } catch (error) {
    next(error);
  }
});

// Helper function for video triggering logic
async function triggerVideosForMeal(foodsServed, childAgeInMonths) {
  // Extract food groups and specific food IDs
  const foodGroups = [...new Set(foodsServed.map(f => f.foodGroup))];
  const foodIds = foodsServed.map(f => f.foodId);
  
  // Build dynamic query for food tags
  const foodTagQueries = [];
  
  if (foodGroups.includes('protein')) {
    foodTagQueries.push({ 'foodTags.protein': { $in: foodIds } });
  }
  if (foodGroups.includes('carbs')) {
    foodTagQueries.push({ 'foodTags.carbs': { $in: foodIds } });
  }
  if (foodGroups.includes('fruit')) {
    foodTagQueries.push({ 'foodTags.fruit': { $in: foodIds } });
  }
  if (foodGroups.includes('dairy')) {
    foodTagQueries.push({ 'foodTags.dairy': { $in: foodIds } });
  }
  if (foodGroups.includes('vegetables')) {
    foodTagQueries.push({ 'foodTags.vegetables': { $in: foodIds } });
  }
  if (foodGroups.includes('fats')) {
    foodTagQueries.push({ 'foodTags.fats': { $in: foodIds } });
  }
  
  // Find videos that match the foods and age range
  const videos = await Video.find({
    $or: foodTagQueries,
    'ageRange.min': { $lte: childAgeInMonths },
    'ageRange.max': { $gte: childAgeInMonths },
    isActive: true
  }).limit(5); // Max 5 videos per meal
  
  return videos;
}

// @route   GET /api/meals/:childId
// @desc    Get meal history for a child
// @access  Private (Parent)
router.get('/:childId', verifyChildAccess, async (req, res, next) => {
  try {
    const { limit = 50, skip = 0, startDate, endDate } = req.query;
    
    const query = { childId: req.params.childId };
    
    // Date filtering
    if (startDate || endDate) {
      query.mealDate = {};
      if (startDate) query.mealDate.$gte = new Date(startDate);
      if (endDate) query.mealDate.$lte = new Date(endDate);
    }
    
    const meals = await Meal.find(query)
      .populate('foodsServed.foodId')
      .sort('-mealDate')
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    const totalCount = await Meal.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: meals.length,
      total: totalCount,
      data: { meals }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/meals/detail/:mealId
// @desc    Get single meal details
// @access  Private (Parent)
router.get('/detail/:mealId', async (req, res, next) => {
  try {
    const meal = await Meal.findById(req.params.mealId)
      .populate('childId foodsServed.foodId triggeredVideos');
    
    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found'
      });
    }
    
    // Verify parent has access
    if (meal.parentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this meal'
      });
    }
    
    res.status(200).json({
      success: true,
      data: { meal }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/meals/:mealId/consumption
// @desc    Update meal consumption data (from smart plate or manual entry)
// @access  Private (Parent)
router.put('/:mealId/consumption', async (req, res, next) => {
  try {
    const { consumption, plateData } = req.body;
    
    const meal = await Meal.findById(req.params.mealId);
    
    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found'
      });
    }
    
    // Verify parent has access
    if (meal.parentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this meal'
      });
    }
    
    // Update consumption data
    if (consumption) {
      meal.consumption = consumption;
      meal.calculateConsumption(); // Calculate percentages
    }
    
    // Update plate data if provided
    if (plateData) {
      meal.plateData = plateData;
    }
    
    await meal.save();
    
    res.status(200).json({
      success: true,
      message: 'Consumption data updated successfully',
      data: { meal }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/meals/:mealId/complete
// @desc    Mark meal as completed
// @access  Private (Parent)
router.put('/:mealId/complete', async (req, res, next) => {
  try {
    const meal = await Meal.findById(req.params.mealId);
    
    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found'
      });
    }
    
    // Verify parent has access
    if (meal.parentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this meal'
      });
    }
    
    await meal.completeMeal();
    
    res.status(200).json({
      success: true,
      message: 'Meal marked as completed',
      data: { meal }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/meals/triggered-videos/:mealId
// @desc    Get videos triggered by a specific meal
// @access  Private (Parent/Child)
router.get('/triggered-videos/:mealId', async (req, res, next) => {
  try {
    const meal = await Meal.findById(req.params.mealId).populate('triggeredVideos');
    
    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found'
      });
    }
    
    res.status(200).json({
      success: true,
      count: meal.triggeredVideos.length,
      data: {
        videos: meal.triggeredVideos,
        mealId: meal._id
      }
    });
    
  } catch (error) {
    next(error);
  }
});

module.exports = router;
