const Recommendation = require('../../models/Recommendation');
const Child = require('../../models/Child');
const Meal = require('../../models/Meal');
const axios = require('axios');

// ML Service URL
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5000';

/**
 * @desc    Get recommendations for a child
 * @route   GET /api/recommendations/:childId
 * @access  Private
 */
exports.getRecommendations = async (req, res, next) => {
  try {
    const { childId } = req.params;

    // Verify child belongs to user
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Get most recent recommendation
    const recommendation = await Recommendation.findOne({ childId })
      .sort({ generatedAt: -1 });

    if (!recommendation) {
      return res.status(404).json({
        success: false,
        message: 'No recommendations found. Generate new recommendations to get started.',
        shouldGenerate: true
      });
    }

    // Check if recommendation is stale (older than 7 days)
    const daysSinceGeneration = Math.floor(
      (new Date() - recommendation.generatedAt) / (1000 * 60 * 60 * 24)
    );

    res.status(200).json({
      success: true,
      recommendation: {
        id: recommendation._id,
        generatedAt: recommendation.generatedAt,
        daysSinceGeneration,
        isStale: daysSinceGeneration > 7,
        macroTargets: recommendation.macroTargets,
        mealSuggestions: recommendation.mealSuggestions,
        foodsToIntroduce: recommendation.foodsToIntroduce,
        foodsToAvoid: recommendation.foodsToAvoid,
        insights: recommendation.insights,
        alerts: recommendation.alerts
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate new recommendations
 * @route   POST /api/recommendations/generate
 * @access  Private
 */
exports.generateRecommendations = async (req, res, next) => {
  try {
    const { childId } = req.body;

    // Verify child belongs to user
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Get child's recent meal history (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentMeals = await Meal.find({
      childId,
      mealDate: { $gte: thirtyDaysAgo }
    }).populate('foodsServed.foodId');

    // Prepare data for ML service
    const mlPayload = {
      child_id: childId,
      child_data: {
        age_months: child.ageInMonths,
        baseline_experience: child.baselineExperience,
        dietary_restrictions: child.dietaryRestrictions
      },
      recent_meals: recentMeals.map(meal => ({
        date: meal.mealDate,
        foods: meal.foodsServed.map(f => ({
          food_id: f.foodId,
          food_group: f.foodGroup,
          portion: f.portionSize
        })),
        consumption: meal.consumption
      }))
    };

    // Call ML service (with fallback if service unavailable)
    let mlRecommendations;
    try {
      const mlResponse = await axios.post(
        `${ML_SERVICE_URL}/ml/recommendations/generate`,
        mlPayload,
        { timeout: 30000 }
      );
      mlRecommendations = mlResponse.data;
    } catch (mlError) {
      console.log('ML service unavailable, generating rule-based recommendations');
      mlRecommendations = generateRuleBasedRecommendations(child, recentMeals);
    }

    // Save recommendations to database
    const recommendation = await Recommendation.create({
      childId,
      macroTargets: mlRecommendations.macro_targets || generateDefaultMacroTargets(child),
      mealSuggestions: mlRecommendations.meal_suggestions || [],
      foodsToIntroduce: mlRecommendations.foods_to_introduce || [],
      foodsToAvoid: mlRecommendations.foods_to_avoid || [],
      insights: mlRecommendations.insights || [],
      alerts: mlRecommendations.alerts || [],
      mlModelVersion: mlRecommendations.model_version || 'rule-based-v1',
      confidenceScore: mlRecommendations.confidence || 0.75
    });

    res.status(201).json({
      success: true,
      message: 'Recommendations generated successfully',
      recommendation: {
        id: recommendation._id,
        generatedAt: recommendation.generatedAt,
        macroTargets: recommendation.macroTargets,
        mealSuggestions: recommendation.mealSuggestions,
        foodsToIntroduce: recommendation.foodsToIntroduce,
        insights: recommendation.insights,
        alerts: recommendation.alerts
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get food acceptance prediction
 * @route   POST /api/recommendations/predict-acceptance
 * @access  Private
 */
exports.predictFoodAcceptance = async (req, res, next) => {
  try {
    const { childId, foodId } = req.body;

    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Get consumption history for this food
    const meals = await Meal.find({
      childId,
      'foodsServed.foodId': foodId
    });

    const consumptionHistory = meals.map(meal => {
      const foodItem = meal.foodsServed.find(f => f.foodId.toString() === foodId);
      const foodGroup = foodItem?.foodGroup;
      const consumption = meal.consumption[foodGroup];
      
      return {
        date: meal.mealDate,
        served: consumption?.served || 0,
        consumed: consumption?.consumed || 0,
        percentage: consumption?.percentage || 0
      };
    });

    // Call ML service for prediction
    let prediction;
    try {
      const mlResponse = await axios.post(
        `${ML_SERVICE_URL}/ml/acceptance/predict`,
        {
          child_id: childId,
          food_id: foodId,
          consumption_history: consumptionHistory
        },
        { timeout: 10000 }
      );
      prediction = mlResponse.data;
    } catch (mlError) {
      // Fallback to simple calculation
      prediction = calculateSimpleAcceptance(consumptionHistory);
    }

    res.status(200).json({
      success: true,
      prediction
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Analyze eating patterns
 * @route   POST /api/recommendations/analyze-patterns
 * @access  Private
 */
exports.analyzePatterns = async (req, res, next) => {
  try {
    const { childId, days = 30 } = req.body;

    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const meals = await Meal.find({
      childId,
      mealDate: { $gte: startDate }
    }).populate('foodsServed.foodId');

    // Call ML service for pattern analysis
    let patterns;
    try {
      const mlResponse = await axios.post(
        `${ML_SERVICE_URL}/ml/patterns/analyze`,
        {
          child_id: childId,
          analysis_period_days: days,
          meals: meals.map(m => ({
            date: m.mealDate,
            foods: m.foodsServed.map(f => ({
              food_id: f.foodId,
              food_group: f.foodGroup
            })),
            consumption: m.consumption
          }))
        },
        { timeout: 15000 }
      );
      patterns = mlResponse.data.patterns;
    } catch (mlError) {
      // Fallback to rule-based pattern detection
      patterns = detectPatternsRuleBased(meals);
    }

    res.status(200).json({
      success: true,
      patterns
    });
  } catch (error) {
    next(error);
  }
};

// Helper Functions

function generateRuleBasedRecommendations(child, recentMeals) {
  // Calculate current macro distribution
  const macroTotals = {
    protein: 0,
    carbs: 0,
    vegetables: 0,
    fruit: 0,
    dairy: 0,
    fats: 0
  };

  let mealCount = 0;

  recentMeals.forEach(meal => {
    if (meal.consumption) {
      Object.keys(macroTotals).forEach(macro => {
        if (meal.consumption[macro]) {
          macroTotals[macro] += meal.consumption[macro].percentage || 0;
          if (meal.consumption[macro].percentage > 0) mealCount++;
        }
      });
    }
  });

  // Calculate averages
  const macroAverages = {};
  Object.keys(macroTotals).forEach(macro => {
    macroAverages[macro] = mealCount > 0 
      ? (macroTotals[macro] / recentMeals.length).toFixed(2)
      : 0;
  });

  // Generate suggestions based on deficiencies
  const suggestions = [];
  const insights = [];
  const alerts = [];

  // Check for macro imbalances
  if (macroAverages.vegetables < 20) {
    suggestions.push({
      foodGroup: 'vegetables',
      reason: 'Vegetable intake is below recommended levels',
      suggestedFoods: ['broccoli', 'carrots', 'spinach']
    });
    alerts.push({
      severity: 'warning',
      message: `${child.name}'s vegetable consumption is low`,
      suggestedAction: 'Try introducing colorful vegetables'
    });
  }

  if (macroAverages.protein < 20) {
    suggestions.push({
      foodGroup: 'protein',
      reason: 'Protein intake could be increased',
      suggestedFoods: ['chicken', 'fish', 'beans']
    });
  }

  if (macroAverages.fruit < 15) {
    suggestions.push({
      foodGroup: 'fruit',
      reason: 'More fruit servings recommended',
      suggestedFoods: ['berries', 'apples', 'bananas']
    });
  }

  // Generate insights
  if (macroAverages.protein >= 25 && macroAverages.vegetables >= 20) {
    insights.push({
      type: 'positive',
      message: `Great balance of protein and vegetables!`
    });
  }

  return {
    macro_targets: generateDefaultMacroTargets(child),
    meal_suggestions: suggestions,
    foods_to_introduce: suggestions.flatMap(s => s.suggestedFoods),
    foods_to_avoid: [],
    insights,
    alerts,
    model_version: 'rule-based-v1',
    confidence: 0.75
  };
}

function generateDefaultMacroTargets(child) {
  // Age-appropriate macro targets
  const targets = {
    protein: { min: 20, max: 30, target: 25 },
    carbs: { min: 30, max: 40, target: 35 },
    vegetables: { min: 20, max: 30, target: 25 },
    fruit: { min: 10, max: 20, target: 15 },
    dairy: { min: 10, max: 20, target: 15 },
    fats: { min: 15, max: 25, target: 20 }
  };

  // Adjust for age
  if (child.ageInMonths < 24) {
    // Toddlers need more fats
    targets.fats = { min: 20, max: 30, target: 25 };
  }

  return targets;
}

function calculateSimpleAcceptance(consumptionHistory) {
  if (consumptionHistory.length === 0) {
    return {
      acceptance_score: 0,
      trend: 'unknown',
      confidence: 0.5,
      prediction: {
        likely_accepted_by: null,
        suggested_strategy: 'Continue offering in small portions'
      }
    };
  }

  // Calculate trend
  const recent = consumptionHistory.slice(-5);
  const avgRecent = recent.reduce((sum, h) => sum + h.percentage, 0) / recent.length;
  const avgOverall = consumptionHistory.reduce((sum, h) => sum + h.percentage, 0) / consumptionHistory.length;

  const trend = avgRecent > avgOverall + 10 ? 'improving' : 
                avgRecent < avgOverall - 10 ? 'declining' : 'stable';

  return {
    acceptance_score: avgOverall,
    trend,
    confidence: Math.min(consumptionHistory.length / 10, 0.9),
    prediction: {
      likely_accepted_by: trend === 'improving' ? 'Within 2 weeks' : 'Requires more data',
      suggested_strategy: avgOverall < 30 
        ? 'Continue offering in small portions' 
        : 'Try different preparations'
    }
  };
}

function detectPatternsRuleBased(meals) {
  const foodGroupConsumption = {};
  
  meals.forEach(meal => {
    Object.keys(meal.consumption).forEach(group => {
      if (!foodGroupConsumption[group]) {
        foodGroupConsumption[group] = [];
      }
      foodGroupConsumption[group].push(meal.consumption[group].percentage || 0);
    });
  });

  const struggles = [];
  Object.keys(foodGroupConsumption).forEach(group => {
    const avg = foodGroupConsumption[group].reduce((a, b) => a + b, 0) / foodGroupConsumption[group].length;
    if (avg < 30) {
      struggles.push({
        type: 'food_group',
        food_group: group,
        confidence: 0.8,
        pattern_description: `Consistently low consumption of ${group}`
      });
    }
  });

  return {
    food_struggles: struggles,
    texture_issues: [],
    food_group_preferences: foodGroupConsumption
  };
}

module.exports = exports;
