const express = require('express');
const router = express.Router();
const { Food } = require('../models');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   GET /api/foods
// @desc    Get all foods with optional filtering
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const { foodGroup, search, limit = 100, skip = 0 } = req.query;
    
    const query = { isActive: true };
    
    // Filter by food group
    if (foodGroup) {
      query.foodGroup = foodGroup;
    }
    
    // Text search
    if (search) {
      query.$text = { $search: search };
    }
    
    const foods = await Food.find(query)
      .sort('name')
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    const totalCount = await Food.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: foods.length,
      total: totalCount,
      data: { foods }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/foods/:foodId
// @desc    Get single food details
// @access  Private
router.get('/:foodId', async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.foodId).populate('relatedVideos');
    
    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: { food }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/foods/group/:foodGroup
// @desc    Get all foods in a specific food group
// @access  Private
router.get('/group/:foodGroup', async (req, res, next) => {
  try {
    const foods = await Food.find({
      foodGroup: req.params.foodGroup,
      isActive: true
    }).sort('name');
    
    res.status(200).json({
      success: true,
      count: foods.length,
      data: { foods }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/foods
// @desc    Create a new food item (Admin only)
// @access  Private (Admin)
router.post('/', require('../middleware/auth').isAdmin, async (req, res, next) => {
  try {
    const food = await Food.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Food created successfully',
      data: { food }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/foods/:foodId
// @desc    Update food item (Admin only)
// @access  Private (Admin)
router.put('/:foodId', require('../middleware/auth').isAdmin, async (req, res, next) => {
  try {
    const food = await Food.findByIdAndUpdate(
      req.params.foodId,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Food updated successfully',
      data: { food }
    });
    
  } catch (error) {
    next(error);
  }
});

module.exports = router;
