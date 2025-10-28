const express = require('express');
const router = express.Router();
const axios = require('axios');
const { Recommendation, Child, Meal, MacroTarget } = require('../models');
const { protect, verifyChildAccess } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   GET /api/recommendations/:childId
// @desc    Get latest recommendations for a child
// @access  Private (Parent)
router.get('/:childId', verifyChildAccess, async (req, res, next) => {
  try {
    const recommendation = await Recommendation.findOne({
      childId: req.params.childId,
      isActive: true
    })
    .sort('-generatedAt')
    .populate('nextMeal.suggestions.suggestedFoods.foodId');
    
    if (!recommendation) {
      return res.status(404).json({
        success: false,
        message: 'No recommendations found. Generate one first.'
      });
    }
    
    res.status(200).json({
      success: true,
      data: { recommendation }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/recommendations/generate
// @desc    Generate new recommendations using ML service
// @access  Private (Parent)
router.post('/generate', async (req, res, next) => {
  try {
    const { childId, analysisDepth = 'full' } = req.body;
    
    // Verify child belongs to parent
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }
    
    // Get recent meals (last 30 days)
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const meals = await Meal.find({
      childId,
      mealDate: { $gte: startDate, $lte: endDate },
      status: 'completed'
    }).populate('foodsServed.foodId');
    
    if (meals.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Not enough meal data to generate recommendations'
      });
    }
    
    // Calculate current macros
    const currentMacros = calculateCurrentMacros(meals);
    
    // Get macro targets
    const macroTarget = await MacroTarget.findForAge(child.ageInMonths);
    
    // Prepare data for ML service
    const mlData = {
      child_id: childId.toString(),
      current_macros: currentMacros,
      recent_meals: meals.map(m => ({
        date: m.mealDate,
        foods: m.foodsServed.map(f => ({
          food_id: f.foodId._id.toString(),
          name: f.foodId.name,
          food_group: f.foodGroup,
          portion: f.portionSize
        })),
        consumption: m.consumption
      })),
      dietary_restrictions: child.dietaryRestrictions,
      food_preferences: child.baselineExperience
    };
    
    // Call ML service (if enabled)
    let mlRecommendations = null;
    if (process.env.ENABLE_ML_RECOMMENDATIONS === 'true') {
      try {
        const mlResponse = await axios.post(
          `${process.env.ML_SERVICE_URL}/ml/recommendations/generate`,
          mlData,
          { timeout: 30000 }
        );
        mlRecommendations = mlResponse.data;
      } catch (mlError) {
        console.error('ML service error:', mlError.message);
        // Fall back to rule-based recommendations
      }
    }
    
    // Generate rule-based recommendations as fallback
    const recommendations = mlRecommendations || generateRuleBasedRecommendations(
      currentMacros,
      macroTarget,
      child
    );
    
    // Save recommendations to database
    const recommendation = await Recommendation.create({
      childId,
      analysisStartDate: startDate,
      analysisEndDate: endDate,
      currentMacros,
      targetMacros: macroTarget?.macroPercentages,
      nextMeal: recommendations.nextMeal,
      alerts: recommendations.alerts,
      struggles: recommendations.struggles || [],
      acceptanceScores: recommendations.acceptanceScores || [],
      mlMetadata: {
        modelVersion: mlRecommendations?.model_version || 'rule-based-v1',
        confidence: mlRecommendations?.confidence || 0.7,
        processingTime: mlRecommendations?.processing_time || 0
      }
    });
    
    res.status(201).json({
      success: true,
      message: 'Recommendations generated successfully',
      data: { recommendation }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/recommendations/history/:childId
// @desc    Get recommendation history
// @access  Private (Parent)
router.get('/history/:childId', verifyChildAccess, async (req, res, next) => {
  try {
    const { limit = 10, skip = 0 } = req.query;
    
    const recommendations = await Recommendation.find({
      childId: req.params.childId
    })
    .sort('-generatedAt')
    .limit(parseInt(limit))
    .skip(parseInt(skip));
    
    const totalCount = await Recommendation.countDocuments({
      childId: req.params.childId
    });
    
    res.status(200).json({
      success: true,
      count: recommendations.length,
      total: totalCount,
      data: { recommendations }
    });
    
  } catch (error) {
    next(error);
  }
});

// Helper functions
function calculateCurrentMacros(meals) {
  const foodGroups = ['protein', 'carbs', 'fruit', 'dairy', 'vegetables', 'fats'];
  const totals = {};
  let totalConsumed = 0;
  
  foodGroups.forEach(group => {
    const consumed = meals.reduce((sum, m) => sum + (m.consumption[group]?.consumed || 0), 0);
    totals[group] = consumed;
    totalConsumed += consumed;
  });
  
  // Convert to percentages
  const percentages = {};
  foodGroups.forEach(group => {
    percentages[group] = totalConsumed > 0 
      ? Math.round((totals[group] / totalConsumed) * 100)
      : 0;
  });
  
  return percentages;
}

function generateRuleBasedRecommendations(currentMacros, macroTarget, child) {
  const recommendations = {
    nextMeal: {
      increase: [],
      decrease: [],
      suggestions: []
    },
    alerts: []
  };
  
  if (!macroTarget) {
    return recommendations;
  }
  
  // Analyze each food group
  const foodGroups = ['protein', 'carbs', 'fruit', 'dairy', 'vegetables', 'fats'];
  
  foodGroups.forEach(group => {
    const current = currentMacros[group] || 0;
    const target = macroTarget.macroPercentages[group];
    
    if (!target) return;
    
    if (current < target.min) {
      recommendations.nextMeal.increase.push(group);
      recommendations.alerts.push({
        severity: 'warning',
        message: `${group.charAt(0).toUpperCase() + group.slice(1)} intake is below recommended range`,
        suggestedAction: `Try to include more ${group} in the next meal`
      });
    } else if (current > target.max) {
      recommendations.nextMeal.decrease.push(group);
      recommendations.alerts.push({
        severity: 'info',
        message: `${group.charAt(0).toUpperCase() + group.slice(1)} intake is above recommended range`,
        suggestedAction: `Consider reducing ${group} portions`
      });
    }
  });
  
  return recommendations;
}

module.exports = router;
