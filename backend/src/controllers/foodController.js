const Food = require('../../models/Food');

/**
 * @desc    Get all foods with filtering and search
 * @route   GET /api/foods
 * @access  Private
 */
exports.getAllFoods = async (req, res, next) => {
  try {
    const {
      foodGroup,
      search,
      tags,
      excludeAllergens,
      limit = 100,
      page = 1
    } = req.query;

    // Build query
    const query = { isActive: true };

    if (foodGroup) {
      query.foodGroup = foodGroup;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { foodSubname: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }

    if (tags) {
      const tagArray = tags.split(',');
      query.tags = { $in: tagArray };
    }

    if (excludeAllergens) {
      const allergenArray = excludeAllergens.split(',');
      query.allergens = { $nin: allergenArray };
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;
    const foods = await Food.find(query)
      .sort({ name: 1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Food.countDocuments(query);

    // Group by food group for easier UI rendering
    const groupedFoods = foods.reduce((acc, food) => {
      if (!acc[food.foodGroup]) {
        acc[food.foodGroup] = [];
      }
      acc[food.foodGroup].push(food);
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      count: foods.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      foods,
      groupedFoods
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a specific food item
 * @route   GET /api/foods/:foodId
 * @access  Private
 */
exports.getFoodById = async (req, res, next) => {
  try {
    const { foodId } = req.params;

    const food = await Food.findById(foodId).populate('relatedVideos');

    if (!food || !food.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Food not found'
      });
    }

    res.status(200).json({
      success: true,
      food
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get foods by food group
 * @route   GET /api/foods/group/:foodGroup
 * @access  Private
 */
exports.getFoodsByGroup = async (req, res, next) => {
  try {
    const { foodGroup } = req.params;
    const { excludeAllergens, limit = 100 } = req.query;

    const validFoodGroups = ['protein', 'carbs', 'fruit', 'dairy', 'vegetables', 'fats'];
    
    if (!validFoodGroups.includes(foodGroup)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid food group'
      });
    }

    const query = {
      foodGroup,
      isActive: true
    };

    if (excludeAllergens) {
      const allergenArray = excludeAllergens.split(',');
      query.allergens = { $nin: allergenArray };
    }

    const foods = await Food.find(query)
      .sort({ name: 1 })
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      foodGroup,
      count: foods.length,
      foods
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search foods by name
 * @route   GET /api/foods/search/:query
 * @access  Private
 */
exports.searchFoods = async (req, res, next) => {
  try {
    const { query } = req.params;
    const { limit = 20 } = req.query;

    const foods = await Food.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { foodSubname: { $regex: query, $options: 'i' } },
        { tags: { $regex: query, $options: 'i' } }
      ],
      isActive: true
    })
      .limit(parseInt(limit))
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      query,
      count: foods.length,
      foods
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get foods excluding allergens for a child
 * @route   GET /api/foods/safe/:childId
 * @access  Private
 */
exports.getSafeFoodsForChild = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { foodGroup } = req.query;

    // Get child to check allergies
    const Child = require('../../models/Child');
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

    // Extract allergens
    const allergens = child.dietaryRestrictions.allergies.map(a => a.foodItem);

    // Build query
    const query = {
      isActive: true,
      foodSubname: { $nin: allergens }
    };

    if (foodGroup) {
      query.foodGroup = foodGroup;
    }

    const foods = await Food.find(query).sort({ name: 1 });

    res.status(200).json({
      success: true,
      childId,
      excludedAllergens: allergens,
      count: foods.length,
      foods
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get nutrition information for multiple foods
 * @route   POST /api/foods/nutrition
 * @access  Private
 */
exports.getNutritionInfo = async (req, res, next) => {
  try {
    const { foodIds } = req.body;

    if (!Array.isArray(foodIds) || foodIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of food IDs'
      });
    }

    const foods = await Food.find({
      _id: { $in: foodIds },
      isActive: true
    });

    // Calculate total nutrition
    const totalNutrition = foods.reduce((acc, food) => {
      return {
        protein: acc.protein + (food.nutrition.macros.protein || 0),
        carbs: acc.carbs + (food.nutrition.macros.carbs || 0),
        fat: acc.fat + (food.nutrition.macros.fat || 0),
        calories: acc.calories + (food.nutrition.macros.calories || 0)
      };
    }, { protein: 0, carbs: 0, fat: 0, calories: 0 });

    res.status(200).json({
      success: true,
      foods: foods.map(f => ({
        id: f._id,
        name: f.name,
        nutrition: f.nutrition
      })),
      totalNutrition
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get recommended foods based on macro needs
 * @route   GET /api/foods/recommend
 * @access  Private
 */
exports.getRecommendedFoods = async (req, res, next) => {
  try {
    const { needsProtein, needsCarbs, needsFats, limit = 10 } = req.query;

    const recommendations = {};

    if (needsProtein === 'true') {
      recommendations.protein = await Food.find({
        foodGroup: 'protein',
        isActive: true,
        'nutrition.macros.protein': { $gte: 20 }
      })
        .sort({ 'nutrition.macros.protein': -1 })
        .limit(parseInt(limit));
    }

    if (needsCarbs === 'true') {
      recommendations.carbs = await Food.find({
        foodGroup: 'carbs',
        isActive: true,
        'nutrition.macros.carbs': { $gte: 30 }
      })
        .sort({ 'nutrition.macros.carbs': -1 })
        .limit(parseInt(limit));
    }

    if (needsFats === 'true') {
      recommendations.fats = await Food.find({
        foodGroup: 'fats',
        isActive: true,
        'nutrition.macros.fat': { $gte: 10 }
      })
        .sort({ 'nutrition.macros.fat': -1 })
        .limit(parseInt(limit));
    }

    res.status(200).json({
      success: true,
      recommendations
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new food item (Admin only)
 * @route   POST /api/foods
 * @access  Private/Admin
 */
exports.createFood = async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to create foods'
      });
    }

    const foodData = req.body;

    const food = await Food.create(foodData);

    res.status(201).json({
      success: true,
      message: 'Food created successfully',
      food
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update food item (Admin only)
 * @route   PUT /api/foods/:foodId
 * @access  Private/Admin
 */
exports.updateFood = async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update foods'
      });
    }

    const { foodId } = req.params;
    const updates = req.body;

    const food = await Food.findByIdAndUpdate(
      foodId,
      updates,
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
      food
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete food item (Admin only - soft delete)
 * @route   DELETE /api/foods/:foodId
 * @access  Private/Admin
 */
exports.deleteFood = async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete foods'
      });
    }

    const { foodId } = req.params;

    // Soft delete by setting isActive to false
    const food = await Food.findByIdAndUpdate(
      foodId,
      { isActive: false },
      { new: true }
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Food deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
