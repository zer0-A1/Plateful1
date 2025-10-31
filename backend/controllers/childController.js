const Child = require('../../models/Child');
const User = require('../../models/User');

/**
 * @desc    Get all children for logged in parent
 * @route   GET /api/children
 * @access  Private
 */
exports.getAllChildren = async (req, res, next) => {
  try {
    const children = await Child.find({ parentId: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: children.length,
      children
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a specific child
 * @route   GET /api/children/:childId
 * @access  Private
 */
exports.getChildById = async (req, res, next) => {
  try {
    const { childId } = req.params;

    const child = await Child.findOne({
      _id: childId,
      parentId: req.user._id
    });

    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    res.status(200).json({
      success: true,
      child
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new child profile
 * @route   POST /api/children
 * @access  Private
 */
exports.createChild = async (req, res, next) => {
  try {
    const {
      name,
      age,
      gender,
      ethnicity,
      profilePicture,
      baselineExperience,
      dietaryRestrictions
    } = req.body;

    // Calculate age in months
    let ageInMonths = 0;
    if (age.includes('mons')) {
      // Extract number from strings like "3-6 mons"
      const months = age.split('-')[0];
      ageInMonths = parseInt(months);
    } else {
      // If it's in years, convert to months
      ageInMonths = parseInt(age) * 12;
    }

    // Create child
    const child = await Child.create({
      parentId: req.user._id,
      name,
      age,
      ageInMonths,
      gender,
      ethnicity: ethnicity || '',
      profilePicture: profilePicture || '',
      baselineExperience: baselineExperience || {
        protein: [],
        carbs: [],
        fruit: [],
        dairy: [],
        vegetables: [],
        fats: []
      },
      dietaryRestrictions: dietaryRestrictions || {
        cultural: [],
        religious: [],
        allergies: []
      },
      rewards: {
        totalStickers: 0,
        badges: [],
        level: 1
      }
    });

    // Add child to parent's children array
    await User.findByIdAndUpdate(
      req.user._id,
      { $push: { children: child._id } }
    );

    res.status(201).json({
      success: true,
      message: 'Child profile created successfully',
      child
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update child profile
 * @route   PUT /api/children/:childId
 * @access  Private
 */
exports.updateChild = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const updates = req.body;

    // Find child and verify ownership
    const child = await Child.findOne({
      _id: childId,
      parentId: req.user._id
    });

    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Update age in months if age is updated
    if (updates.age) {
      if (updates.age.includes('mons')) {
        const months = updates.age.split('-')[0];
        updates.ageInMonths = parseInt(months);
      } else {
        updates.ageInMonths = parseInt(updates.age) * 12;
      }
    }

    // Update fields
    Object.keys(updates).forEach(key => {
      if (key !== '_id' && key !== 'parentId') {
        child[key] = updates[key];
      }
    });

    await child.save();

    res.status(200).json({
      success: true,
      message: 'Child profile updated successfully',
      child
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete child profile
 * @route   DELETE /api/children/:childId
 * @access  Private
 */
exports.deleteChild = async (req, res, next) => {
  try {
    const { childId } = req.params;

    const child = await Child.findOne({
      _id: childId,
      parentId: req.user._id
    });

    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Remove child from parent's children array
    await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { children: childId } }
    );

    // Delete child and all associated data
    await child.deleteOne();

    // TODO: Also delete associated meals, watch history, quiz results, etc.
    // This should be handled by cascade delete or a cleanup service

    res.status(200).json({
      success: true,
      message: 'Child profile deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update child's baseline food experience
 * @route   PUT /api/children/:childId/baseline
 * @access  Private
 */
exports.updateBaselineExperience = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { foodGroup, foodItem, experience } = req.body;

    const child = await Child.findOne({
      _id: childId,
      parentId: req.user._id
    });

    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Validate food group
    const validFoodGroups = ['protein', 'carbs', 'fruit', 'dairy', 'vegetables', 'fats'];
    if (!validFoodGroups.includes(foodGroup)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid food group'
      });
    }

    // Validate experience level
    const validExperiences = ['loves', 'neutral', 'hesitant'];
    if (!validExperiences.includes(experience)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid experience level'
      });
    }

    // Find existing entry
    const existingIndex = child.baselineExperience[foodGroup].findIndex(
      item => item.foodItem === foodItem
    );

    if (existingIndex >= 0) {
      // Update existing entry
      child.baselineExperience[foodGroup][existingIndex].experience = experience;
    } else {
      // Add new entry
      child.baselineExperience[foodGroup].push({ foodItem, experience });
    }

    await child.save();

    res.status(200).json({
      success: true,
      message: 'Baseline experience updated',
      baselineExperience: child.baselineExperience
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add dietary restriction or allergy
 * @route   POST /api/children/:childId/restrictions
 * @access  Private
 */
exports.addDietaryRestriction = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { type, value, foodGroup, foodItem, severity } = req.body;

    const child = await Child.findOne({
      _id: childId,
      parentId: req.user._id
    });

    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    if (type === 'cultural' || type === 'religious') {
      // Add to cultural or religious array
      if (!child.dietaryRestrictions[type].includes(value)) {
        child.dietaryRestrictions[type].push(value);
      }
    } else if (type === 'allergy') {
      // Add allergy
      const existingAllergy = child.dietaryRestrictions.allergies.find(
        a => a.foodGroup === foodGroup && a.foodItem === foodItem
      );

      if (!existingAllergy) {
        child.dietaryRestrictions.allergies.push({
          foodGroup,
          foodItem,
          severity: severity || 'moderate'
        });
      }
    }

    await child.save();

    res.status(200).json({
      success: true,
      message: 'Dietary restriction added',
      dietaryRestrictions: child.dietaryRestrictions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove dietary restriction or allergy
 * @route   DELETE /api/children/:childId/restrictions
 * @access  Private
 */
exports.removeDietaryRestriction = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { type, value, foodGroup, foodItem } = req.body;

    const child = await Child.findOne({
      _id: childId,
      parentId: req.user._id
    });

    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    if (type === 'cultural' || type === 'religious') {
      child.dietaryRestrictions[type] = child.dietaryRestrictions[type].filter(
        item => item !== value
      );
    } else if (type === 'allergy') {
      child.dietaryRestrictions.allergies = child.dietaryRestrictions.allergies.filter(
        a => !(a.foodGroup === foodGroup && a.foodItem === foodItem)
      );
    }

    await child.save();

    res.status(200).json({
      success: true,
      message: 'Dietary restriction removed',
      dietaryRestrictions: child.dietaryRestrictions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get child's complete profile with stats
 * @route   GET /api/children/:childId/profile
 * @access  Private
 */
exports.getChildProfile = async (req, res, next) => {
  try {
    const { childId } = req.params;

    const child = await Child.findOne({
      _id: childId,
      parentId: req.user._id
    });

    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Get additional stats
    const Meal = require('../../models/Meal');
    const WatchHistory = require('../../models/WatchHistory');
    const QuizResult = require('../../models/QuizResult');

    const [mealCount, videoCount, quizCount] = await Promise.all([
      Meal.countDocuments({ childId }),
      WatchHistory.countDocuments({ childId, isCompleted: true }),
      QuizResult.countDocuments({ childId })
    ]);

    // Get recent quiz results for average score
    const recentQuizzes = await QuizResult.find({ childId })
      .sort({ createdAt: -1 })
      .limit(10);

    const avgQuizScore = recentQuizzes.length > 0
      ? (recentQuizzes.reduce((sum, q) => sum + q.percentage, 0) / recentQuizzes.length).toFixed(2)
      : 0;

    res.status(200).json({
      success: true,
      profile: {
        ...child.toObject(),
        stats: {
          totalMeals: mealCount,
          videosWatched: videoCount,
          quizzesCompleted: quizCount,
          averageQuizScore: avgQuizScore,
          totalStickers: child.rewards.totalStickers,
          totalBadges: child.rewards.badges.length,
          level: child.rewards.level
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
