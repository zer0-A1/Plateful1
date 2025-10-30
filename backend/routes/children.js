const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { Child, User } = require('../models');
const { protect, verifyChildAccess } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   POST /api/children
// @desc    Create a new child profile
// @access  Private (Parent)
router.post('/', [
  body('name').notEmpty().withMessage('Child name is required'),
  body('age').notEmpty().withMessage('Age is required'),
  body('gender').isIn(['female', 'male', 'nonbinary']).withMessage('Invalid gender')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { name, age, gender, ethnicity, baselineExperience, dietaryRestrictions } = req.body;
    
    // Convert age to months
    const ageInMonths = Child.ageToMonths(age);
    
    // Create child profile
    const child = await Child.create({
      parentId: req.user._id,
      name,
      age,
      ageInMonths,
      gender,
      ethnicity: ethnicity || '',
      baselineExperience: baselineExperience || {},
      dietaryRestrictions: dietaryRestrictions || {}
    });
    
    // Add child to parent's children array
    await User.findByIdAndUpdate(req.user._id, {
      $push: { children: child._id }
    });
    
    res.status(201).json({
      success: true,
      message: 'Child profile created successfully',
      data: { child }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/children
// @desc    Get all children for logged-in parent
// @access  Private (Parent)
router.get('/', async (req, res, next) => {
  try {
    const children = await Child.find({ 
      parentId: req.user._id,
      isActive: true 
    }).sort('-createdAt');
    
    res.status(200).json({
      success: true,
      count: children.length,
      data: { children }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/children/:childId
// @desc    Get single child profile
// @access  Private (Parent)
router.get('/:childId', verifyChildAccess, async (req, res, next) => {
  try {
    const child = await Child.findById(req.params.childId);
    
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: { child }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/children/:childId
// @desc    Update child profile
// @access  Private (Parent)
router.put('/:childId', verifyChildAccess, async (req, res, next) => {
  try {
    const allowedUpdates = [
      'name', 
      'age', 
      'gender', 
      'ethnicity', 
      'profilePicture',
      'baselineExperience',
      'dietaryRestrictions'
    ];
    
    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });
    
    // If age is updated, update ageInMonths too
    if (updates.age) {
      updates.ageInMonths = Child.ageToMonths(updates.age);
    }
    
    const child = await Child.findByIdAndUpdate(
      req.params.childId,
      updates,
      { new: true, runValidators: true }
    );
    
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Child profile updated successfully',
      data: { child }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/children/:childId
// @desc    Delete (deactivate) child profile
// @access  Private (Parent)
router.delete('/:childId', verifyChildAccess, async (req, res, next) => {
  try {
    const child = await Child.findByIdAndUpdate(
      req.params.childId,
      { isActive: false },
      { new: true }
    );
    
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Child profile deactivated successfully'
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/children/:childId/rewards/badge
// @desc    Award a badge to a child
// @access  Private (System/Internal)
router.post('/:childId/rewards/badge', verifyChildAccess, async (req, res, next) => {
  try {
    const { badgeId, name } = req.body;
    
    const child = await Child.findByIdAndUpdate(
      req.params.childId,
      {
        $push: {
          'rewards.badges': {
            badgeId,
            name,
            earnedAt: new Date()
          }
        }
      },
      { new: true }
    );
    
    res.status(200).json({
      success: true,
      message: 'Badge awarded successfully',
      data: { child }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/children/:childId/rewards/stickers
// @desc    Add stickers to a child's total
// @access  Private (System/Internal)
router.post('/:childId/rewards/stickers', verifyChildAccess, async (req, res, next) => {
  try {
    const { count } = req.body;
    
    const child = await Child.findByIdAndUpdate(
      req.params.childId,
      { $inc: { 'rewards.totalStickers': count } },
      { new: true }
    );
    
    res.status(200).json({
      success: true,
      message: 'Stickers added successfully',
      data: { child }
    });
    
  } catch (error) {
    next(error);
  }
});

module.exports = router;
