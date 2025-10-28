const Meal = require('../../models/Meal');
const Child = require('../../models/Child');
const Video = require('../../models/Video');
const Food = require('../../models/Food');

/**
 * @desc    Log a new meal and trigger videos automatically
 * @route   POST /api/meals
 * @access  Private
 */
exports.logMeal = async (req, res, next) => {
  try {
    const { childId, mealType, mealDate, foodsServed, consumption } = req.body;

    // Verify child belongs to user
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
      consumption: consumption || {},
      status: 'completed'
    });

    // AUTOMATIC VIDEO TRIGGERING LOGIC
    // Extract food groups and specific food items
    const foodGroups = [...new Set(foodsServed.map(f => f.foodGroup))];
    const foodIds = foodsServed.map(f => f.foodId);

    // Get child's age in months for age-appropriate filtering
    const childAgeInMonths = child.ageInMonths;

    // Find matching videos based on food tags and age
    const triggeredVideos = await Video.find({
      $or: [
        { 'foodTags.protein': { $in: foodIds } },
        { 'foodTags.carbs': { $in: foodIds } },
        { 'foodTags.fruit': { $in: foodIds } },
        { 'foodTags.dairy': { $in: foodIds } },
        { 'foodTags.vegetables': { $in: foodIds } },
        { 'foodTags.fats': { $in: foodIds } }
      ],
      'ageRange.min': { $lte: childAgeInMonths },
      'ageRange.max': { $gte: childAgeInMonths },
      isActive: true
    }).limit(5); // Max 5 videos per meal

    // Update meal with triggered videos
    meal.triggeredVideos = triggeredVideos.map(v => v._id);
    await meal.save();

    // Populate meal data for response
    await meal.populate('foodsServed.foodId');
    await meal.populate('triggeredVideos');

    res.status(201).json({
      success: true,
      message: 'Meal logged successfully',
      meal: {
        id: meal._id,
        childId: meal.childId,
        mealType: meal.mealType,
        mealDate: meal.mealDate,
        foodsServed: meal.foodsServed,
        consumption: meal.consumption,
        triggeredVideos: triggeredVideos.map(video => ({
          id: video._id,
          title: video.title,
          description: video.description,
          videoUrl: video.videoUrl,
          thumbnailUrl: video.thumbnailUrl,
          duration: video.duration,
          quizId: video.quizId
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all meals for a child
 * @route   GET /api/meals/child/:childId
 * @access  Private
 */
exports.getChildMeals = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { startDate, endDate, limit = 50, page = 1 } = req.query;

    // Verify child belongs to user
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Build query
    const query = { childId };

    if (startDate || endDate) {
      query.mealDate = {};
      if (startDate) query.mealDate.$gte = new Date(startDate);
      if (endDate) query.mealDate.$lte = new Date(endDate);
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;
    const meals = await Meal.find(query)
      .sort({ mealDate: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .populate('foodsServed.foodId')
      .populate('triggeredVideos');

    const total = await Meal.countDocuments(query);

    res.status(200).json({
      success: true,
      count: meals.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      meals
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a specific meal
 * @route   GET /api/meals/:mealId
 * @access  Private
 */
exports.getMealById = async (req, res, next) => {
  try {
    const { mealId } = req.params;

    const meal = await Meal.findOne({
      _id: mealId,
      parentId: req.user._id
    })
      .populate('foodsServed.foodId')
      .populate('triggeredVideos')
      .populate('childId');

    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found'
      });
    }

    res.status(200).json({
      success: true,
      meal
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update meal consumption data
 * @route   PUT /api/meals/:mealId
 * @access  Private
 */
exports.updateMeal = async (req, res, next) => {
  try {
    const { mealId } = req.params;
    const { consumption, plateData, status } = req.body;

    const meal = await Meal.findOne({
      _id: mealId,
      parentId: req.user._id
    });

    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found'
      });
    }

    // Update fields
    if (consumption) meal.consumption = consumption;
    if (plateData) meal.plateData = plateData;
    if (status) meal.status = status;

    // Update end time if meal is being completed
    if (status === 'completed' && !meal.endTime) {
      meal.endTime = new Date();
      meal.duration = Math.floor((meal.endTime - meal.startTime) / 60000); // minutes
    }

    await meal.save();

    res.status(200).json({
      success: true,
      message: 'Meal updated successfully',
      meal
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a meal
 * @route   DELETE /api/meals/:mealId
 * @access  Private
 */
exports.deleteMeal = async (req, res, next) => {
  try {
    const { mealId } = req.params;

    const meal = await Meal.findOne({
      _id: mealId,
      parentId: req.user._id
    });

    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found'
      });
    }

    await meal.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Meal deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get meal statistics for a child
 * @route   GET /api/meals/child/:childId/stats
 * @access  Private
 */
exports.getMealStats = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { days = 7 } = req.query;

    // Verify child belongs to user
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get meals in date range
    const meals = await Meal.find({
      childId,
      mealDate: { $gte: startDate },
      status: 'completed'
    });

    // Calculate statistics
    const stats = {
      totalMeals: meals.length,
      avgDailyMeals: meals.length / days,
      macroAverages: {
        protein: 0,
        carbs: 0,
        fruit: 0,
        dairy: 0,
        vegetables: 0,
        fats: 0
      },
      consumptionTrends: []
    };

    // Calculate macro averages
    meals.forEach(meal => {
      if (meal.consumption) {
        Object.keys(stats.macroAverages).forEach(macro => {
          if (meal.consumption[macro]) {
            stats.macroAverages[macro] += meal.consumption[macro].percentage || 0;
          }
        });
      }
    });

    // Average the totals
    Object.keys(stats.macroAverages).forEach(macro => {
      stats.macroAverages[macro] = (stats.macroAverages[macro] / meals.length).toFixed(2);
    });

    res.status(200).json({
      success: true,
      stats
    });
  } catch (error) {
    next(error);
  }
};
